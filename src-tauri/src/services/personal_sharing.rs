use crate::domain::validate;
use crate::error::{AppError, AppResult};
use crate::services::{catalogue_export::escape, personal_library, settings};
use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
use rand_core::{OsRng, RngCore};
use rusqlite::{params, Connection, OptionalExtension, TransactionBehavior};
use serde::Serialize;
use sha2::{Digest, Sha256};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ShareLink {
    url: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ShareSummary {
    id: i64,
    label: String,
    books: i64,
}

fn digest(token: &str) -> String {
    URL_SAFE_NO_PAD.encode(Sha256::digest(token.as_bytes()))
}

pub fn create(conn: &mut Connection, label: &str, ids: &[i64]) -> AppResult<ShareLink> {
    let label = validate::required("Link name", label, 100)?;
    if ids.is_empty() || ids.len() > 100 {
        return Err(AppError::Validation(
            "Select between 1 and 100 books.".into(),
        ));
    }
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
    personal_library::require_personal(&tx)?;
    let origin = settings::get(&tx, "web.public_url")?
        .filter(|value| !value.is_empty())
        .ok_or_else(|| {
            AppError::Validation(
                "Set the Public HTTPS address in Wi-Fi / LAN before creating a public link.".into(),
            )
        })?;
    let origin = super::staff_web::normalize_public_url(&origin)?;
    let mut bytes = [0; 24];
    OsRng
        .try_fill_bytes(&mut bytes)
        .map_err(|_| AppError::Internal("Could not create a share link.".into()))?;
    let token = URL_SAFE_NO_PAD.encode(bytes);
    let id: i64 = tx.query_row(
        "INSERT INTO personal_shares (label, token_hash) VALUES (?1, ?2) RETURNING id",
        params![label, digest(&token)],
        |r| r.get(0),
    )?;
    for record_id in ids {
        let inserted = tx.execute(
            "INSERT INTO personal_share_books (share_id, record_id)
             SELECT ?1, id FROM bibliographic_records WHERE id = ?2 AND archived_at IS NULL
             ON CONFLICT DO NOTHING",
            [id, *record_id],
        )?;
        if inserted != 1 {
            return Err(AppError::Validation(
                "A selected book was repeated, removed or archived.".into(),
            ));
        }
    }
    tx.commit()?;
    Ok(ShareLink {
        url: format!("{origin}/api/opac/shares/{token}"),
    })
}

pub fn list(conn: &Connection) -> AppResult<Vec<ShareSummary>> {
    personal_library::require_personal(conn)?;
    let mut statement = conn.prepare(
        "SELECT s.id, s.label, count(b.record_id) FROM personal_shares s
         LEFT JOIN personal_share_books b ON b.share_id = s.id
         WHERE s.revoked_at IS NULL GROUP BY s.id ORDER BY s.id DESC",
    )?;
    let rows = statement
        .query_map([], |r| {
            Ok(ShareSummary {
                id: r.get(0)?,
                label: r.get(1)?,
                books: r.get(2)?,
            })
        })?
        .collect::<Result<_, _>>()?;
    Ok(rows)
}

pub fn revoke(conn: &Connection, id: i64) -> AppResult<()> {
    personal_library::require_personal(conn)?;
    conn.execute(
        "UPDATE personal_shares SET revoked_at = strftime('%Y-%m-%dT%H:%M:%SZ','now')
         WHERE id = ?1 AND revoked_at IS NULL",
        [id],
    )?;
    Ok(())
}

pub fn render_public(conn: &Connection, token: &str) -> AppResult<Option<String>> {
    if token.len() != 32
        || !token
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || c == b'-' || c == b'_')
    {
        return Ok(None);
    }
    // Resolve the link and its visible titles in one snapshot. Use an explicit public field projection.
    let tx = conn.unchecked_transaction()?;
    let share = tx
        .query_row(
            "SELECT id, label FROM personal_shares WHERE token_hash = ?1 AND revoked_at IS NULL
         AND EXISTS (SELECT 1 FROM libraries WHERE id = 1 AND profile = 'private')",
            [digest(token)],
            |r| Ok((r.get::<_, i64>(0)?, r.get::<_, String>(1)?)),
        )
        .optional()?;
    let Some((share_id, label)) = share else {
        return Ok(None);
    };
    let label = escape(&label);
    let mut page = format!(
        "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\"><title>{label} | Pusthakam</title><main><h1>{label}</h1><ul>"
    );
    {
        let mut statement = tx.prepare(
            "SELECT r.title, r.publisher, (SELECT group_concat(c.name, ', ') FROM record_contributors rc
             JOIN contributors c ON c.id = rc.contributor_id WHERE rc.record_id = r.id AND rc.role = 'author')
             FROM personal_share_books b JOIN bibliographic_records r ON r.id = b.record_id
             WHERE b.share_id = ?1 AND r.archived_at IS NULL ORDER BY r.title COLLATE NOCASE, r.id",
        )?;
        let rows = statement.query_map([share_id], |r| {
            Ok((
                r.get::<_, String>(0)?,
                r.get::<_, Option<String>>(1)?,
                r.get::<_, Option<String>>(2)?,
            ))
        })?;
        for row in rows {
            let (title, publisher, author) = row?;
            page.push_str(&format!("<li><strong>{}</strong>", escape(&title)));
            for text in [author, publisher].into_iter().flatten() {
                page.push_str(&format!(" · {}", escape(&text)));
            }
            page.push_str("</li>");
        }
    }
    page.push_str("</ul></main></html>");
    tx.commit()?;
    Ok(Some(page))
}
