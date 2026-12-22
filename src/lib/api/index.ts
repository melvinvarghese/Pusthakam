/**
 * The ONLY module that talks to the Rust backend. One typed function per Tauri command.
 * The frontend never accesses SQLite directly.
 */
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { previewMode } from "@/lib/preview";
import { staffHttpCommand, staffHttpConfig } from "./staffHttp";
import type { HoldNotification, BrowseCategory, BrowseCategoryInput, MemberActivityItem, MemberHold, MemberProfileSummary, HistoryBatchSummary, HistorySummary, HistoryPreview, RenewalImportPreview, LoanImportPreview, MemberFineAccount, LibraryCalendar, Holiday,
  CatalogueExportFormat, CatalogueExportFile, AccessionFormat, AppErrorPayload, AppInfo, ArchiveKind, CirculationDay, ConfigOverview, CopyBatchInput, CopyPage, CopyQuery,
  CopyRecord, CopyStatus, CopyUpdateInput, DashboardOverview, DuplicateHit, DuplicateProbe, FineAmount, FineHistoryPage, FinePage, FineSettlement, ImportOptions, ImportPreview,
  ImportPreviewRequest, ImportReport, IssuePreview, KohaPatronPreview, LibraryInput, MemberCategoryInput, MemberInput, MemberLoanPage, MemberPage, OpenLoanPage, OverduePage, RenewalPreview, ReservationPage, ReturnCondition, ReturnPreview,
  NamedInput, NamedKind, PersonalLoanTerms, PersonalReading, PolicyInput, PopularTitle, RecordDetail, RecordInput, SearchQuery, SearchResult, Session, SetupInput,
  SetupStatus, ShelfInput, StockRow, FineSummary, CatalogueGrowthDay, MemberSummary, BackupFile, BackupList, StartupSetting, AuditPage, AuditQuery,
  OverdueRow, AccessionRow, ExpenditureRow, LossDamageRow, ReportExportFile,
  NewStaff, StaffChanges, StaffDirectory,
  ScanOutcome, StockCheck, StockCheckPage, StockCheckReview, StockCheckView, StockTransfer,
  Vendor, VendorInput, AcquisitionBudget, BudgetInput, AcquisitionRequest, CreateRequestInput,
  PurchaseOrderSummary, PurchaseOrderDetail, CreateOrderInput, ReceiveItemInput, ReceiveResult,
  SerialSubscription, SaveSubscriptionInput, SerialIssue, AddIssueInput, CheckInIssueInput, CheckInResult,
  SubscriptionFilter, IssueFilter, SerialRenewal, RenewSubscriptionInput, SerialsExpenditureSummary, ExpiringSubscription,
  ClassificationScheme, ClassificationSchemeInput, ClassificationEntry, ClassificationEntryInput,
  AuthorAuthority, AuthorAuthorityInput, PublisherAuthority, PublisherAuthorityInput,
  SubjectAuthority, SubjectAuthorityInput, MarcMapping, MarcMappingInput, MarcTestInput, MarcTestResult,
  LanConfig, UpdateLanConfigInput, LanPairingCode, PairedClient, PairRequest, PairResponse,
  LanLoginRequest, LanLoginResponse, LoanReminder, PublicOpacItem, PublicOpacSearchResult, WishBook,
} from "./types";

export class ApiError extends Error {
  readonly code: string;
  constructor(payload: AppErrorPayload) {
    super(payload.message);
    this.name = "ApiError";
    this.code = payload.code;
  }
}

export function isDesktop(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

function isPayload(e: unknown): e is AppErrorPayload {
  return (
    typeof e === "object" && e !== null &&
    typeof (e as AppErrorPayload).code === "string" &&
    typeof (e as AppErrorPayload).message === "string"
  );
}

export function toApiError(e: unknown): ApiError {
  if (e instanceof ApiError) return e;
  if (isPayload(e)) return new ApiError(e);
  if (typeof e === "string") return new ApiError({ code: "UNKNOWN", message: e });
  return new ApiError({ code: "UNKNOWN", message: "An unexpected error occurred." });
}

async function call<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  // Development only: synthetic data for reviewing screens in a plain browser. The `import.meta.env.DEV`
  // test is replaced by `false` in production builds, so this whole block (and the sample data) is removed.
  if (import.meta.env.DEV) {
    const preview = previewMode();
    if (preview) {
      const { previewCall } = await import("@/features/dev/preview");
      return (await previewCall(command, preview, args)) as T;
    }
  }
  if (!isDesktop()) {
    const web = staffHttpConfig();
    if (web) {
      try { return await staffHttpCommand<T>(web, command, args); }
      catch (error) { throw toApiError(error); }
    }
    throw new ApiError({
      code: "NOT_DESKTOP",
      message: "This feature needs the Pusthakam desktop app. It is not available in a plain browser.",
    });
  }
  try {
    return await invoke<T>(command, args);
  } catch (e) {
    throw toApiError(e);
  }
}

