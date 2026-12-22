pub mod commands;
pub mod db;
mod desktop_tray;
pub mod domain;
pub mod error;
pub mod launch_at_startup;
pub mod logging;
pub mod paths;
pub mod services;
pub mod state;

use std::sync::Mutex;
use tauri::Manager;

/// Every command the UI may call. A macro so the real app and the IPC tests register the same list.
#[macro_export]
macro_rules! app_handlers {
    () => {
        ::tauri::generate_handler![
            $crate::commands::app::app_info,
            $crate::commands::app::dashboard_overview,
            $crate::commands::app::dashboard_hold_notifications,
            $crate::commands::app::dashboard_read_hold_notification,
            $crate::commands::app::get_setting,
            $crate::commands::app::set_setting,
            $crate::commands::app::launch_at_startup_get,
            $crate::commands::app::launch_at_startup_set,
            $crate::commands::auth::setup_status,
            $crate::commands::auth::complete_setup,
            $crate::commands::auth::login,
            $crate::commands::auth::logout,
            $crate::commands::auth::current_session,
            $crate::commands::auth::desktop_library_list,
            $crate::commands::auth::desktop_library_open,
            $crate::commands::config::config_overview,
            $crate::commands::config::config_calendar,
            $crate::commands::config::config_save_closed_weekdays,
            $crate::commands::config::config_save_holiday,
            $crate::commands::config::config_remove_holiday,
            $crate::commands::config::config_update_library,
            $crate::commands::config::config_save_named,
            $crate::commands::config::config_save_member_category,
            $crate::commands::config::config_save_shelf,
            $crate::commands::config::config_save_policy,
            $crate::commands::config::config_delete_policy,
            $crate::commands::config::config_set_archived,
            $crate::commands::catalogue::catalogue_search,
            $crate::commands::catalogue::catalogue_get_record,
            $crate::commands::catalogue::catalogue_save_record,
            $crate::commands::personal_sync::personal_sync_link,
            $crate::commands::personal_sync::personal_sync_revoke,
            $crate::commands::personal_sync::personal_sync_push,
            $crate::commands::personal_sync::personal_sync_pull,
            $crate::commands::personal_sync::personal_sync_configure_replica,
            $crate::commands::personal_sync::personal_sync_pending,
            $crate::commands::personal_sync::personal_sync_apply,
            $crate::commands::personal_sync::personal_sync_status,
            $crate::commands::personal_sync::personal_sync_connect,
            $crate::commands::personal_sync::personal_sync_now,
            $crate::commands::personal_library::personal_wish_list,
            $crate::commands::personal_library::personal_wish_add,
            $crate::commands::personal_library::personal_wish_archive,
            $crate::commands::personal_library::personal_wish_acquire,
            $crate::commands::personal_library::personal_loan_reminders,
            $crate::commands::personal_library::personal_share_create,
            $crate::commands::personal_library::personal_share_list,
            $crate::commands::personal_library::personal_share_revoke,
            $crate::commands::catalogue::catalogue_save_personal_reading,
            $crate::commands::catalogue::catalogue_find_duplicates,
            $crate::commands::catalogue::catalogue_archive_record,
            $crate::commands::catalogue::catalogue_archive_records,
            $crate::commands::catalogue::catalogue_get_cover,
            $crate::commands::catalogue::catalogue_set_cover,
            $crate::commands::catalogue::catalogue_add_copies,
            $crate::commands::catalogue::catalogue_update_copy,
            $crate::commands::catalogue::catalogue_preview_bulk_copy_edit,
            $crate::commands::catalogue::catalogue_apply_bulk_copy_edit,
            $crate::commands::catalogue::catalogue_set_copy_status,
            $crate::commands::catalogue::catalogue_list_copies,
            $crate::commands::catalogue::catalogue_export_copies,
            $crate::commands::catalogue::catalogue_export_records,
            $crate::commands::catalogue::catalogue_save_export,
            $crate::commands::catalogue::accession_format_get,
            $crate::commands::catalogue::accession_format_set,
            $crate::commands::import::import_preview,
            $crate::commands::import::import_commit,
            $crate::commands::import::import_personal_template,
            $crate::commands::import::import_cancel,
            $crate::commands::members::members_list,
            $crate::commands::members::members_list_loans,
            $crate::commands::members::members_fine_account,
            $crate::commands::members::members_fine_history,
            $crate::commands::members::members_save,
            $crate::commands::members::members_archive,
            $crate::commands::members::members_preview_koha,
            $crate::commands::members::members_import_koha,
            $crate::commands::members::members_get_photo,
            $crate::commands::members::members_set_photo,
            $crate::commands::members::members_set_opac_credentials,
            $crate::commands::members::members_summary,
            $crate::commands::members::members_renew,
            $crate::commands::members::members_holds,
            $crate::commands::members::members_activity,
            $crate::commands::circulation::circulation_preview_import,
            $crate::commands::circulation::circulation_preview_history,
            $crate::commands::circulation::circulation_history_imports,
            $crate::commands::circulation::circulation_commit_history,
            $crate::commands::circulation::circulation_preview_renewal_import,
            $crate::commands::circulation::circulation_commit_renewal_import,
            $crate::commands::circulation::circulation_commit_import,
            $crate::commands::circulation::circulation_prepare_issue,
            $crate::commands::circulation::circulation_prepare_return,
            $crate::commands::circulation::circulation_issue,
            $crate::commands::circulation::circulation_return,
            $crate::commands::circulation::circulation_prepare_renewal,
            $crate::commands::circulation::circulation_renew,
            $crate::commands::circulation::circulation_list_overdue,
            $crate::commands::circulation::circulation_preview_overdue_notices,
            $crate::commands::circulation::circulation_courses,
            $crate::commands::circulation::circulation_bookings,
            $crate::commands::circulation::circulation_planning_change,
            $crate::commands::circulation::circulation_record_overdue_notice,
            $crate::commands::circulation::circulation_list_open_loans,
            $crate::commands::circulation::circulation_list_reservations,
            $crate::commands::circulation::circulation_place_reservation,
            $crate::commands::circulation::circulation_cancel_reservation,
            $crate::commands::circulation::circulation_list_fines,
            $crate::commands::circulation::circulation_settle_fine,
            $crate::commands::circulation::circulation_fine_history,
            $crate::commands::reports::reports_circulation_activity,
            $crate::commands::reports::reports_popular_titles,
            $crate::commands::reports::reports_stock_by_location,
            $crate::commands::reports::reports_fine_summary,
            $crate::commands::reports::reports_member_summary,
            $crate::commands::reports::reports_department_summary,
            $crate::commands::reports::reports_snapshot,
            $crate::commands::reports::reports_custom_list,
            $crate::commands::reports::reports_custom_change,
            $crate::commands::reports::reports_catalogue_growth,
            $crate::commands::reports::reports_overdues_list,
            $crate::commands::reports::reports_accession_list,
            $crate::commands::reports::reports_expenditure_summary,
            $crate::commands::reports::reports_loss_damage_list,
            $crate::commands::reports::reports_export_file,
            $crate::commands::reports::reports_save_export,
            $crate::commands::backup::backup_list,
            $crate::commands::backup::backup_create,
            $crate::commands::backup::backup_copy_to_folder,
            $crate::commands::backup::backup_set_daily,
            $crate::commands::backup::backup_set_daily_folder,
            $crate::commands::backup::backup_pick_folder,
            $crate::commands::backup::backup_verify,
            $crate::commands::backup::backup_request_restore,
            $crate::commands::backup::backup_cancel_restore,
            $crate::commands::audit::audit_search,
            $crate::commands::staff::staff_list,
            $crate::commands::staff::staff_create,
            $crate::commands::staff::staff_update,
            $crate::commands::staff::staff_reset_password,
            $crate::commands::staff::staff_unlock,
            $crate::commands::staff::staff_change_password,
            $crate::commands::staff::staff_generate_recovery_code,
            $crate::commands::staff::staff_recover,
            $crate::commands::staff::staff_recover_with_code,
            $crate::commands::inventory::stock_check_list,
            $crate::commands::inventory::stock_check_review,
            $crate::commands::inventory::stock_check_start,
            $crate::commands::inventory::stock_check_scan,
            $crate::commands::inventory::stock_check_close,
            $crate::commands::inventory::stock_transfer_list,
            $crate::commands::inventory::stock_transfer_send,
            $crate::commands::inventory::stock_transfer_finish,
            $crate::commands::acquisitions::acquisitions_list_vendors,
            $crate::commands::acquisitions::acquisitions_save_vendor,
            $crate::commands::acquisitions::acquisitions_archive_vendor,
            $crate::commands::acquisitions::acquisitions_list_budgets,
            $crate::commands::acquisitions::acquisitions_save_budget,
            $crate::commands::acquisitions::acquisitions_archive_budget,
            $crate::commands::acquisitions::acquisitions_list_requests,
            $crate::commands::acquisitions::acquisitions_requester_suggestions,
            $crate::commands::acquisitions::acquisitions_create_request,
            $crate::commands::acquisitions::acquisitions_approve_request,
            $crate::commands::acquisitions::acquisitions_reject_request,
            $crate::commands::acquisitions::acquisitions_list_orders,
            $crate::commands::acquisitions::acquisitions_get_order,
            $crate::commands::acquisitions::acquisitions_create_order,
            $crate::commands::acquisitions::acquisitions_update_order_status,
            $crate::commands::acquisitions::acquisitions_receive_items,
            $crate::commands::serials::serials_list_subscriptions,
            $crate::commands::serials::serials_get_subscription,
            $crate::commands::serials::serials_save_subscription,
            $crate::commands::serials::serials_cancel_subscription,
            $crate::commands::serials::serials_list_issues,
            $crate::commands::serials::serials_list_missing_issues,
            $crate::commands::serials::serials_add_issue,
            $crate::commands::serials::serials_check_in_issue,
            $crate::commands::serials::serials_update_issue_status,
            $crate::commands::serials::serials_renew_subscription,
            $crate::commands::serials::serials_list_renewals,
            $crate::commands::serials::serials_get_expenditure,
            $crate::commands::serials::serials_list_expiring,
            $crate::commands::classification::classification_list_schemes,
            $crate::commands::classification::classification_save_scheme,
            $crate::commands::classification::classification_delete_scheme,
            $crate::commands::classification::classification_list_entries,
            $crate::commands::classification::classification_save_entry,
            $crate::commands::classification::classification_delete_entry,
            $crate::commands::classification::classification_list_authors,
            $crate::commands::classification::classification_save_author,
            $crate::commands::classification::classification_merge_authors,
            $crate::commands::classification::classification_list_publishers,
            $crate::commands::classification::classification_save_publisher,
            $crate::commands::classification::classification_merge_publishers,
            $crate::commands::classification::classification_list_subjects,
            $crate::commands::classification::classification_save_subject,
            $crate::commands::classification::classification_merge_subjects,
            $crate::commands::classification::browse_categories_list,
            $crate::commands::classification::browse_categories_save,
            $crate::commands::classification::browse_categories_set_archived,
            $crate::commands::classification::classification_list_marc_mappings,
            $crate::commands::classification::classification_save_marc_mapping,
            $crate::commands::classification::classification_test_marc_mapping,
            $crate::commands::lan::lan_get_config,
            $crate::commands::lan::lan_update_config,
            $crate::commands::lan::lan_generate_pairing_code,
            $crate::commands::lan::lan_list_pairing_codes,
            $crate::commands::lan::lan_list_paired_clients,
            $crate::commands::lan::lan_revoke_client,
            $crate::commands::lan::lan_pair_client,
            $crate::commands::lan::lan_login,
            $crate::commands::lan::lan_opac_search,
            $crate::commands::lan::lan_opac_get_record,
        ]
    };
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Must be first: a second launch (Start menu, desktop shortcut) opens the running copy.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            desktop_tray::show(app);
        }))
        .plugin(tauri_plugin_opener::init())
        .on_window_event(desktop_tray::on_window_event)
        .setup(|app| {
            // OS application-data directory, e.g. %APPDATA%\app.pusthakam.desktop on Windows.
            let root = app.path().app_data_dir()?;
            let libraries = services::desktop_libraries::DesktopLibraries::load(&root)?;
            let paths = libraries.paths()?;
            let guard = logging::init(&paths.logs);
            tracing::info!(version = env!("CARGO_PKG_VERSION"), "Pusthakam starting");
            let (library_lock, exclusive) = services::backup::startup_lock(&paths)?;
            let mut conn = db::open_with_pre_upgrade(&paths.database, |source| {
                services::backup::create(source, &paths.backups)?;
                tracing::info!("Created a database snapshot before upgrade");
                Ok(())
            })?;
            if exclusive {
                services::backup::apply_pending_restore(&mut conn, &paths)?;
            }
            let switched = libraries.finish_switch()?;
            app.manage(libraries);
            app.manage(services::backup::hold_library_lock(library_lock, exclusive)?);
            app.manage(state::AppState {
                paths,
                db: std::sync::Arc::new(Mutex::new(conn)),
                lan: std::sync::Arc::new(Mutex::new(Default::default())),
                session: std::sync::Arc::new(Mutex::new(None)),
                pending_import: std::sync::Arc::new(Mutex::new(None)),
                _log_guard: std::sync::Arc::new(guard),
            });
            let tray = desktop_tray::install(app.handle());
            if let Err(error) = &tray {
                tracing::warn!(%error, "System tray unavailable; normal window close remains enabled");
            }
            // The window starts hidden. A sign-in launch stays in the tray; any other launch,
            // or a computer without a tray, shows it so it is never stranded.
            if switched || tray.is_err() || !launch_at_startup::started_in_background() {
                desktop_tray::show_maximized(app.handle());
            }
            let state = app.state::<state::AppState>();
            match services::lan_runtime::config(&state) {
                Ok(config) if config.listener_error.is_some() => tracing::warn!("LAN listener could not start; review LAN settings"),
                Err(error) => tracing::warn!(%error, "LAN startup configuration unavailable"),
                _ => {}
            }
            let handle = app.handle().clone();
            if let Err(error) = std::thread::Builder::new().name("database-backup".into()).spawn(move || {
                loop {
                    let state = handle.state::<state::AppState>();
                    if let Err(error) = state.with_conn(|conn| services::backup::run_daily(conn, &state.paths)) {
                        tracing::warn!(%error, "Scheduled database backup failed");
                    }
                    std::thread::sleep(std::time::Duration::from_secs(60));
                }
            }) {
                tracing::warn!(%error, "Could not start the database backup scheduler");
            }
            Ok(())
        })
        .invoke_handler(app_handlers!())
        .run(tauri::generate_context!())
        .expect("error while running Pusthakam");
}
