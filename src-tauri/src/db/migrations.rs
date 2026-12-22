//! Version-controlled migrations. Each migration is an immutable SQL file embedded in the binary.
//! Applied migrations are recorded with a SHA-256 checksum; if an applied migration's SQL changes,
//! startup aborts rather than running against a schema that no longer matches the code.
//! LF/CRLF checkout differences are equivalent; historical raw-byte checksums remain valid.

use crate::error::{AppError, AppResult};
use rusqlite::{Connection, OptionalExtension};
use sha2::{Digest, Sha256};

pub struct Migration {
    pub version: i64,
    pub name: &'static str,
    pub sql: &'static str,
}

pub const MIGRATIONS: &[Migration] = &[
    Migration {
        version: 1,
        name: "core",
        sql: include_str!("../../migrations/0001_core.sql"),
    },
    Migration {
        version: 2,
        name: "config",
        sql: include_str!("../../migrations/0002_config.sql"),
    },
    Migration {
        version: 3,
        name: "auth",
        sql: include_str!("../../migrations/0003_auth.sql"),
    },
    Migration {
        version: 4,
        name: "catalogue",
        sql: include_str!("../../migrations/0004_catalogue.sql"),
    },
    Migration {
        version: 5,
        name: "members",
        sql: include_str!("../../migrations/0005_members.sql"),
    },
    Migration {
        version: 6,
        name: "loans",
        sql: include_str!("../../migrations/0006_loans.sql"),
    },
    Migration {
        version: 7,
        name: "loan_renewals",
        sql: include_str!("../../migrations/0007_loan_renewals.sql"),
    },
    Migration {
        version: 8,
        name: "reservations",
        sql: include_str!("../../migrations/0008_reservations.sql"),
    },
    Migration {
        version: 9,
        name: "fines",
        sql: include_str!("../../migrations/0009_fines.sql"),
    },
    Migration {
        version: 10,
        name: "loan_return_condition",
        sql: include_str!("../../migrations/0010_loan_return_condition.sql"),
    },
    Migration {
        version: 11,
        name: "member_photos",
        sql: include_str!("../../migrations/0011_member_photos.sql"),
    },
    Migration {
        version: 12,
        name: "staff_session_revision",
        sql: include_str!("../../migrations/0012_staff_session_revision.sql"),
    },
    Migration {
        version: 13,
        name: "administrator_recovery",
        sql: include_str!("../../migrations/0013_administrator_recovery.sql"),
    },
    Migration {
        version: 14,
        name: "stock_checks",
        sql: include_str!("../../migrations/0014_stock_checks.sql"),
    },
    Migration {
        version: 15,
        name: "stock_transfers",
        sql: include_str!("../../migrations/0015_stock_transfers.sql"),
    },
    Migration {
        version: 16,
        name: "book_covers",
        sql: include_str!("../../migrations/0016_book_covers.sql"),
    },
    Migration {
        version: 17,
        name: "calendar_closed_weekdays",
        sql: include_str!("../../migrations/0017_calendar_closed_weekdays.sql"),
    },
    Migration {
        version: 18,
        name: "loan_import_provenance",
        sql: include_str!("../../migrations/0018_loan_import_provenance.sql"),
    },
    Migration {
        version: 19,
        name: "renewal_import_provenance",
        sql: include_str!("../../migrations/0019_renewal_import_provenance.sql"),
    },
    Migration {
        version: 20,
        name: "history_bundle_import",
        sql: include_str!("../../migrations/0020_history_bundle_import.sql"),
    },
    Migration {
        version: 21,
        name: "acquisitions",
        sql: include_str!("../../migrations/0021_acquisitions.sql"),
    },
    Migration {
        version: 22,
        name: "serials",
        sql: include_str!("../../migrations/0022_serials.sql"),
    },
    Migration {
        version: 23,
        name: "classification_authorities",
        sql: include_str!("../../migrations/0023_classification_authorities.sql"),
    },
    Migration {
        version: 24,
        name: "lan_mode",
        sql: include_str!("../../migrations/0024_lan_mode.sql"),
    },
    Migration {
        version: 25,
        name: "member_opac_auth",
        sql: include_str!("../../migrations/0025_member_opac_auth.sql"),
    },
    Migration {
        version: 26,
        name: "member_profile_fields",
        sql: include_str!("../../migrations/0026_member_profile_fields.sql"),
    },
    Migration {
        // Written in parallel as 0025 on the browse-categories branch; renumbered when both
        // branches met on main. No released build ever shipped it as version 25.
        version: 27,
        name: "browse_categories",
        sql: include_str!("../../migrations/0027_browse_categories.sql"),
    },
    Migration {
        version: 28,
        name: "other_library_profile",
        sql: include_str!("../../migrations/0028_other_library_profile.sql"),
    },
    Migration {
        version: 29,
        name: "opac_hold_notifications",
        sql: include_str!("../../migrations/0029_opac_hold_notifications.sql"),
    },
    Migration {
        version: 30,
        name: "serial_issue_volume",
        sql: include_str!("../../migrations/0030_serial_issue_volume.sql"),
    },
    Migration {
        version: 31,
        name: "opac_acquisition_requests",
        sql: include_str!("../../migrations/0031_opac_acquisition_requests.sql"),
    },
    Migration {
        version: 32,
        name: "optional_loan_due_date",
        sql: include_str!("../../migrations/0032_optional_loan_due_date.sql"),
    },
    Migration {
        version: 33,
        name: "personal_reading",
        sql: include_str!("../../migrations/0033_personal_reading.sql"),
    },
    Migration {
        version: 34,
        name: "personal_sync_books",
        sql: include_str!("../../migrations/0034_personal_sync_books.sql"),
    },
    Migration {
        version: 35,
        name: "personal_sync_origin",
        sql: include_str!("../../migrations/0035_personal_sync_origin.sql"),
    },
    Migration {
        version: 36,
        name: "personal_wish_list",
        sql: include_str!("../../migrations/0036_personal_wish_list.sql"),
    },
    Migration {
        version: 37,
        name: "personal_shares",
        sql: include_str!("../../migrations/0037_personal_shares.sql"),
    },
    Migration {
        version: 38,
        name: "circulation_planning",
        sql: include_str!("../../migrations/0038_circulation_planning.sql"),
    },
];