export const appApi = {
  setting: (key: string) => call<string | null>("get_setting", { key }),
  setSetting: (key: string, value: string) => call<void>("set_setting", { key, value }),
  info: () => call<AppInfo>("app_info"),
  startup: () => call<StartupSetting>("launch_at_startup_get"),
  setStartup: (enabled: boolean) => call<StartupSetting>("launch_at_startup_set", { enabled }),
  overview: () => call<DashboardOverview>("dashboard_overview"),
  holdNotifications: () => call<HoldNotification[]>("dashboard_hold_notifications"),
  readHoldNotification: (reservationId: number) => call<void>("dashboard_read_hold_notification", { reservationId }),
};

export const reportsApi = {
  saveExport: (fileName: string, dataBase64: string) => call<{ native: boolean; path: string | null }>("reports_save_export", { fileName, dataBase64 }),
  circulationActivity: (from: string, to: string) => call<CirculationDay[]>("reports_circulation_activity", { from, to }),
  popularTitles: (from: string, to: string) => call<PopularTitle[]>("reports_popular_titles", { from, to }),
  stockByLocation: () => call<StockRow[]>("reports_stock_by_location"),
  fineSummary: () => call<FineSummary[]>("reports_fine_summary"),
  memberSummary: () => call<MemberSummary[]>("reports_member_summary"),
  departmentSummary: () => call<import("./types").DepartmentSummary[]>("reports_department_summary"),
  snapshot: (kind: import("./types").CustomReport["source"]) => call<string[][]>("reports_snapshot", { kind }),
  customList: () => call<import("./types").CustomReport[]>("reports_custom_list"),
  customChange: (change: import("./types").CustomReportChange) => call<import("./types").CustomReport[]>("reports_custom_change", { change }),
  catalogueGrowth: (from: string, to: string) => call<CatalogueGrowthDay[]>("reports_catalogue_growth", { from, to }),
  overdueLoansList: (from: string, to: string) => call<OverdueRow[]>("reports_overdues_list", { from, to }),
  accessionList: (from: string, to: string) => call<AccessionRow[]>("reports_accession_list", { from, to }),
  expenditureSummary: (from: string, to: string) => call<ExpenditureRow[]>("reports_expenditure_summary", { from, to }),
  lossDamageList: (from: string, to: string) => call<LossDamageRow[]>("reports_loss_damage_list", { from, to }),
  exportReport: (format: "xlsx" | "pdf", fileName: string, title: string, subtitle: string, headers: string[], rows: string[][], alignments?: string[], simpleDesign?: boolean) =>
    call<ReportExportFile>("reports_export_file", { format, fileName, title, subtitle, headers, rows, alignments: alignments ?? [], simpleDesign }),
};

export const backupApi = {
  list: () => call<BackupList>("backup_list"),
  create: () => call<BackupFile>("backup_create"),
  copyToFolder: (name: string, folder: string) => call<BackupFile>("backup_copy_to_folder", { name, folder }),
  setDaily: (enabled: boolean) => call<void>("backup_set_daily", { enabled }),
  setDailyFolder: (folder: string) => call<string | null>("backup_set_daily_folder", { folder }),
  /** Windows folder dialog on the computer running Pusthakam. `null` means the user cancelled. */
  pickFolder: () => call<string | null>("backup_pick_folder"),
  verify: (name: string) => call<number>("backup_verify", { name }),
  requestRestore: (name: string) => call<void>("backup_request_restore", { name }),
  cancelRestore: () => call<void>("backup_cancel_restore"),
};

export const auditApi = {
  search: (query: AuditQuery) => call<AuditPage>("audit_search", { query }),
};

