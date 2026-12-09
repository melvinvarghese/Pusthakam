//! Local-only protocol trial. The queue and receipt tables belong to this test.

use super::{json, setup_body, Harness, Manager, Value};
use pusthakam_lib::{
    error::{AppError, AppResult},
    services::{auth, catalogue},
    state::AppState,
};
use rusqlite::{params, Connection, OptionalExtension, TransactionBehavior};

fn apply_queued_book(
    server: &mut Connection,
    actor: &auth::Session,
    device: &str,
    operation: &str,
    payload: &str,
) -> AppResult<i64> {
    let tx = server.transaction_with_behavior(TransactionBehavior::Immediate)?;
    let applied: Option<(String, i64)> = tx
        .query_row(
            "SELECT payload, record_id FROM trial_receipts WHERE device = ?1 AND operation = ?2",
            (device, operation),
            |row| Ok((row.get(0)?, row.get(1)?)),
        )
        .optional()?;
    if let Some((original, id)) = applied {
        return if payload == original {
            Ok(id)
        } else {
            Err(AppError::Conflict(
                "This operation key belongs to different data.".into(),
            ))
        };
    }
    let input = serde_json::from_str(payload)
        .map_err(|_| AppError::Validation("Invalid queued book.".into()))?;
    let id = catalogue::save_record(&tx, Some(actor), &input)?;
    let copy = serde_json::from_str("{}").unwrap();
    catalogue::add_first_personal_copy(&tx, actor, id, &copy)?;
    tx.execute(
        "INSERT INTO trial_receipts (device, operation, payload, record_id) VALUES (?1, ?2, ?3, ?4)",
        params![device, operation, payload, id],
    )?;
    tx.commit()?;
    Ok(id)
}

#[test]
fn offline_personal_sync_trial_replays_a_book_once_and_rejects_a_conflicting_loan() {
    let h = Harness::new();
    let mut setup = setup_body();
    setup["input"]["library"]["profile"] = json!("private");
    h.ok("complete_setup", setup);
    let state = h.webview.state::<AppState>();

    let devices = tempfile::tempdir().unwrap();
    let device_a = devices.path().join("device-a.sqlite");
    let device_b = devices.path().join("device-b.sqlite");
    for path in [&device_a, &device_b] {
        let local = Connection::open(path).unwrap();
        local
            .execute_batch("CREATE TABLE outbox (id TEXT PRIMARY KEY, body TEXT NOT NULL)")
            .unwrap();
    }

    // No server call is needed to queue an edit. Reopen the first device before reconnecting.
    Connection::open(&device_a)
        .unwrap()
        .execute(
            "INSERT INTO outbox VALUES (?1, ?2)",
            (
                "book-1",
                json!({"title": "ألف ليلة وليلة", "contributors": [], "subjects": []}).to_string(),
            ),
        )
        .unwrap();
    let local_a = Connection::open(&device_a).unwrap();
    let pending: String = local_a
        .query_row("SELECT body FROM outbox WHERE id = 'book-1'", [], |row| {
            row.get(0)
        })
        .unwrap();
    let id = {
        let mut server = state.conn().unwrap();
        server
            .execute_batch(
                "CREATE TABLE trial_receipts (
                device TEXT NOT NULL, operation TEXT NOT NULL, payload TEXT NOT NULL,
                record_id INTEGER NOT NULL REFERENCES bibliographic_records(id),
                PRIMARY KEY (device, operation)
             )",
            )
            .unwrap();
        let actor = auth::login(&server, "admin", "a long passphrase").unwrap();
        let invalid = json!({"title": "", "contributors": [], "subjects": []}).to_string();
        assert_eq!(
            apply_queued_book(&mut server, &actor, "device-a", "book-1", &invalid)
                .unwrap_err()
                .code(),
            "VALIDATION"
        );
        let id = apply_queued_book(&mut server, &actor, "device-a", "book-1", &pending).unwrap();
        // The acknowledgement is lost, so the device sends the same operation again.
        assert_eq!(
            apply_queued_book(&mut server, &actor, "device-a", "book-1", &pending).unwrap(),
            id
        );
        assert_eq!(
            apply_queued_book(&mut server, &actor, "device-a", "book-1", &invalid)
                .unwrap_err()
                .code(),
            "CONFLICT"
        );
        let counts: (i64, i64, i64) = server
            .query_row(
                "SELECT (SELECT COUNT(*) FROM bibliographic_records),
                    (SELECT COUNT(*) FROM physical_items),
                    (SELECT COUNT(*) FROM trial_receipts)",
                [],
                |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?)),
            )
            .unwrap();
        assert_eq!(counts, (1, 1, 1));
        id
    };
    local_a
        .execute("DELETE FROM outbox WHERE id = 'book-1'", [])
        .unwrap();

    let record = h.ok("catalogue_get_record", json!({"id": id}));
    assert_eq!(record["title"], "ألف ليلة وليلة");
    let barcode = &record["copies"][0]["barcode"];
    let config = h.ok("config_overview", json!({}));
    let category = &config["memberCategories"][0]["id"];
    let local_b = Connection::open(&device_b).unwrap();
    for (device, member_number, name) in [(&local_a, "A", "Amal"), (&local_b, "B", "Kiran")] {
        h.ok(
            "members_save",
            json!({"input": {"memberNumber": member_number, "name": name, "categoryId": category}}),
        );
        let mut loan =
            json!({"memberNumber": member_number, "barcode": barcode, "personal": {"dueOn": null}});
        let preview = h.ok("circulation_prepare_issue", loan.clone());
        loan["memberId"] = preview["memberId"].clone();
        loan["itemId"] = preview["itemId"].clone();
        loan["dueOn"] = Value::Null;
        device
            .execute(
                "INSERT INTO outbox VALUES ('loan-1', ?1)",
                [loan.to_string()],
            )
            .unwrap();
    }
    let queued = |device: &Connection| -> Value {
        let saved: String = device
            .query_row("SELECT body FROM outbox WHERE id = 'loan-1'", [], |row| {
                row.get(0)
            })
            .unwrap();
        serde_json::from_str(&saved).unwrap()
    };
    h.ok("circulation_issue", queued(&local_a));
    local_a
        .execute("DELETE FROM outbox WHERE id = 'loan-1'", [])
        .unwrap();
    assert_eq!(h.code("circulation_issue", queued(&local_b)), "CONFLICT");
    assert_eq!(
        h.ok(
            "circulation_list_open_loans",
            json!({"search": "", "page": 1})
        )["total"],
        1
    );
    let authoritative = h.ok("catalogue_get_record", json!({"id": id}));
    assert_eq!(authoritative["currentBorrowers"][0]["name"], "Amal");
    assert_eq!(queued(&local_b)["memberNumber"], "B");
}

