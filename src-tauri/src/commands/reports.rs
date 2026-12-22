use crate::error::AppResult;
use crate::services::report_export::{self, ReportExportFile};
use crate::services::reports::{
    self, AccessionRow, CatalogueGrowthDay, CirculationDay, ExpenditureRow, FineSummary,
    LossDamageRow, MemberSummary, OverdueRow, PopularTitle, StockRow,
};
use crate::state::AppState;
use base64::engine::general_purpose::STANDARD as BASE64;
use base64::Engine;
use tauri::State;

crate::shared_command! {

pub fn reports_circulation_activity(
    state: State<'_, AppState>,
    from: String,
    to: String,
) -> AppResult<Vec<CirculationDay>> {
    state.require("reports.read")?;
    state.with_conn(|conn| reports::circulation_activity(conn, &from, &to))
}
}

crate::shared_command! {

pub fn reports_popular_titles(
    state: State<'_, AppState>,
    from: String,
    to: String,
) -> AppResult<Vec<PopularTitle>> {
    state.require("reports.read")?;
    state.with_conn(|conn| reports::popular_titles(conn, &from, &to))
}
}

crate::shared_command! {

pub fn reports_stock_by_location(state: State<'_, AppState>) -> AppResult<Vec<StockRow>> {
    state.require("reports.read")?;
    reports::stock_by_location(&mut *state.conn()?)
}
}

crate::shared_command! {

pub fn reports_fine_summary(state: State<'_, AppState>) -> AppResult<Vec<FineSummary>> {
    state.require("reports.read")?;
    state.with_conn(reports::fine_summary)
}
}

crate::shared_command! {

pub fn reports_member_summary(state: State<'_, AppState>) -> AppResult<Vec<MemberSummary>> {
    state.require("reports.read")?;
    state.with_conn(reports::member_summary)
}
}

crate::shared_command! {
pub fn reports_department_summary(state: State<'_, AppState>) -> AppResult<Vec<reports::DepartmentSummary>> {
    state.require("reports.read")?;
    state.with_conn(reports::department_summary)
}
}

crate::shared_command! {
pub fn reports_snapshot(state: State<'_, AppState>, kind: reports::SnapshotKind) -> AppResult<Vec<Vec<String>>> {
    state.require("reports.read")?;
    state.with_conn(|conn| reports::snapshot(conn, kind))
}
}

crate::shared_command! {
pub fn reports_custom_list(state: State<'_, AppState>) -> AppResult<Vec<reports::CustomReport>> {
    let actor = state.require("reports.read")?;
    state.with_conn(|conn| reports::custom_reports(conn, actor.user_id))
}
}

crate::shared_command! {
pub fn reports_custom_change(
    state: State<'_, AppState>,
    change: reports::CustomReportChange,
) -> AppResult<Vec<reports::CustomReport>> {
    let actor = state.require("reports.read")?;
    reports::change_custom_report(&mut *state.conn()?, actor.user_id, change)
}
}

crate::shared_command! {

pub fn reports_catalogue_growth(
    state: State<'_, AppState>,
    from: String,
    to: String,
) -> AppResult<Vec<CatalogueGrowthDay>> {
    state.require("reports.read")?;
    state.with_conn(|conn| reports::catalogue_growth(conn, &from, &to))
}
}

crate::shared_command! {

pub fn reports_overdues_list(
    state: State<'_, AppState>,
    from: String,
    to: String,
) -> AppResult<Vec<OverdueRow>> {
    state.require("reports.read")?;
    state.with_conn(|conn| reports::overdues_list(conn, &from, &to))
}
}

crate::shared_command! {

pub fn reports_accession_list(
    state: State<'_, AppState>,
    from: String,
    to: String,
) -> AppResult<Vec<AccessionRow>> {
    state.require("reports.read")?;
    state.with_conn(|conn| reports::accession_list(conn, &from, &to))
}
}

crate::shared_command! {

pub fn reports_expenditure_summary(
    state: State<'_, AppState>,
    from: String,
    to: String,
) -> AppResult<Vec<ExpenditureRow>> {
    state.require("reports.read")?;
    state.with_conn(|conn| reports::expenditure_summary(conn, &from, &to))
}
}

crate::shared_command! {

pub fn reports_loss_damage_list(
    state: State<'_, AppState>,
    from: String,
    to: String,
) -> AppResult<Vec<LossDamageRow>> {
    state.require("reports.read")?;
    state.with_conn(|conn| reports::loss_damage_list(conn, &from, &to))
}
}

crate::shared_command! {
#[allow(clippy::too_many_arguments)]
pub fn reports_export_file(
    state: State<'_, AppState>,
    format: String,
    file_name: String,
    title: String,
    subtitle: String,
    headers: Vec<String>,
    rows: Vec<Vec<String>>,
    alignments: Vec<String>,
    simple_design: Option<bool>,
) -> AppResult<ReportExportFile> {
    state.require("reports.read")?;
    let simple = simple_design.unwrap_or(false);
    let subtitle = state.with_conn(|conn| report_export::export_subtitle(conn, &subtitle))?;
    match format.as_str() {
        "xlsx" => {
            let bytes = report_export::generate_xlsx(&title, &subtitle, &headers, &rows, &alignments, simple)?;
            Ok(ReportExportFile {
                file_name,
                mime_type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    .into(),
                data_base64: BASE64.encode(bytes),
            })
        }
        "pdf" => {
            let bytes = report_export::generate_pdf(
                &title,
                &subtitle,
                &headers,
                &rows,
                &alignments,
                simple,
            )?;
            Ok(ReportExportFile {
                file_name,
                mime_type: "application/pdf".into(),
                data_base64: BASE64.encode(bytes),
            })
        }
        _ => Err(crate::error::AppError::Validation(
            "Choose xlsx or pdf.".into(),
        )),
    }
}

}

#[tauri::command]
pub async fn reports_save_export<R: tauri::Runtime>(
    window: tauri::WebviewWindow<R>,
    state: State<'_, AppState>,
    file_name: String,
    data_base64: String,
) -> AppResult<crate::services::export_save::SaveResult> {
    state.require("reports.read")?;
    let payload = crate::services::export_save::prepare_report(&file_name, &data_base64)?;
    crate::services::export_save::save(window, state, payload, "reports.read").await
}