export const staffApi = {
  list: () => call<StaffDirectory>("staff_list"),
  create: (input: NewStaff) => call<number>("staff_create", { input }),
  update: (id: number, input: StaffChanges) => call<void>("staff_update", { id, input }),
  resetPassword: (id: number, password: string) => call<void>("staff_reset_password", { id, password }),
  unlock: (id: number) => call<void>("staff_unlock", { id }),
  changePassword: (currentPassword: string, newPassword: string) => call<void>("staff_change_password", { currentPassword, newPassword }),
  generateRecoveryCode: (currentPassword: string) => call<string>("staff_generate_recovery_code", { currentPassword }),
  recover: (username: string, code: string, newPassword: string) => call<void>("staff_recover", { username, code, newPassword }),
  recoverWithCode: (code: string, newPassword: string) => call<string>("staff_recover_with_code", { code, newPassword }),
};

export const inventoryApi = {
  list: (page: number) => call<StockCheckPage<StockCheck>>("stock_check_list", { page }),
  review: (id: number, view: StockCheckView, page: number) => call<StockCheckReview>("stock_check_review", { id, view, page }),
  start: (locationId: number, shelfId: number | null) => call<number>("stock_check_start", { locationId, shelfId }),
  scan: (id: number, barcode: string) => call<ScanOutcome>("stock_check_scan", { id, barcode }),
  close: (id: number) => call<void>("stock_check_close", { id }),
  transfers: (page: number) => call<StockCheckPage<StockTransfer>>("stock_transfer_list", { page }),
  sendTransfer: (barcode: string, locationId: number, shelfId: number | null) => call<number>("stock_transfer_send", { barcode, locationId, shelfId }),
  finishTransfer: (id: number, receive: boolean) => call<void>("stock_transfer_finish", { id, receive }),
};

export const authApi = {
  setupStatus: () => call<SetupStatus>("setup_status"),
  completeSetup: (input: SetupInput) => call<Session>("complete_setup", { input }),
  login: (username: string, password: string) => call<Session>("login", { username, password }),
  logout: () => call<void>("logout"),
  currentSession: () => call<Session | null>("current_session"),
};

export const desktopLibrariesApi = {
  list: () => call<{ id: string; name: string; current: boolean }[]>("desktop_library_list"),
  open: (libraryId: string | null) => call<void>("desktop_library_open", { libraryId }),
};

export const catalogueApi = {
  saveExport: (fileName: string, dataBase64: string) => call<{ native: boolean; path: string | null }>("catalogue_save_export", { fileName, dataBase64 }),
  exportRecords: (ids: number[], format: CatalogueExportFormat) => call<CatalogueExportFile>("catalogue_export_records", { ids, format }),
  getCover: (id: number) => call<string | null>("catalogue_get_cover", { id }),
  setCover: (id: number, pngBase64: string | null) => call<void>("catalogue_set_cover", { id, pngBase64 }),
  search: (query: SearchQuery) => call<SearchResult>("catalogue_search", { query }),
  getRecord: (id: number) => call<RecordDetail>("catalogue_get_record", { id }),
  savePersonalReading: (id: number, reading: PersonalReading) => call<void>("catalogue_save_personal_reading", { id, reading }),
  saveRecord: (input: RecordInput, personalCopy?: { shelfId: number | null; priceMinor: number | null }) =>
    call<number>("catalogue_save_record", personalCopy ? { input, personalCopy } : { input }),
  findDuplicates: (probe: DuplicateProbe) => call<DuplicateHit[]>("catalogue_find_duplicates", { probe }),
  archiveRecord: (id: number, archived: boolean) => call<void>("catalogue_archive_record", { id, archived }),
  archiveRecords: (ids: number[]) => call<void>("catalogue_archive_records", { ids }),
  addCopies: (recordId: number, input: CopyBatchInput) => call<CopyRecord[]>("catalogue_add_copies", { recordId, input }),
  updateCopy: (id: number, input: CopyUpdateInput) => call<void>("catalogue_update_copy", { id, input }),
  previewBulkCopyEdit: (input: import("./types").BulkCopyEdit) => call<import("./types").CopyPlacementChange[]>("catalogue_preview_bulk_copy_edit", { input }),
  applyBulkCopyEdit: (input: import("./types").BulkCopyEdit, reviewed: import("./types").CopyPlacementChange[]) => call<number>("catalogue_apply_bulk_copy_edit", { input, reviewed }),
  setCopyStatus: (id: number, status: CopyStatus, note: string | null) =>
    call<void>("catalogue_set_copy_status", { id, status, note }),
  listCopies: (query: CopyQuery) => call<CopyPage>("catalogue_list_copies", { query }),
  exportCopies: (query: CopyQuery) => call<string>("catalogue_export_copies", { query }),
  accessionFormat: () => call<AccessionFormat>("accession_format_get"),
  setAccessionFormat: (format: AccessionFormat) => call<void>("accession_format_set", { format }),
};