#[test]
fn linked_devices_exchange_books_through_the_persistent_sync_feed() {
    let host = Harness::new();
    assert_eq!(
        host.code("personal_sync_link", json!({"name": "Laptop"})),
        "AUTH_FAILED"
    );
    let a = Harness::with_http(false);
    let b = Harness::with_http(false);
    let mut setup = setup_body();
    setup["input"]["library"]["profile"] = json!("private");
    for instance in [&host, &a, &b] {
        instance.ok("complete_setup", setup.clone());
    }
    let link_a = host.ok("personal_sync_link", json!({"name": "Laptop"}));
    let link_b = host.ok("personal_sync_link", json!({"name": "Other desktop"}));
    for (instance, link) in [(&a, &link_a), (&b, &link_b)] {
        instance.ok("personal_sync_configure_replica", json!({"link": link}));
    }
    let add_book = |instance: &Harness, title: &str| {
        instance.ok("catalogue_save_record", json!({
            "input": {"title": title, "contributors": [{"name": "Amal", "role": "author"}], "subjects": []},
            "personalCopy": {"priceMinor": 1450}
        }))
    };
    add_book(&host, "L’Étranger");
    add_book(&a, "ألف ليلة وليلة");
    let pending = a.ok("personal_sync_pending", json!({}));
    let operation = &pending["operations"][0];
    assert_eq!(pending["cursor"], 0);
    assert_eq!(pending["operations"].as_array().unwrap().len(), 1);
    assert_eq!(
        host.code(
            "personal_sync_push",
            json!({"link": link_b, "operation": operation})
        ),
        "PERMISSION_DENIED"
    );
    let push = json!({"link": link_a, "operation": operation});
    assert_eq!(host.ok("personal_sync_push", push.clone()), 2);
    assert_eq!(host.ok("personal_sync_push", push.clone()), 2);
    let mut altered = push;
    altered["operation"]["book"]["title"] = json!("Wrong book");
    assert_eq!(host.code("personal_sync_push", altered), "CONFLICT");
    let pull = |link: &Value| host.ok("personal_sync_pull", json!({"link": link, "cursor": 0}));
    let changes = pull(&link_b);
    let authority = &link_b["authorityId"];
    assert_eq!(changes.as_array().unwrap().len(), 2);
    let mut invalid_page = changes.clone();
    invalid_page[1]["sequence"] = json!(3);
    assert_eq!(
        b.code(
            "personal_sync_apply",
            json!({"authorityId": authority, "changes": invalid_page})
        ),
        "CONFLICT"
    );
    let query = json!({"query": {"page": 1, "pageSize": 25}});
    assert_eq!(b.ok("catalogue_search", query.clone())["total"], 0);
    assert_eq!(
        b.ok(
            "personal_sync_apply",
            json!({"authorityId": authority, "changes": changes})
        ),
        2
    );
    assert_eq!(
        a.ok(
            "personal_sync_apply",
            json!({"authorityId": authority, "changes": pull(&link_a)})
        ),
        2
    );
    assert_eq!(
        a.ok("personal_sync_pending", json!({}))["operations"],
        json!([])
    );
    for instance in [&host, &a, &b] {
        assert_eq!(instance.ok("catalogue_search", query.clone())["total"], 2);
    }
    host.ok(
        "personal_sync_revoke",
        json!({"deviceId": link_a["deviceId"]}),
    );
    assert_eq!(
        host.code("personal_sync_pull", json!({"link": link_a, "cursor": 2})),
        "PERMISSION_DENIED"
    );
    assert_eq!(
        host.ok("personal_sync_pull", json!({"link": link_b, "cursor": 2})),
        json!([])
    );
}

#[test]
fn desktop_sync_requires_an_https_origin_before_linking() {
    let instance = Harness::with_http(false);
    let mut setup = setup_body();
    setup["input"]["library"]["profile"] = json!("private");
    instance.ok("complete_setup", setup);
    for origin in [
        "http://127.0.0.1:4318",
        "https://secret@books.example",
        "https://books.example/staff",
    ] {
        assert_eq!(
            instance.code("personal_sync_connect", json!({
                "host": origin, "deviceName": "Laptop", "username": "admin", "password": "test only"
            })),
            "VALIDATION"
        );
    }
    assert_eq!(instance.ok("personal_sync_status", json!({}))["mode"], "unlinked");
}