pub fn checksum(sql: &str) -> String {
    raw_checksum(&sql.replace("\r\n", "\n"))
}

fn raw_checksum(sql: &str) -> String {
    Sha256::digest(sql.as_bytes())
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect()
}

/// Latest version defined in this build.
pub fn latest_version() -> i64 {
    MIGRATIONS.last().map(|m| m.version).unwrap_or(0)
}

/// Applies pending migrations in order, each inside its own transaction.
/// Returns the resulting schema version.
pub fn run(conn: &mut Connection, migrations: &[Migration]) -> AppResult<i64> {
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS schema_migrations (
            version    INTEGER PRIMARY KEY,
            name       TEXT NOT NULL,
            checksum   TEXT NOT NULL,
            applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
         );",
    )?;

    // Refuse to open a database created by a newer version of the app.
    let current: i64 = conn.query_row(
        "SELECT COALESCE(MAX(version),0) FROM schema_migrations",
        [],
        |r| r.get(0),
    )?;
    let newest_known = migrations.last().map(|m| m.version).unwrap_or(0);
    if current > newest_known {
        return Err(AppError::Conflict(format!(
            "This library database (schema v{current}) was created by a newer version of Pusthakam. \
             Please update the application."
        )));
    }

    for m in migrations {
        let existing: Option<String> = conn
            .query_row(
                "SELECT checksum FROM schema_migrations WHERE version = ?1",
                [m.version],
                |r| r.get(0),
            )
            .optional()?;
        let sum = checksum(m.sql);
        match existing {
            Some(stored)
                if stored == sum
                    || stored
                        == raw_checksum(&m.sql.replace("\r\n", "\n").replace('\n', "\r\n")) =>
            {
                continue
            }
            Some(_) => {
                return Err(AppError::Internal(format!(
                    "migration {:04}_{} was modified after it was applied",
                    m.version, m.name
                )))
            }
            None => {
                // The loan rebuild preserves IDs referenced by fine, renewal and import history.
                let rebuild = m.name == "optional_loan_due_date";
                let foreign_keys: bool = conn.pragma_query_value(None, "foreign_keys", |r| r.get(0))?;
                if rebuild {
                    conn.pragma_update(None, "foreign_keys", false)?;
                }
                let result = (|| -> AppResult<()> {
                    let tx = conn.transaction()?;
                    tx.execute_batch(m.sql)?;
                    if rebuild && tx.prepare("PRAGMA foreign_key_check")?.exists([])? {
                        return Err(AppError::Internal("Loan migration failed its foreign key check.".into()));
                    }
                    tx.execute(
                        "INSERT INTO schema_migrations (version, name, checksum) VALUES (?1, ?2, ?3)",
                        (m.version, m.name, &sum),
                    )?;
                    tx.commit()?;
                    Ok(())
                })();
                if rebuild {
                    conn.pragma_update(None, "foreign_keys", foreign_keys)?;
                }
                result?;
                tracing::info!(version = m.version, name = m.name, "applied migration");
            }
        }
    }
    Ok(conn.query_row(
        "SELECT COALESCE(MAX(version),0) FROM schema_migrations",
        [],
        |r| r.get(0),
    )?)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn mem() -> Connection {
        let c = Connection::open_in_memory().unwrap();
        c.pragma_update(None, "foreign_keys", "ON").unwrap();
        c
    }

    #[test]
    fn fresh_database_gets_all_migrations() {
        let mut c = mem();
        assert_eq!(run(&mut c, MIGRATIONS).unwrap(), latest_version());
        let n: i64 = c
            .query_row("SELECT count(*) FROM schema_migrations", [], |r| r.get(0))
            .unwrap();
        assert_eq!(n as usize, MIGRATIONS.len());
    }

    #[test]
    fn running_twice_is_a_no_op() {
        let mut c = mem();
        run(&mut c, MIGRATIONS).unwrap();
        run(&mut c, MIGRATIONS).unwrap();
        let n: i64 = c
            .query_row("SELECT count(*) FROM schema_migrations", [], |r| r.get(0))
            .unwrap();
        assert_eq!(n as usize, MIGRATIONS.len());
    }

    #[test]
    fn upgrade_applies_only_new_migrations() {
        let mut c = mem();
        run(&mut c, MIGRATIONS).unwrap();
        let next = latest_version() + 1;
        let mut all: Vec<Migration> = MIGRATIONS
            .iter()
            .map(|m| Migration {
                version: m.version,
                name: m.name,
                sql: m.sql,
            })
            .collect();
        all.push(Migration {
            version: next,
            name: "extra",
            sql: "CREATE TABLE extra (id INTEGER PRIMARY KEY);",
        });
        assert_eq!(run(&mut c, &all).unwrap(), next);
        c.execute("INSERT INTO extra DEFAULT VALUES", []).unwrap();
    }

    #[test]
    fn upgrade_preserves_open_and_closed_loans_and_snapshots_only_open_fine_terms() {
        let mut c = mem();
        let previous = MIGRATIONS.iter().position(|m| m.version == 9).unwrap();
        assert_eq!(run(&mut c, &MIGRATIONS[..previous]).unwrap(), 8);
        c.execute_batch(
            "INSERT INTO libraries (id, name, profile, currency, locale) VALUES (1, 'Test Library', 'school', 'INR', 'en');
             INSERT INTO staff_users (id, username, display_name, password_hash, role_id)
                SELECT 1, 'test', 'Test Librarian', 'unused', id FROM roles WHERE code = 'administrator';
             INSERT INTO member_categories (id, name) VALUES (1, 'Students');
             INSERT INTO item_categories (id, name) VALUES (1, 'Books');
             INSERT INTO members (id, member_number, name, category_id, expires_on)
                VALUES (1, 'M-1', 'Asha Nair', 1, '2030-12-31');
             INSERT INTO circulation_policies (member_category_id, item_category_id, loan_days, max_loans,
                fine_per_day_minor, fine_grace_days, fine_cap_minor) VALUES (1, 1, 14, 4, 150, 2, 800);
             INSERT INTO bibliographic_records (id, title) VALUES (1, 'Test Book');
             INSERT INTO physical_items (id, record_id, accession_no, barcode, item_category_id, status)
                VALUES (1, 1, 'COPY-1', 'COPY-1', 1, 'on_loan'), (2, 1, 'COPY-2', 'COPY-2', 1, 'available');
             INSERT INTO loans (id, item_id, member_id, item_category_id, issued_by, due_on, returned_at, returned_by)
                VALUES (1, 1, 1, 1, 1, '2026-10-10', NULL, NULL), (2, 2, 1, 1, 1, '2026-10-10', '2026-10-12T00:00:00Z', 1);",
        ).unwrap();
        assert_eq!(run(&mut c, MIGRATIONS).unwrap(), latest_version());
        let terms: (i64, i64, i64, String) = c.query_row(
            "SELECT rate_minor, grace_days, cap_minor, currency FROM loan_fine_terms WHERE loan_id = 1",
            [], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
        ).unwrap();
        assert_eq!(terms, (150, 2, 800, "INR".into()));
        let count: i64 = c
            .query_row("SELECT count(*) FROM loan_fine_terms", [], |r| r.get(0))
            .unwrap();
        assert_eq!(count, 1);
        let closed: (String, String) = c
            .query_row(
                "SELECT returned_at, return_condition FROM loans WHERE id = 2",
                [],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )
            .unwrap();
        assert_eq!(closed, ("2026-10-12T00:00:00Z".into(), "available".into()));
        assert_eq!(
            c.query_row("SELECT count(*) FROM fines", [], |r| r.get::<_, i64>(0))
                .unwrap(),
            0
        );
    }

    #[test]
    fn tampered_migration_is_rejected() {
        let mut c = mem();
        run(&mut c, MIGRATIONS).unwrap();
        let mut tampered: Vec<Migration> = MIGRATIONS
            .iter()
            .map(|m| Migration {
                version: m.version,
                name: m.name,
                sql: m.sql,
            })
            .collect();
        tampered[0].sql = "CREATE TABLE evil (id INTEGER);";
        let err = run(&mut c, &tampered).unwrap_err();
        assert!(matches!(err, AppError::Internal(_)));
    }

    #[test]
    fn line_ending_only_changes_allow_upgrade_without_rewriting_history() {
        let mut c = mem();
        // The owner's older builds recorded CRLF for 1..15 and LF for 16..24.
        run(&mut c, &MIGRATIONS[..24]).unwrap();
        for m in &MIGRATIONS[..24] {
            let lf = m.sql.replace("\r\n", "\n");
            let historical = if m.version <= 15 {
                lf.replace('\n', "\r\n")
            } else {
                lf
            };
            let stored: String = Sha256::digest(historical.as_bytes())
                .iter()
                .map(|b| format!("{b:02x}"))
                .collect();
            c.execute(
                "UPDATE schema_migrations SET checksum = ?1 WHERE version = ?2",
                (&stored, m.version),
            )
            .unwrap();
        }
        c.execute(
            "INSERT INTO bibliographic_records (id, title) VALUES (42, 'Preserved book')",
            [],
        )
        .unwrap();
        c.execute(
            "INSERT INTO book_covers (record_id, png) VALUES (42, X'010203')",
            [],
        )
        .unwrap();
        let history: Vec<(i64, String, String)> = {
            let mut stmt = c
                .prepare(
                    "SELECT version, checksum, applied_at FROM schema_migrations ORDER BY version",
                )
                .unwrap();
            stmt.query_map([], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)))
                .unwrap()
                .collect::<Result<_, _>>()
                .unwrap()
        };
        assert_eq!(run(&mut c, MIGRATIONS).unwrap(), latest_version());
        assert_eq!(run(&mut c, MIGRATIONS).unwrap(), latest_version());
        for (version, sum, applied) in history {
            let actual: (String, String) = c
                .query_row(
                    "SELECT checksum, applied_at FROM schema_migrations WHERE version = ?1",
                    [version],
                    |r| Ok((r.get(0)?, r.get(1)?)),
                )
                .unwrap();
            assert_eq!(actual, (sum, applied));
        }
        let book: (String, Vec<u8>) = c.query_row("SELECT title, png FROM bibliographic_records JOIN book_covers ON record_id = id WHERE id = 42", [], |r| Ok((r.get(0)?, r.get(1)?))).unwrap();
        assert_eq!(book, ("Preserved book".into(), vec![1, 2, 3]));
    }

    #[test]
    fn checksums_ignore_only_crlf_line_endings() {
        assert_eq!(checksum("SELECT 1;\n"), checksum("SELECT 1;\r\n"));
        assert_ne!(checksum("SELECT 1;\n"), checksum("SELECT 2;\n"));
        assert_ne!(checksum("SELECT 1;\n"), checksum("SELECT 1; \n"));
    }

    #[test]
    fn other_profile_upgrade_preserves_existing_library_and_constraints() {
        let mut c = mem();
        run(&mut c, &MIGRATIONS[..27]).unwrap();
        c.execute_batch("INSERT INTO libraries (id,name,profile,address,contact,currency,locale,created_at,updated_at)
            VALUES (1,'Existing Library','school','Main Road','contact','INR','ml','2025-01-01T00:00:00Z','2026-01-01T00:00:00Z');
            INSERT INTO bibliographic_records (id,title) VALUES (42,'Preserved book');
            INSERT INTO application_settings (key,value) VALUES ('covers.online_enabled','false');").unwrap();
        let identity = |conn: &Connection| -> Vec<rusqlite::types::Value> {
            conn.query_row("SELECT * FROM libraries", [], |r| {
                (0..9).map(|i| r.get(i)).collect()
            })
            .unwrap()
        };
        let before = identity(&c);
        assert_eq!(run(&mut c, MIGRATIONS).unwrap(), latest_version());
        assert_eq!(identity(&c), before);
        assert_eq!(
            c.query_row(
                "SELECT title FROM bibliographic_records WHERE id=42",
                [],
                |r| r.get::<_, String>(0)
            )
            .unwrap(),
            "Preserved book"
        );
        assert_eq!(
            c.query_row(
                "SELECT value FROM application_settings WHERE key='covers.online_enabled'",
                [],
                |r| r.get::<_, String>(0)
            )
            .unwrap(),
            "false"
        );
        c.execute("UPDATE libraries SET profile='other' WHERE id=1", [])
            .unwrap();
        for sql in [
            "UPDATE libraries SET profile='unknown'",
            "UPDATE libraries SET name=' '",
            "UPDATE libraries SET currency='R'",
            "UPDATE libraries SET id=2",
        ] {
            assert!(c.execute(sql, []).is_err(), "{sql}");
        }
        assert!(!c
            .prepare("PRAGMA foreign_key_check")
            .unwrap()
            .exists([])
            .unwrap());
        assert_eq!(run(&mut c, MIGRATIONS).unwrap(), latest_version());
    }

    #[test]
    fn failed_other_profile_upgrade_restores_original_table_and_history() {
        let mut c = mem();
        run(&mut c, &MIGRATIONS[..27]).unwrap();
        c.execute("INSERT INTO libraries (id,name,profile,currency,locale) VALUES (1,'Existing','school','INR','en')", []).unwrap();
        let mut broken: Vec<_> = MIGRATIONS[..27]
            .iter()
            .map(|m| Migration {
                version: m.version,
                name: m.name,
                sql: m.sql,
            })
            .collect();
        broken.push(Migration {
            version: 28,
            name: "other_library_profile",
            sql: concat!(
                include_str!("../../migrations/0028_other_library_profile.sql"),
                "\nINSERT INTO missing_upgrade_table VALUES(1);"
            ),
        });
        assert!(run(&mut c, &broken).is_err());
        assert_eq!(
            c.query_row("SELECT name FROM libraries", [], |r| r.get::<_, String>(0))
                .unwrap(),
            "Existing"
        );
        assert_eq!(
            c.query_row("SELECT max(version) FROM schema_migrations", [], |r| r
                .get::<_, i64>(0))
                .unwrap(),
            27
        );
        assert!(c
            .execute("UPDATE libraries SET profile='other'", [])
            .is_err());
        assert_eq!(run(&mut c, MIGRATIONS).unwrap(), latest_version());
        c.execute("UPDATE libraries SET profile='other'", [])
            .unwrap();
    }

    #[test]
    fn failed_migration_rolls_back_completely() {
        let mut c = mem();
        let bad = [Migration {
            version: 1,
            name: "bad",
            sql: "CREATE TABLE half (id INTEGER); INSERT INTO nonexistent VALUES (1);",
        }];
        assert!(run(&mut c, &bad).is_err());
        let exists: Option<String> = c
            .query_row(
                "SELECT name FROM sqlite_master WHERE name='half'",
                [],
                |r| r.get(0),
            )
            .optional()
            .unwrap();
        assert!(exists.is_none(), "partial migration must not persist");
        let n: i64 = c
            .query_row("SELECT count(*) FROM schema_migrations", [], |r| r.get(0))
            .unwrap();
        assert_eq!(n, 0);
    }

    #[test]
    fn database_from_newer_app_is_refused() {
        let mut c = mem();
        run(&mut c, MIGRATIONS).unwrap();
        c.execute(
            "INSERT INTO schema_migrations (version, name, checksum) VALUES (999,'future','x')",
            [],
        )
        .unwrap();
        assert!(matches!(
            run(&mut c, MIGRATIONS).unwrap_err(),
            AppError::Conflict(_)
        ));
    }

    #[test]
    fn library_row_is_limited_to_one() {
        let mut c = mem();
        run(&mut c, MIGRATIONS).unwrap();
        let ins = "INSERT INTO libraries (id,name,profile,currency,locale) VALUES (?1,'Test','school','INR','en')";
        c.execute(ins, [1]).unwrap();
        assert!(c.execute(ins, [2]).is_err());
    }
}