export const importApi = {
  personalTemplate: () => call<CatalogueExportFile>("import_personal_template"),
  preview: (request: ImportPreviewRequest) => call<ImportPreview>("import_preview", { request }),
  commit: (token: string, options: ImportOptions) => call<ImportReport>("import_commit", { token, options }),
  cancel: () => call<void>("import_cancel"),
};

export const membersApi = {
  fineAccount: (memberId: number, page: number) => call<MemberFineAccount>("members_fine_account", { memberId, page }),
  fineHistory: (memberId: number, fineId: number, page: number) => call<FineHistoryPage>("members_fine_history", { memberId, fineId, page }),
  list: (search: string, page: number, archived: boolean) => call<MemberPage>("members_list", { search, page, archived }),
  save: (input: MemberInput) => call<number>("members_save", { input }),
  archive: (id: number, archived: boolean) => call<void>("members_archive", { id, archived }),
  listLoans: (memberId: number, page: number) => call<MemberLoanPage>("members_list_loans", { memberId, page }),
  previewKoha: (dataBase64: string) => call<KohaPatronPreview>("members_preview_koha", { dataBase64 }),
  importKoha: (dataBase64: string, mappings: Record<string, number>, expectedReady: number) =>
    call<number>("members_import_koha", { dataBase64, mappings, expectedReady }),
  getPhoto: (id: number) => call<string | null>("members_get_photo", { id }),
  setPhoto: (id: number, pngBase64: string | null) => call<void>("members_set_photo", { id, pngBase64 }),
  setOpacCredentials: (id: number, username: string | null, password: string | null, clearPassword: boolean) => call<void>("members_set_opac_credentials", { id, username, password, clearPassword }),
  summary: (id: number) => call<MemberProfileSummary>("members_summary", { id }),
  renew: (id: number, expiresOn: string) => call<string>("members_renew", { id, expiresOn }),
  holds: (id: number) => call<MemberHold[]>("members_holds", { id }),
  activity: (id: number) => call<MemberActivityItem[]>("members_activity", { id }),
};

