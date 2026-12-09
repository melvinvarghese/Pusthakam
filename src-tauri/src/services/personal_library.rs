use crate::domain::{isbn, validate};
use crate::error::{AppError, AppResult};
use crate::services::{auth::Session, catalogue, personal_sync};
use rusqlite::{params, Connection, OptionalExtension, TransactionBehavior};
use serde::{Deserialize, Serialize};

pub(super) fn require_personal(conn: &Connection) -> AppResult<()> {
    let personal: bool = conn.query_row(
        "SELECT EXISTS(SELECT 1 FROM libraries WHERE id = 1 AND profile = 'private')",
        [],
        |row| row.get(0),
    )?;
    if !personal {
        return Err(AppError::Permission(
            "This feature is available in Personal library.".into(),
        ));
    }
    Ok(())
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WishInput {
    title: String,
    author: Option<String>,
    isbn: Option<String>,
}

#[derive(Serialize)]
pub struct WishBook {
    id: i64,
    title: String,
    author: Option<String>,
    isbn: Option<String>,
}

pub fn wish_list(conn: &Connection) -> AppResult<Vec<WishBook>> {
    require_personal(conn)?;
    let mut statement = conn.prepare(
        "SELECT id, title, author, isbn FROM personal_wish_list
         WHERE archived_at IS NULL ORDER BY created_at DESC, id DESC",
    )?;
    let rows = statement
        .query_map([], |r| {
            Ok(WishBook {
                id: r.get(0)?,
                title: r.get(1)?,
                author: r.get(2)?,
                isbn: r.get(3)?,
            })
        })?
        .collect::<Result<_, _>>()?;
    Ok(rows)
}

pub fn wish_add(conn: &Connection, input: &WishInput) -> AppResult<i64> {
    require_personal(conn)?;
    let title = validate::required("Title", &input.title, 300)?;
    let author = validate::optional("Author", input.author.as_deref(), 200)?;
    let isbn = validate::optional("ISBN", input.isbn.as_deref(), 40)?
        .map(|value| {
            isbn::both_forms(&value)
                .map(|(_, isbn13)| isbn13)
                .ok_or_else(|| {
                    AppError::Validation("That ISBN is not valid. Check the digits.".into())
                })
        })
        .transpose()?;
    let id = conn.query_row(
        "INSERT INTO personal_wish_list (title, author, isbn) VALUES (?1, ?2, ?3) RETURNING id",
        params![title, author, isbn],
        |row| row.get(0),
    )?;
    Ok(id)
}

pub fn wish_archive(conn: &Connection, id: i64) -> AppResult<()> {
    require_personal(conn)?;
    conn.execute(
        "UPDATE personal_wish_list SET archived_at = strftime('%Y-%m-%dT%H:%M:%SZ','now')
         WHERE id = ?1 AND archived_at IS NULL",
        [id],
    )?;
    Ok(())
}

pub fn wish_acquire(conn: &mut Connection, actor: &Session, id: i64) -> AppResult<i64> {
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
    require_personal(&tx)?;
    let saved: Option<(String, Option<String>, Option<String>, Option<String>, Option<i64>)> = tx.query_row(
        "SELECT title, author, isbn, archived_at, record_id FROM personal_wish_list WHERE id = ?1",
        [id],
        |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?, r.get(4)?)),
    ).optional()?;
    let Some((title, author, isbn, archived_at, record_id)) = saved else {
        return Err(AppError::NotFound(
            "This wish list book no longer exists.".into(),
        ));
    };
    if let Some(record_id) = record_id {
        return Ok(record_id);
    }
    if archived_at.is_some() {
        return Err(AppError::Conflict(
            "This book was removed from the wish list.".into(),
        ));
    }
    let duplicates = catalogue::find_duplicates(
        &tx,
        &catalogue::DuplicateProbe {
            id: None,
            title: title.clone(),
            first_author: author.clone(),
            isbn: isbn.clone(),
            publication_year: None,
        },
    )?;
    if !duplicates.is_empty() {
        return Err(AppError::Conflict(
            "A matching title may already be in My books. Review it before adding another copy."
                .into(),
        ));
    }
    let input = catalogue::RecordInput {
        title,
        isbn,
        contributors: author
            .into_iter()
            .map(|name| catalogue::ContributorDto {
                name,
                role: "author".into(),
            })
            .collect(),
        ..Default::default()
    };
    let record_id = catalogue::save_record(&tx, Some(actor), &input)?;
    let copy = catalogue::PersonalCopyInput {
        shelf_id: None,
        price_minor: None,
    };
    catalogue::add_first_personal_copy(&tx, actor, record_id, &copy)?;
    personal_sync::record_new_book(&tx, record_id, &input, &copy)?;
    tx.execute(
        "UPDATE personal_wish_list SET record_id = ?2, archived_at = strftime('%Y-%m-%dT%H:%M:%SZ','now') WHERE id = ?1",
        [id, record_id],
    )?;
    tx.commit()?;
    Ok(record_id)
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LoanReminder {
    record_id: i64,
    copy_id: i64,
    title: String,
    borrower: String,
    due_on: String,
    overdue: bool,
}

pub fn reminders(conn: &Connection) -> AppResult<Vec<LoanReminder>> {
    require_personal(conn)?;
    let mut statement = conn.prepare(
        "SELECT r.id, i.id, r.title, m.name, l.due_on, l.due_on < date('now','localtime')
         FROM loans l JOIN physical_items i ON i.id = l.item_id
         JOIN bibliographic_records r ON r.id = i.record_id JOIN members m ON m.id = l.member_id
         WHERE l.returned_at IS NULL AND l.due_on <= date('now','localtime','+7 days')
         ORDER BY l.due_on, l.id LIMIT 10",
    )?;
    let rows = statement
        .query_map([], |r| {
            Ok(LoanReminder {
                record_id: r.get(0)?,
                copy_id: r.get(1)?,
                title: r.get(2)?,
                borrower: r.get(3)?,
                due_on: r.get(4)?,
                overdue: r.get(5)?,
            })
        })?
        .collect::<Result<_, _>>()?;
    Ok(rows)
}
