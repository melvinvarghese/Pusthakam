//! Application-level commands. Thin: check permission, call a service, return a DTO.

use crate::db::migrations::latest_version;
use crate::error::AppResult;
use crate::services::{backup, dashboard, settings};
use crate::state::AppState;
use serde::Serialize;
use tauri::State;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfo {
    pub version: String,
    pub schema_version: i64,
    pub data_dir: String,
    pub database_path: String,
}

crate::shared_command! {
/// Safe to call before sign-in: contains no library data.

pub fn app_info(state: State<'_, AppState>) -> AppResult<AppInfo> {
    let conn = state.conn()?;
    let schema_version: i64 = conn.query_row(
        "SELECT COALESCE(MAX(version),0) FROM schema_migrations",
        [],
        |r| r.get(0),
    )?;
    debug_assert!(schema_version <= latest_version());
    Ok(AppInfo {
        version: env!("CARGO_PKG_VERSION").to_string(),
        schema_version,
        data_dir: state.paths.data_dir.display().to_string(),
        database_path: state.paths.database.display().to_string(),
    })
}
}

crate::shared_command! {

pub fn dashboard_overview(state: State<'_, AppState>) -> AppResult<dashboard::Overview> {
    let session = state.current()?;
    dashboard::overview(&mut *state.conn()?, &session)
}
}

crate::shared_command! {
pub fn dashboard_hold_notifications(state: State<'_, AppState>) -> AppResult<Vec<dashboard::HoldNotification>> {
    state.require("admin.settings")?;
    state.with_conn(dashboard::hold_notifications)
}
}

crate::shared_command! {
pub fn dashboard_read_hold_notification(state: State<'_, AppState>, reservation_id: i64) -> AppResult<()> {
    let actor = state.require("admin.settings")?;
    dashboard::read_hold_notification(&mut *state.conn()?, &actor, reservation_id)
}
}

crate::shared_command! {

pub fn get_setting(state: State<'_, AppState>, key: String) -> AppResult<Option<String>> {
    state.current()?;
    if key.starts_with(crate::services::reports::CUSTOM_REPORT_PREFIX) {
        return Err(crate::error::AppError::Permission("Use Custom reports to access saved reports.".into()));
    }
    state.with_conn(|c| settings::get(c, &key))
}
}

crate::shared_command! {

pub fn set_setting(state: State<'_, AppState>, key: String, value: String) -> AppResult<()> {
    state.require("admin.settings")?;
    if key.starts_with(crate::services::reports::CUSTOM_REPORT_PREFIX) {
        return Err(crate::error::AppError::Permission("Use Custom reports to change saved reports.".into()));
    }
    if key == backup::DAILY_SETTING {
        state.require("admin.backup")?;
    }
    state.with_conn(|c| settings::set(c, &key, &value))
}
}

/// Desktop only: whether Pusthakam starts in the tray when the user signs in to Windows.
#[tauri::command]
pub fn launch_at_startup_get(
    state: State<'_, AppState>,
) -> AppResult<crate::launch_at_startup::StartupSetting> {
    state.current()?;
    crate::launch_at_startup::get()
}

#[tauri::command]
pub fn launch_at_startup_set(
    state: State<'_, AppState>,
    enabled: bool,
) -> AppResult<crate::launch_at_startup::StartupSetting> {
    state.require("admin.settings")?;
    crate::launch_at_startup::set(enabled)
}