export const circulationApi = {
  historyImports: () => call<HistoryBatchSummary[]>("circulation_history_imports"),
  previewHistory: (dataBase64: string) => call<HistoryPreview>("circulation_preview_history", { dataBase64 }),
  commitHistory: (dataBase64: string, expectedFingerprint: string) => call<HistorySummary>("circulation_commit_history", { dataBase64, expectedFingerprint }),
  previewRenewalImport: (dataBase64: string, sourceSystem: string) => call<RenewalImportPreview>("circulation_preview_renewal_import", { dataBase64, sourceSystem }),
  commitRenewalImport: (dataBase64: string, sourceSystem: string, expectedFingerprint: string) => call<number>("circulation_commit_renewal_import", { dataBase64, sourceSystem, expectedFingerprint }),
  commitImport: (dataBase64: string, sourceSystem: string, expectedFingerprint: string, useCurrentTerms: boolean) =>
    call<number>("circulation_commit_import", { dataBase64, sourceSystem, expectedFingerprint, useCurrentTerms }),
  previewImport: (dataBase64: string) => call<LoanImportPreview>("circulation_preview_import", { dataBase64 }),
  prepareIssue: (memberNumber: string, barcode: string, personal?: PersonalLoanTerms) =>
    call<IssuePreview>("circulation_prepare_issue", { memberNumber, barcode, ...(personal && { personal }) }),
  prepareReturn: (barcode: string) => call<ReturnPreview>("circulation_prepare_return", { barcode }),
  issue: (memberNumber: string, barcode: string, { memberId, itemId, dueOn }: IssuePreview, personal?: PersonalLoanTerms) =>
    call<void>("circulation_issue", { memberNumber, barcode, memberId, itemId, dueOn, ...(personal && { personal }) }),
  returnCopy: (loanId: number, condition: ReturnCondition = "available") =>
    call<FineAmount | null>("circulation_return", condition === "available" ? { loanId } : { loanId, condition }),
  prepareRenewal: (barcode: string) => call<RenewalPreview>("circulation_prepare_renewal", { barcode }),
  listOpenLoans: (search: string, page: number) => call<OpenLoanPage>("circulation_list_open_loans", { search, page }),
  listOverdue: (page: number) => call<OverduePage>("circulation_list_overdue", { page }),
  courses: () => call<import("./types").CourseReserve[]>("circulation_courses"),
  bookings: () => call<import("./types").CopyBooking[]>("circulation_bookings"),
  changePlanning: (input: import("./types").CirculationPlanningChange) => call<void>("circulation_planning_change", { input }),
  previewOverdueNotices: (memberIds: number[]) => call<import("./types").OverdueLoan[][]>("circulation_preview_overdue_notices", { memberIds }),
  recordOverdueNotice: (memberId: number, loanIds: number[], lastNoticeId: number | null) => call<void>("circulation_record_overdue_notice", { memberId, loanIds, lastNoticeId }),
  listReservations: (page: number, reservationId?: number) => call<ReservationPage>("circulation_list_reservations", { page, ...(reservationId ? { reservationId } : {}) }),
  placeReservation: (memberNumber: string, barcode: string) =>
    call<void>("circulation_place_reservation", { memberNumber, barcode }),
  cancelReservation: (id: number) => call<void>("circulation_cancel_reservation", { id }),
  listFines: (page: number, includeSettled: boolean) => call<FinePage>("circulation_list_fines", { page, includeSettled }),
  settleFine: (fineId: number, amountMinor: number, expectedBalance: number, entry: FineSettlement) =>
    call<void>("circulation_settle_fine", { fineId, amountMinor, expectedBalance, entry }),
  fineHistory: (fineId: number, page: number) => call<FineHistoryPage>("circulation_fine_history", { fineId, page }),
  renew: ({ loanId, previousDueOn, dueOn }: RenewalPreview) =>
    call<void>("circulation_renew", { confirmation: { loanId, previousDueOn, dueOn } }),
};

interface PersonalSyncResult {
  updatedThrough: number;
  pendingBooks: number;
  moreChanges: boolean;
}

export const personalLibraryApi = {
  wishList: () => call<WishBook[]>("personal_wish_list"),
  wishAdd: (input: Omit<WishBook, "id">) => call<number>("personal_wish_add", { input }),
  wishArchive: (id: number) => call<void>("personal_wish_archive", { id }),
  wishAcquire: (id: number) => call<number>("personal_wish_acquire", { id }),
  loanReminders: () => call<LoanReminder[]>("personal_loan_reminders"),
  shareCreate: (label: string, ids: number[]) => call<{ url: string }>("personal_share_create", { label, ids }),
  shareList: () => call<{ id: number; label: string; books: number }[]>("personal_share_list"),
  shareRevoke: (id: number) => call<void>("personal_share_revoke", { id }),
};

export const personalSyncApi = {
  status: () => call<{ mode: "unlinked" | "host" | "replica"; hostOrigin: string | null; pendingBooks: number }>("personal_sync_status"),
  connect: (input: { host: string; deviceName: string; username: string; password: string }) =>
    call<PersonalSyncResult>("personal_sync_connect", input),
  syncNow: (input: { username: string; password: string }) =>
    call<PersonalSyncResult>("personal_sync_now", input),
};

export const configApi = {
  calendar: () => call<LibraryCalendar>("config_calendar"),
  saveClosedWeekdays: (days: number[]) => call<void>("config_save_closed_weekdays", { days }),
  saveHoliday: (input: Omit<Holiday, "id"> & { id: number | null }) => call<number>("config_save_holiday", { input }),
  removeHoliday: (id: number) => call<void>("config_remove_holiday", { id }),
  overview: () => call<ConfigOverview>("config_overview"),
  updateLibrary: (input: LibraryInput) => call<void>("config_update_library", { input }),
  saveNamed: (kind: NamedKind, input: NamedInput) => call<number>("config_save_named", { kind, input }),
  saveMemberCategory: (input: MemberCategoryInput) => call<number>("config_save_member_category", { input }),
  saveShelf: (input: ShelfInput) => call<number>("config_save_shelf", { input }),
  savePolicy: (input: PolicyInput) => call<number>("config_save_policy", { input }),
  deletePolicy: (id: number) => call<void>("config_delete_policy", { id }),
  setArchived: (kind: ArchiveKind, id: number, archived: boolean) =>
    call<void>("config_set_archived", { kind, id, archived }),
};

