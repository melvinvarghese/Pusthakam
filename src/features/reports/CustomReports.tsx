import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/PageHeader";
import { Pager } from "@/components/Pager";
import { Button } from "@/components/ui/Button";
import { CheckField, SelectField, TextField } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { reportsApi, toApiError } from "@/lib/api";
import type { CustomReport } from "@/lib/api/types";
import { localDate } from "@/lib/dates";
import { downloadBase64File, downloadCsvFile } from "@/lib/files";

type Source = { title: string; headers: string[]; numeric: number[] };
type Sources = Record<CustomReport["source"], Source>;

function newReport(source: CustomReport["source"], sources: Sources): CustomReport {
  return {
    name: "", source, columns: sources[source].headers.map((_, index) => index),
    filterColumn: null, filterText: "", sortColumn: null, descending: false,
  };
}

function buildPreview(report: CustomReport, source: Source, rows: string[][]) {
  const { columns, filterColumn, sortColumn } = report;
  const filter = report.filterText.trim().toLowerCase();
  const filters = (report.filters ?? []).map(item => ({ ...item, text: item.text.trim().toLowerCase() }));
  const matches = rows.filter(row =>
    (filterColumn === null || !filter || (row[filterColumn] ?? "").toLowerCase().includes(filter))
    && filters.every(item => (row[item.column] ?? "").toLowerCase().includes(item.text)));
  const title = report.name.trim() || source.title;
  const subtitle = `${source.title} · ${matches.length} rows · ${localDate()}`;
  if (report.groupColumn != null) {
    const counts = new Map<string, number>();
    for (const row of matches) {
      const key = row[report.groupColumn] ?? "";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return {
      title, subtitle,
      headers: [source.headers[report.groupColumn] ?? "", "Total rows"],
      alignments: ["left", "right"],
      rows: Array.from(counts).sort(([a], [b]) => a.localeCompare(b))
        .map(([value, count]) => [value, String(count)]),
    };
  }
  if (sortColumn !== null) {
    const direction = report.descending ? -1 : 1;
    const numeric = source.numeric.includes(sortColumn);
    const collator = new Intl.Collator(undefined, { sensitivity: "base" });
    matches.sort((a, b) => {
      const first = a[sortColumn] ?? "";
      const second = b[sortColumn] ?? "";
      return direction * (numeric ? Number(first) - Number(second) : collator.compare(first, second));
    });
  }
  return {
    title, subtitle,
    headers: columns.map(index => source.headers[index] ?? ""),
    alignments: columns.map(index => source.numeric.includes(index) ? "right" : "left"),
    rows: matches.map(row => columns.map(index => row[index] ?? "")),
  };
}

export function CustomReports({ userId, sources, quoteCsv, onBack }: {
  userId: number;
  sources: Sources;
  quoteCsv: (value: string) => string;
  onBack: () => void;
}) {
  const [draft, setDraft] = useState(() => newReport("inventory", sources));
  const [selected, setSelected] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const client = useQueryClient();
  const key = ["reports", "custom", userId];
  const saved = useQuery({ queryKey: key, queryFn: reportsApi.customList, retry: false });
  const run = useMutation({
    mutationFn: async (report: CustomReport) =>
      buildPreview(report, sources[report.source], await reportsApi.snapshot(report.source)),
    onSuccess: () => setPage(1),
  });
  const change = useMutation({
    mutationFn: reportsApi.customChange,
    onSuccess: (reports, action) => {
      client.setQueryData(key, reports);
      setConfirmDelete(false);
      if (action.action === "save") {
        setSelected(action.report.name.trim());
        setDraft({ ...action.report, name: action.report.name.trim() });
        setMessage("Report saved.");
      } else {
        setSelected(null);
        setDraft(newReport("inventory", sources));
        run.reset();
        setMessage("Saved report deleted.");
      }
    },
  });
  const xlsx = useMutation({
    mutationFn: async (data: ReturnType<typeof buildPreview>) => {
      const file = await reportsApi.exportReport("xlsx", `custom-report-${localDate()}.xlsx`,
        data.title, data.subtitle, data.headers, data.rows, data.alignments);
      const saved = await reportsApi.saveExport(file.fileName, file.dataBase64);
      if (!saved.native) downloadBase64File(file.dataBase64, file.fileName, file.mimeType);
      return saved.native ? (saved.path ? "Report saved." : "Save cancelled.") : "Report download started.";
    },
    onSuccess: setMessage,
  });
  const source = sources[draft.source];
  const data = run.data;
  const busy = run.isPending || change.isPending || xlsx.isPending;
  const valid = draft.groupColumn != null || draft.columns.length > 0;
  const pageSize = 50;
  const error = change.error ?? run.error ?? xlsx.error ?? saved.error;

  function update(report: CustomReport) {
    setDraft(report);
    setMessage("");
    setConfirmDelete(false);
    run.reset();
    change.reset();
    xlsx.reset();
  }

  function exportCsv() {
    if (!data) return;
    const rows = data.rows.map(row => row.map((value, index) =>
      data.alignments[index] === "right" ? value : quoteCsv(value)).join(","));
    downloadCsvFile([data.headers.join(","), ...rows].join("\r\n") + "\r\n", `custom-report-${localDate()}.csv`);
  }

  return <div className="mx-auto max-w-[1100px] space-y-4 p-6">
    <PageHeader title="Custom reports" actions={<Button onClick={onBack}>Standard reports</Button>} />
    <Panel className="space-y-4 p-4">
      <form onSubmit={event => {
        event.preventDefault();
        setMessage("");
        run.mutate(draft);
      }} className="space-y-4">
        <fieldset disabled={busy} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField label="Saved reports" value={selected ?? ""} onChange={event => {
              const report = saved.data?.find(item => item.name === event.target.value);
              setSelected(report?.name ?? null);
              update(report ?? newReport("inventory", sources));
            }}>
              <option value="">New report</option>
              {saved.data?.map(report => <option key={report.name}>{report.name}</option>)}
            </SelectField>
            <TextField label="Report name" value={draft.name} maxLength={80}
              onChange={event => update({ ...draft, name: event.target.value })} />
            <SelectField label="Data source" value={draft.source} onChange={event => {
              update({ ...newReport(event.target.value as CustomReport["source"], sources), name: draft.name });
            }}>
              {Object.entries(sources).map(([kind, item]) => <option key={kind} value={kind}>{item.title}</option>)}
            </SelectField>
          </div>
          <SelectField label="Group by" value={draft.groupColumn ?? ""} onChange={event =>
            update({ ...draft, groupColumn: event.target.value === "" ? null : Number(event.target.value) })}>
            <option value="">Show individual rows</option>
            {source.headers.map((header, index) => <option key={header} value={index}>{header}</option>)}
          </SelectField>
          {draft.groupColumn == null && <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Columns to include</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {source.headers.map((header, index) => <CheckField key={header} label={header}
                checked={draft.columns.includes(index)} onChange={event => {
                  const checked = event.target.checked;
                  const columns = source.headers.flatMap((_, column) =>
                    (column === index ? checked : draft.columns.includes(column)) ? [column] : []);
                  update({ ...draft, columns });
                }} />)}
            </div>
            {!valid && <p className="text-sm text-danger">Select at least one column.</p>}
          </fieldset>}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SelectField label="Filter column" value={draft.filterColumn ?? ""} onChange={event =>
              update({ ...draft, filterColumn: event.target.value === "" ? null : Number(event.target.value), filterText: event.target.value === "" ? "" : draft.filterText })}>
              <option value="">No filter</option>
              {source.headers.map((header, index) => <option key={header} value={index}>{header}</option>)}
            </SelectField>
            <TextField label="Contains" maxLength={120} disabled={draft.filterColumn === null} value={draft.filterText}
              onChange={event => update({ ...draft, filterText: event.target.value })} />
            {draft.groupColumn == null && <><SelectField label="Sort by" value={draft.sortColumn ?? ""} onChange={event =>
              update({ ...draft, sortColumn: event.target.value === "" ? null : Number(event.target.value) })}>
              <option value="">Source order</option>
              {source.headers.map((header, index) => <option key={header} value={index}>{header}</option>)}
            </SelectField>
            <SelectField label="Sort direction" disabled={draft.sortColumn === null} value={draft.descending ? "desc" : "asc"}
              onChange={event => update({ ...draft, descending: event.target.value === "desc" })}>
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </SelectField>
            </>}
          </div>
          {(draft.filters ?? []).map((filter, index) => <div className="flex flex-wrap items-end gap-3" key={index}>
            <SelectField label={`Filter ${index + 2} column`} value={filter.column} onChange={event => update({
              ...draft, filters: draft.filters?.map((item, i) => i === index ? { ...item, column: Number(event.target.value) } : item),
            })}>
              {source.headers.map((header, column) => <option key={header} value={column}>{header}</option>)}
            </SelectField>
            <TextField label={`Filter ${index + 2} contains`} maxLength={120} value={filter.text} onChange={event => update({
              ...draft, filters: draft.filters?.map((item, i) => i === index ? { ...item, text: event.target.value } : item),
            })} />
            <Button aria-label={`Remove filter ${index + 2}`} onClick={() => update({
              ...draft, filters: draft.filters?.filter((_, i) => i !== index),
            })}>Remove</Button>
          </div>)}
          <Button disabled={(draft.filters?.length ?? 0) >= 4} onClick={() =>
            update({ ...draft, filters: [...(draft.filters ?? []), { column: 0, text: "" }] })}>Add filter</Button>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="primary" disabled={!valid}>{run.isPending ? "Running…" : "Run custom report"}</Button>
            <Button disabled={!valid || !draft.name.trim() || !saved.isSuccess}
              onClick={() => change.mutate({ action: "save", report: draft, previous: selected })}>Save report</Button>
            {selected && !confirmDelete && <Button onClick={() => setConfirmDelete(true)}>Delete saved report</Button>}
          </div>
          {confirmDelete && selected && <div className="flex flex-wrap items-center gap-2">
            <p>Delete the saved report “{selected}”?</p>
            <Button onClick={() => change.mutate({ action: "delete", name: selected })}>Confirm delete</Button>
            <Button onClick={() => setConfirmDelete(false)}>Cancel</Button>
          </div>}
        </fieldset>
      </form>
      {message && <p role="status">{message}</p>}
      {error && <p role="alert" className="text-danger">{toApiError(error).message}</p>}
    </Panel>
    {data && <Panel>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
        <div><h2 className="font-semibold">{data.title}</h2><p className="text-sm text-muted">{data.subtitle}</p></div>
        <div className="flex flex-wrap gap-2">
          <Button disabled={busy || !data.rows.length} onClick={exportCsv}>Export CSV</Button>
          <Button disabled={busy || !data.rows.length} onClick={() => xlsx.mutate(data)}>Export XLSX</Button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">{data.title}</caption>
          <thead><tr>{data.headers.map(header => <th className="px-4 py-2" key={header} scope="col">{header}</th>)}</tr></thead>
          <tbody>{data.rows.slice((page - 1) * pageSize, page * pageSize).map((row, index) =>
            <tr key={index} className="border-t border-line">{row.map((value, column) =>
              <td key={column} className="px-4 py-2">{value}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <Pager total={data.rows.length} page={page} pageSize={pageSize} onPage={setPage} />
    </Panel>}
  </div>;
}
