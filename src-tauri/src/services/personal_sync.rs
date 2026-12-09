//! Opt-in Personal library sync for new books. Device operations reuse the catalogue transaction.

use crate::domain::validate;
use crate::error::{AppError, AppResult};
use crate::services::{auth::Session, catalogue};
use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
use rand_core::{OsRng, RngCore};
use rusqlite::{params, Connection, OptionalExtension, Transaction, TransactionBehavior};
use serde::{Deserialize, Serialize};

pub(super) const PAGE_SIZE: i64 = 50;

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Book {
    title: String,
    author: Option<String>,
    publisher: Option<String>,
    isbn: Option<String>,
    price_minor: Option<i64>,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Operation {
    pub device_id: String,
    pub operation_id: String,
    pub book: Book,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Change {
    pub sequence: i64,
    pub operation: Operation,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Link {
    pub(super) authority_id: String,
    pub(super) device_id: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Pending {
    authority_id: String,
    pub(super) cursor: i64,
    pub(super) operations: Vec<Operation>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Status {
    pub mode: &'static str,
    pub host_origin: Option<String>,
    pub pending_books: i64,
}

pub fn status(conn: &Connection) -> AppResult<Status> {
    require_personal(conn)?;
    let mode = match setup(conn)? {
        None => "unlinked",
        Some((_, Some(_), _)) => "replica",
        Some(_) => "host",
    };
    let host_origin = conn
        .query_row(
            "SELECT host_origin FROM personal_sync_setup WHERE id = 1",
            [],
            |r| r.get(0),
        )
        .optional()?
        .flatten();
    let pending_books = conn.query_row("SELECT count(*) FROM personal_sync_outbox", [], |r| {
        r.get(0)
    })?;
    Ok(Status {
        mode,
        host_origin,
        pending_books,
    })
}

pub(super) fn remote_link(conn: &Connection) -> AppResult<(String, Link)> {
    require_personal(conn)?;
    conn.query_row(
        "SELECT host_origin, authority_id, replica_device FROM personal_sync_setup
         WHERE id = 1 AND host_origin IS NOT NULL AND replica_device IS NOT NULL",
        [],
        |r| {
            Ok((
                r.get(0)?,
                Link {
                    authority_id: r.get(1)?,
                    device_id: r.get(2)?,
                },
            ))
        },
    )
    .optional()?
    .ok_or_else(|| AppError::Conflict("Connect this device to a sync host first.".into()))
}

type Setup = (String, Option<String>, i64);

fn setup(conn: &Connection) -> AppResult<Option<Setup>> {
    Ok(conn
        .query_row(
            "SELECT authority_id, replica_device, cursor FROM personal_sync_setup WHERE id = 1",
            [],
            |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
        )
        .optional()?)
}

fn require_personal(conn: &Connection) -> AppResult<()> {
    let personal: bool = conn.query_row(
        "SELECT EXISTS(SELECT 1 FROM libraries WHERE id = 1 AND profile = 'private')",
        [],
        |r| r.get(0),
    )?;
    if !personal {
        return Err(AppError::Permission(
            "Sync is available in Personal library.".into(),
        ));
    }
    Ok(())
}

fn random_id() -> AppResult<String> {
    let mut bytes = [0; 16];
    OsRng
        .try_fill_bytes(&mut bytes)
        .map_err(|_| AppError::Internal("Could not generate a sync identifier.".into()))?;
    Ok(URL_SAFE_NO_PAD.encode(bytes))
}

fn check_id(id: &str) -> AppResult<()> {
    if id.len() == 22
        && URL_SAFE_NO_PAD
            .decode(id)
            .is_ok_and(|bytes| bytes.len() == 16)
    {
        Ok(())
    } else {
        Err(AppError::Validation("Invalid sync identifier.".into()))
    }
}

pub fn link_device(conn: &mut Connection, actor: &Session, name: &str) -> AppResult<Link> {
    let name = validate::required("Device name", name, 80)?;
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
    require_personal(&tx)?;
    let authority_id = match setup(&tx)? {
        Some((id, None, _)) => id,
        Some(_) => {
            return Err(AppError::Conflict(
                "A linked device cannot act as the sync host.".into(),
            ))
        }
        None => {
            let id = random_id()?;
            tx.execute(
                "INSERT INTO personal_sync_setup (id, authority_id) VALUES (1, ?1)",
                [&id],
            )?;
            id
        }
    };
    let device_id = random_id()?;
    tx.execute(
        "INSERT INTO personal_sync_devices (id, user_id, name) VALUES (?1, ?2, ?3)",
        params![device_id, actor.user_id, name],
    )?;
    tx.commit()?;
    Ok(Link {
        authority_id,
        device_id,
    })
}

pub fn revoke_device(conn: &Connection, id: &str) -> AppResult<()> {
    require_personal(conn)?;
    check_id(id)?;
    conn.execute(
        "UPDATE personal_sync_devices SET revoked_at = strftime('%Y-%m-%dT%H:%M:%SZ','now')
         WHERE id = ?1 AND revoked_at IS NULL",
        [id],
    )?;
    Ok(())
}

pub fn configure_replica(conn: &mut Connection, link: &Link) -> AppResult<()> {
    configure_replica_at(conn, link, None)
}

pub(super) fn check_new_replica(conn: &Connection) -> AppResult<()> {
    require_personal(conn)?;
    if setup(conn)?.is_some() {
        return Err(AppError::Conflict(
            "This library already has a sync configuration.".into(),
        ));
    }
    let existing: bool = conn.query_row(
        "SELECT EXISTS(SELECT 1 FROM bibliographic_records)",
        [],
        |r| r.get(0),
    )?;
    if existing {
        return Err(AppError::Conflict(
            "Link an empty library. Existing collections require a separate initial upload.".into(),
        ));
    }
    Ok(())
}

pub(super) fn configure_replica_at(
    conn: &mut Connection,
    link: &Link,
    origin: Option<&str>,
) -> AppResult<()> {
    check_id(&link.authority_id)?;
    check_id(&link.device_id)?;
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
    require_personal(&tx)?;
    if let Some((authority, device, _)) = setup(&tx)? {
        return if authority == link.authority_id && device.as_deref() == Some(&link.device_id) {
            Ok(())
        } else {
            Err(AppError::Conflict(
                "This library already has a sync configuration.".into(),
            ))
        };
    }
    check_new_replica(&tx)?;
    tx.execute(
        "INSERT INTO personal_sync_setup (id, authority_id, replica_device, host_origin) VALUES (1, ?1, ?2, ?3)",
        params![link.authority_id, link.device_id, origin],
    )?;
    tx.commit()?;
    Ok(())
}

fn body(book: &Book) -> AppResult<String> {
    serde_json::to_string(book)
        .map_err(|_| AppError::Internal("Could not encode a synced book.".into()))
}

fn decode_book(body: &str) -> AppResult<Book> {
    serde_json::from_str(body)
        .map_err(|_| AppError::Internal("Could not read a saved sync book.".into()))
}

fn remember_book(tx: &Transaction<'_>, operation: &Operation, id: i64) -> AppResult<()> {
    tx.execute(
        "INSERT INTO personal_sync_books (device_id, operation_id, record_id) VALUES (?1, ?2, ?3)",
        params![operation.device_id, operation.operation_id, id],
    )?;
    Ok(())
}

fn append_feed(tx: &Transaction<'_>, operation: &Operation, body: &str) -> AppResult<i64> {
    tx.execute(
        "INSERT INTO personal_sync_feed (device_id, operation_id, body) VALUES (?1, ?2, ?3)",
        params![operation.device_id, operation.operation_id, body],
    )?;
    Ok(tx.last_insert_rowid())
}

pub fn record_new_book(
    tx: &Transaction<'_>,
    record_id: i64,
    input: &catalogue::RecordInput,
    copy: &catalogue::PersonalCopyInput,
) -> AppResult<()> {
    let Some((authority, device, _)) = setup(tx)? else {
        return Ok(());
    };
    let operation = Operation {
        device_id: device.clone().unwrap_or(authority),
        operation_id: random_id()?,
        book: Book {
            title: input.title.clone(),
            author: input
                .contributors
                .iter()
                .find(|c| c.role == "author")
                .map(|c| c.name.clone()),
            publisher: input.publisher.clone(),
            isbn: input.isbn.clone(),
            price_minor: copy.price_minor,
        },
    };
    let body = body(&operation.book)?;
    remember_book(tx, &operation, record_id)?;
    if device.is_some() {
        tx.execute(
            "INSERT INTO personal_sync_outbox (device_id, operation_id, body) VALUES (?1, ?2, ?3)",
            params![operation.device_id, operation.operation_id, body],
        )?;
    } else {
        append_feed(tx, &operation, &body)?;
    }
    Ok(())
}

fn require_link(conn: &Connection, actor: &Session, link: &Link) -> AppResult<()> {
    require_personal(conn)?;
    check_id(&link.device_id)?;
    let valid: bool = conn.query_row(
        "SELECT EXISTS(SELECT 1 FROM personal_sync_setup s JOIN personal_sync_devices d
            WHERE s.id = 1 AND s.replica_device IS NULL AND s.authority_id = ?1
              AND d.id = ?2 AND d.user_id = ?3 AND d.revoked_at IS NULL)",
        params![link.authority_id, link.device_id, actor.user_id],
        |r| r.get(0),
    )?;
    if !valid {
        return Err(AppError::Permission(
            "This sync device is not linked to your account.".into(),
        ));
    }
    Ok(())
}

fn insert_book(tx: &Transaction<'_>, actor: &Session, book: &Book) -> AppResult<i64> {
    let record = catalogue::RecordInput {
        id: None,
        title: book.title.clone(),
        subtitle: None,
        edition: None,
        publisher: book.publisher.clone(),
        publication_place: None,
        publication_year: None,
        language: None,
        physical_description: None,
        pagination: None,
        series: None,
        abstract_text: None,
        notes: None,
        isbn: book.isbn.clone(),
        classification_scheme_id: None,
        classification_number: None,
        keywords: None,
        contributors: book
            .author
            .iter()
            .map(|name| catalogue::ContributorDto {
                name: name.clone(),
                role: "author".into(),
            })
            .collect(),
        subjects: Vec::new(),
        categories: None,
    };
    let id = catalogue::save_record(tx, Some(actor), &record)?;
    catalogue::add_first_personal_copy(
        tx,
        actor,
        id,
        &catalogue::PersonalCopyInput {
            shelf_id: None,
            price_minor: book.price_minor,
        },
    )?;
    Ok(id)
}

pub fn push(
    conn: &mut Connection,
    actor: &Session,
    link: &Link,
    operation: &Operation,
) -> AppResult<i64> {
    check_id(&operation.operation_id)?;
    if operation.device_id != link.device_id {
        return Err(AppError::Permission(
            "The operation belongs to another device.".into(),
        ));
    }
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
    require_link(&tx, actor, link)?;
    let submitted = body(&operation.book)?;
    let receipt: Option<(i64, String)> = tx.query_row(
        "SELECT sequence, body FROM personal_sync_feed WHERE device_id = ?1 AND operation_id = ?2",
        params![operation.device_id, operation.operation_id], |r| Ok((r.get(0)?, r.get(1)?)),
    ).optional()?;
    if let Some((sequence, original)) = receipt {
        return if submitted == original {
            Ok(sequence)
        } else {
            Err(AppError::Conflict(
                "This sync operation already has a different payload.".into(),
            ))
        };
    }
    let id = insert_book(&tx, actor, &operation.book)?;
    remember_book(&tx, operation, id)?;
    let sequence = append_feed(&tx, operation, &submitted)?;
    tx.commit()?;
    Ok(sequence)
}

pub fn pull(
    conn: &Connection,
    actor: &Session,
    link: &Link,
    cursor: i64,
) -> AppResult<Vec<Change>> {
    require_link(conn, actor, link)?;
    if cursor < 0 {
        return Err(AppError::Validation("Invalid sync cursor.".into()));
    }
    let latest: i64 = conn.query_row(
        "SELECT COALESCE(MAX(sequence), 0) FROM personal_sync_feed",
        [],
        |r| r.get(0),
    )?;
    if cursor > latest {
        return Err(AppError::Conflict(
            "The sync host no longer has the requested cursor.".into(),
        ));
    }
    let mut statement = conn.prepare(
        "SELECT sequence, device_id, operation_id, body FROM personal_sync_feed
         WHERE sequence > ?1 ORDER BY sequence LIMIT ?2",
    )?;
    let rows = statement.query_map(params![cursor, PAGE_SIZE], |r| {
        Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get::<_, String>(3)?))
    })?;
    rows.map(|row| {
        let (sequence, device_id, operation_id, saved) = row?;
        Ok(Change {
            sequence,
            operation: Operation {
                device_id,
                operation_id,
                book: decode_book(&saved)?,
            },
        })
    })
    .collect()
}

pub fn pending(conn: &Connection) -> AppResult<Pending> {
    require_personal(conn)?;
    let (authority_id, _, cursor) = setup(conn)?
        .filter(|(_, device, _)| device.is_some())
        .ok_or_else(|| AppError::Conflict("This device is not configured for sync.".into()))?;
    let mut statement = conn.prepare(
        "SELECT device_id, operation_id, body FROM personal_sync_outbox ORDER BY rowid LIMIT ?1",
    )?;
    let rows = statement.query_map([PAGE_SIZE], |r| {
        Ok((r.get(0)?, r.get(1)?, r.get::<_, String>(2)?))
    })?;
    let operations = rows
        .map(|row| -> AppResult<_> {
            let (device_id, operation_id, saved) = row?;
            Ok(Operation {
                device_id,
                operation_id,
                book: decode_book(&saved)?,
            })
        })
        .collect::<AppResult<_>>()?;
    Ok(Pending {
        authority_id,
        cursor,
        operations,
    })
}

pub fn apply(
    conn: &mut Connection,
    actor: &Session,
    authority: &str,
    page: &[Change],
) -> AppResult<i64> {
    if page.len() > PAGE_SIZE as usize {
        return Err(AppError::Validation("The sync page is too large.".into()));
    }
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
    require_personal(&tx)?;
    let (expected, device, mut cursor) = setup(&tx)?
        .filter(|(_, device, _)| device.is_some())
        .ok_or_else(|| AppError::Conflict("This device is not configured for sync.".into()))?;
    if authority != expected {
        return Err(AppError::Permission(
            "This sync page belongs to another library.".into(),
        ));
    }
    for change in page {
        if cursor.checked_add(1) != Some(change.sequence) {
            return Err(AppError::Conflict(
                "Fetch a new sync page from the current cursor.".into(),
            ));
        }
        let operation = &change.operation;
        check_id(&operation.device_id)?;
        check_id(&operation.operation_id)?;
        if device.as_deref() == Some(&operation.device_id) {
            let queued: Option<String> = tx.query_row(
                "SELECT body FROM personal_sync_outbox WHERE device_id = ?1 AND operation_id = ?2",
                params![operation.device_id, operation.operation_id], |r| r.get(0),
            ).optional()?;
            if queued.as_deref() != Some(body(&operation.book)?.as_str()) {
                return Err(AppError::Conflict(
                    "The server acknowledgement differs from the queued book.".into(),
                ));
            }
            tx.execute(
                "DELETE FROM personal_sync_outbox WHERE device_id = ?1 AND operation_id = ?2",
                params![operation.device_id, operation.operation_id],
            )?;
        } else {
            let id = insert_book(&tx, actor, &operation.book)?;
            remember_book(&tx, operation, id)?;
        }
        cursor = change.sequence;
    }
    tx.execute(
        "UPDATE personal_sync_setup SET cursor = ?1 WHERE id = 1",
        [cursor],
    )?;
    tx.commit()?;
    Ok(cursor)
}