export const acquisitionsApi = {
  listVendors: (includeArchived = false) => call<Vendor[]>("acquisitions_list_vendors", { includeArchived }),
  saveVendor: (input: VendorInput) => call<number>("acquisitions_save_vendor", { input }),
  archiveVendor: (id: number, archive: boolean) => call<void>("acquisitions_archive_vendor", { id, archive }),
  listBudgets: (includeArchived = false) => call<AcquisitionBudget[]>("acquisitions_list_budgets", { includeArchived }),
  saveBudget: (input: BudgetInput) => call<number>("acquisitions_save_budget", { input }),
  archiveBudget: (id: number, archive: boolean) => call<void>("acquisitions_archive_budget", { id, archive }),
  listRequests: (status?: string | null) => call<AcquisitionRequest[]>("acquisitions_list_requests", { status: status ?? null }),
  requesterSuggestions: (prefix: string) =>
    call<{ name: string; memberNumber: string | null }[]>("acquisitions_requester_suggestions", { prefix }),
  createRequest: (input: CreateRequestInput) => call<number>("acquisitions_create_request", { input }),
  approveRequest: (id: number, budgetId?: number | null) => call<void>("acquisitions_approve_request", { id, budgetId: budgetId ?? null }),
  rejectRequest: (id: number, reason?: string | null) => call<void>("acquisitions_reject_request", { id, reason: reason ?? null }),
  listOrders: (status?: string | null) => call<PurchaseOrderSummary[]>("acquisitions_list_orders", { status: status ?? null }),
  getOrder: (id: number) => call<PurchaseOrderDetail>("acquisitions_get_order", { id }),
  createOrder: (input: CreateOrderInput) => call<number>("acquisitions_create_order", { input }),
  updateOrderStatus: (id: number, status: string, invoiceRef?: string | null) =>
    call<void>("acquisitions_update_order_status", { id, status, invoiceRef: invoiceRef ?? null }),
  receiveItems: (input: ReceiveItemInput) => call<ReceiveResult>("acquisitions_receive_items", { input }),
};

export const serialsApi = {
  listSubscriptions: (filter?: SubscriptionFilter) =>
    call<SerialSubscription[]>("serials_list_subscriptions", { filter: filter ?? {} }),
  getSubscription: (id: number) =>
    call<SerialSubscription>("serials_get_subscription", { id }),
  saveSubscription: (input: SaveSubscriptionInput) =>
    call<number>("serials_save_subscription", { input }),
  cancelSubscription: (id: number) =>
    call<void>("serials_cancel_subscription", { id }),
  listIssues: (filter?: IssueFilter) =>
    call<SerialIssue[]>("serials_list_issues", { filter: filter ?? {} }),
  listMissingIssues: () =>
    call<SerialIssue[]>("serials_list_missing_issues", {}),
  addIssue: (input: AddIssueInput) =>
    call<number>("serials_add_issue", { input }),
  checkInIssue: (input: CheckInIssueInput) =>
    call<CheckInResult>("serials_check_in_issue", { input }),
  updateIssueStatus: (issueId: number, status: string) =>
    call<void>("serials_update_issue_status", { issueId, status }),
  renewSubscription: (input: RenewSubscriptionInput) =>
    call<number>("serials_renew_subscription", { input }),
  listRenewals: (subscriptionId: number) =>
    call<SerialRenewal[]>("serials_list_renewals", { subscriptionId }),
  getExpenditure: (params?: { fromDate?: string | null; toDate?: string | null }) =>
    call<SerialsExpenditureSummary>("serials_get_expenditure", { fromDate: params?.fromDate ?? null, toDate: params?.toDate ?? null }),
  listExpiring: (daysAhead = 30) =>
    call<ExpiringSubscription[]>("serials_list_expiring", { daysAhead }),
};

export const classificationApi = {
  listSchemes: () =>
    call<ClassificationScheme[]>("classification_list_schemes", {}),
  saveScheme: (input: ClassificationSchemeInput) =>
    call<number>("classification_save_scheme", { input }),
  deleteScheme: (id: number) =>
    call<void>("classification_delete_scheme", { id }),
  listEntries: (params: { schemeId: number; parentCode?: string | null; searchQuery?: string | null }) =>
    call<ClassificationEntry[]>("classification_list_entries", {
      schemeId: params.schemeId,
      parentCode: params.parentCode ?? null,
      searchQuery: params.searchQuery ?? null,
    }),
  saveEntry: (input: ClassificationEntryInput) =>
    call<number>("classification_save_entry", { input }),
  deleteEntry: (id: number) =>
    call<void>("classification_delete_entry", { id }),
  listAuthors: (params?: { searchQuery?: string | null; kindFilter?: string | null }) =>
    call<AuthorAuthority[]>("classification_list_authors", {
      searchQuery: params?.searchQuery ?? null,
      kindFilter: params?.kindFilter ?? null,
    }),
  saveAuthor: (input: AuthorAuthorityInput) =>
    call<number>("classification_save_author", { input }),
  mergeAuthors: (fromId: number, toId: number) =>
    call<void>("classification_merge_authors", { fromId, toId }),
  listPublishers: (params?: { searchQuery?: string | null }) =>
    call<PublisherAuthority[]>("classification_list_publishers", {
      searchQuery: params?.searchQuery ?? null,
    }),
  savePublisher: (input: PublisherAuthorityInput) =>
    call<number>("classification_save_publisher", { input }),
  mergePublishers: (fromId: number, toId: number) =>
    call<void>("classification_merge_publishers", { fromId, toId }),
  listSubjects: (params?: { searchQuery?: string | null; schemeFilter?: string | null }) =>
    call<SubjectAuthority[]>("classification_list_subjects", {
      searchQuery: params?.searchQuery ?? null,
      schemeFilter: params?.schemeFilter ?? null,
    }),
  saveSubject: (input: SubjectAuthorityInput) =>
    call<number>("classification_save_subject", { input }),
  mergeSubjects: (fromId: number, toId: number) =>
    call<void>("classification_merge_subjects", { fromId, toId }),
  listBrowseCategories: (includeArchived = false) =>
    call<BrowseCategory[]>("browse_categories_list", { includeArchived }),
  saveBrowseCategory: (input: BrowseCategoryInput) =>
    call<number>("browse_categories_save", { input }),
  setBrowseCategoryArchived: (id: number, archived: boolean) =>
    call<void>("browse_categories_set_archived", { id, archived }),
  listMarcMappings: () =>
    call<MarcMapping[]>("classification_list_marc_mappings", {}),
  saveMarcMapping: (input: MarcMappingInput) =>
    call<number>("classification_save_marc_mapping", { input }),
  testMarcMapping: (input: MarcTestInput) =>
    call<MarcTestResult>("classification_test_marc_mapping", { input }),
};

export const lanApi = {
  getConfig: () =>
    call<LanConfig>("lan_get_config", {}),
  updateConfig: (input: UpdateLanConfigInput) =>
    call<LanConfig>("lan_update_config", { input }),
  generatePairingCode: () =>
    call<LanPairingCode>("lan_generate_pairing_code", {}),
  listPairingCodes: () =>
    call<LanPairingCode[]>("lan_list_pairing_codes", {}),
  listPairedClients: () =>
    call<PairedClient[]>("lan_list_paired_clients", {}),
  revokeClient: (clientId: string) =>
    call<void>("lan_revoke_client", { clientId }),
  pairClient: (request: PairRequest) =>
    call<PairResponse>("lan_pair_client", { request }),
  login: (request: LanLoginRequest) =>
    call<LanLoginResponse>("lan_login", { request }),
  opacSearch: (query: string, page = 1, pageSize = 20) =>
    call<PublicOpacSearchResult>("lan_opac_search", { query, page, pageSize }),
  opacGetRecord: (id: number) =>
    call<PublicOpacItem | null>("lan_opac_get_record", { id }),
};

/**
 * Opens an approved web link in the system browser. In the desktop app the permitted addresses are
 * restricted by src-tauri/capabilities/default.json; outside it (plain browser, tests) a new tab is used.
 * No library data is ever sent: only the address itself is opened.
 */
export async function openExternal(url: string): Promise<void> {
  if (!/^https:\/\//.test(url)) {
    throw new ApiError({ code: "VALIDATION", message: "Only secure web addresses can be opened." });
  }
  if (!isDesktop()) {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  try {
    await openUrl(url);
  } catch (e) {
    throw toApiError(e);
  }
}
