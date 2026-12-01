import { useTranslation } from "@/lib/translations";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { configApi, membersApi, toApiError } from "@/lib/api";
import type { Fine, FineHistoryPage, Member, MemberFineAccount } from "@/lib/api/types";
import { formatMinor } from "@/lib/money";
import { Pager } from "@/components/Pager";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FineReceipt } from "@/features/circulation/FineReceipt";

const METHODS: Record<string, string> = { cash: "Cash", card: "Card", bank_transfer: "Bank transfer", other: "Other" };

function Settlements({ memberId, fine }: { memberId: number; fine: Fine }) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [receipt, setReceipt] = useState<FineHistoryPage["rows"][number] | null>(null);
  const result = useQuery({ queryKey: ["member-fines", "history", memberId, fine.id, page], queryFn: () => membersApi.fineHistory(memberId, fine.id, page), retry: false });
  return <div className="space-y-3">
    <p>{fine.title} · Fine #{fine.id} · {fine.currency}</p>
    {result.isPending && <p role="status">{t("Loading settlement history…")}</p>}
    {result.isError && <div role="alert"><p className="text-danger">{toApiError(result.error).message}</p><Button onClick={() => void result.refetch()}>{t("Retry history")}</Button></div>}
    {result.data && !result.isError && <>
      {result.data.total === 0 ? <p>{t("No payments or waivers recorded for this fine.")}</p> : <ul className="divide-y divide-line">
        {result.data.rows.map((entry) => <li key={entry.id} className="py-3">
          <p className="font-semibold">{entry.kind === "payment" ? "Payment" : "Waiver"}: {formatMinor(entry.amountMinor, fine.currency)}</p>
          <p className="text-xs text-muted">{new Date(entry.recordedAt).toLocaleString()} · {entry.staffName}{entry.method ? ` · ${METHODS[entry.method] ?? entry.method}` : ""}</p>
          {entry.reason && <p className="text-sm">{entry.reason}</p>}
          {entry.kind === "payment" && <Button size="sm" onClick={() => setReceipt(entry)}>{t("View receipt")}</Button>}
        </li>)}
      </ul>}
      <Pager page={result.data.page} pageSize={result.data.pageSize} total={result.data.total} onPage={setPage} />
    </>}
    {receipt && <FineReceipt fine={fine} entry={receipt} onClose={() => setReceipt(null)} />}
  </div>;
}

function AccountStatement({ member, onClose }: { member: Member; onClose: () => void }) {
  const { t } = useTranslation();
  const preview = useRef<HTMLElement>(null);
  const cleanup = useRef<(() => void) | null>(null);
  useEffect(() => () => cleanup.current?.(), []);
  const config = useQuery({ queryKey: ["config"], queryFn: configApi.overview, retry: false });
  const statement = useQuery({
    queryKey: ["member-fines", "statement", member.id],
    queryFn: async () => {
      const first = await membersApi.fineAccount(member.id, 1);
      const rows: MemberFineAccount["rows"] = [...first.rows];
      for (let page = 2; rows.length < first.total && page <= Math.ceil(first.total / first.pageSize); page++) {
        const next = await membersApi.fineAccount(member.id, page);
        if (next.page !== page || next.total !== first.total || JSON.stringify(next.balances) !== JSON.stringify(first.balances)) {
          throw new Error("The fine account changed while loading. Open the statement again.");
        }
        rows.push(...next.rows);
      }
      if (rows.length !== first.total || new Set(rows.map(row => row.id)).size !== rows.length) {
        throw new Error("The fine account changed while loading. Open the statement again.");
      }
      return { ...first, rows, generatedAt: new Date().toLocaleString() };
    },
    staleTime: 0,
    retry: false,
  });
  function print() {
    if (!preview.current) return;
    cleanup.current?.();
    const copy = preview.current.cloneNode(true) as HTMLElement;
    copy.classList.add("report-print");
    const remove = () => {
      copy.remove();
      window.removeEventListener("afterprint", remove);
      cleanup.current = null;
    };
    cleanup.current = remove;
    document.body.append(copy);
    window.addEventListener("afterprint", remove, { once: true });
    window.print();
  }
  return <Modal title={t("Member account statement")} wide onClose={onClose} footer={<>
    <Button onClick={onClose}>{t("Close")}</Button>
    <Button variant="primary" disabled={!statement.isSuccess || statement.isFetching} onClick={print}>{t("Print statement")}</Button>
  </>}>
    {statement.isFetching && <p role="status">{t("Loading account statement…")}</p>}
    {statement.isError && <p role="alert">{toApiError(statement.error).message}</p>}
    {statement.data && !statement.isError && <section ref={preview} className="report-polished space-y-3">
      <header className="report-heading">
        <p>{config.data?.library?.name ?? t("Library")}</p>
        <h2>{t("Member account statement")}</h2>
        <p>{member.name} · {member.memberNumber}</p>
        <p>{statement.data.generatedAt}</p>
      </header>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm">
        <caption>{t("Balances by currency")}</caption>
        <thead><tr>{["Currency", "Assessed", "Paid", "Waived", "Outstanding"].map(label => <th scope="col" key={label}>{t(label)}</th>)}</tr></thead>
        <tbody>{statement.data.balances.map(balance => <tr key={balance.currency}>
          <th scope="row">{balance.currency}</th>
          {[balance.assessedMinor, balance.paidMinor, balance.waivedMinor, balance.outstandingMinor].map((value, i) => <td key={i}>{formatMinor(value, balance.currency)}</td>)}
        </tr>)}</tbody>
      </table></div>
      {statement.data.rows.length === 0 ? <p>{t("This member has no assessed fines.")}</p> : <div className="overflow-x-auto"><table className="w-full text-left text-sm">
        <caption>{t("Assessed fines")}</caption>
        <thead><tr>{["Title / copy", "Assessed", "Fine", "Paid", "Waived", "Outstanding"].map(label => <th scope="col" key={label}>{t(label)}</th>)}</tr></thead>
        <tbody>{statement.data.rows.map(fine => <tr key={fine.id}>
          <th scope="row">{fine.title}<span className="block text-xs">{fine.barcode} · #{fine.id}</span></th>
          <td>{new Date(fine.assessedAt).toLocaleDateString()}</td>
          {[fine.amountMinor, fine.paidMinor, fine.waivedMinor, fine.outstandingMinor].map((value, i) => <td key={i}>{formatMinor(value, fine.currency)}</td>)}
        </tr>)}</tbody>
      </table></div>}
    </section>}
  </Modal>;
}

export function MemberFines({ member, onClose }: { member: Member; onClose: () => void }) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Fine | null>(null);
  const [showStatement, setShowStatement] = useState(false);
  const account = useQuery({ queryKey: ["member-fines", "account", member.id, page], queryFn: () => membersApi.fineAccount(member.id, page), retry: false });
  if (showStatement) return <AccountStatement member={member} onClose={() => setShowStatement(false)} />;
  return <Modal title={`${selected ? "Fine history" : "Fines"} for ${member.name}`} wide onClose={selected ? () => setSelected(null) : onClose}
    footer={<>{selected ? <Button onClick={() => setSelected(null)}>{t("Back to fines")}</Button> : <Button onClick={() => setShowStatement(true)}>{t("Account statement")}</Button>}<Button onClick={onClose}>{t("Close")}</Button></>}>
    <p className="font-mono text-xs text-muted">{member.memberNumber}</p>
    {selected ? <Settlements key={selected.id} memberId={member.id} fine={selected} /> : <>
      <p className="text-xs text-muted">{t("Assessed fines only. Overdue estimates may be added when a copy is returned. Totals include all pages and are kept separate by currency. Payments and waivers are recorded in Circulation.")}</p>
      {account.isPending && <p role="status">{t("Loading member fines…")}</p>}
      {account.isError && <div role="alert"><p className="text-danger">{toApiError(account.error).message}</p><Button onClick={() => void account.refetch()}>{t("Retry fines")}</Button></div>}
      {account.data && !account.isError && <>
        {account.data.total === 0 ? <p>{t("This member has no assessed fines.")}</p> : <>
          <div className="overflow-auto"><table className="w-full text-left text-sm">
            <caption className="mb-2 text-left font-semibold">{t("All assessed fines by currency")}</caption>
            <thead><tr>{["Currency", "Assessed", "Paid", "Waived", "Outstanding"].map((label) => <th key={label} className="px-2 py-2">{t(label)}</th>)}</tr></thead>
            <tbody>{account.data.balances.map((balance) => <tr key={balance.currency} className="border-t border-line">
              <td className="px-2 py-2">{balance.currency}</td>
              {[balance.assessedMinor, balance.paidMinor, balance.waivedMinor, balance.outstandingMinor].map((value, index) => <td key={index} className="whitespace-nowrap px-2 py-2">{formatMinor(value, balance.currency)}</td>)}
            </tr>)}</tbody>
          </table></div>
          <div className="overflow-auto"><table className="w-full text-left text-sm">
            <caption className="sr-only">{t("Member assessed fine ledger, including settled fines")}</caption>
            <thead><tr>{["Title / copy", "Assessed", "Fine", "Paid", "Waived", "Outstanding", "History"].map((label) => <th key={label} className="px-2 py-2">{t(label)}</th>)}</tr></thead>
            <tbody>{account.data.rows.map((fine) => <tr key={fine.id} className="border-t border-line">
              <td className="px-2 py-2">{fine.title}<span className="block font-mono text-xs text-muted">{fine.barcode} · #{fine.id}</span></td>
              <td className="px-2 py-2 text-xs">{new Date(fine.assessedAt).toLocaleString()}</td>
              {[fine.amountMinor, fine.paidMinor, fine.waivedMinor, fine.outstandingMinor].map((value, index) => <td key={index} className="whitespace-nowrap px-2 py-2">{formatMinor(value, fine.currency)}</td>)}
              <td className="px-2 py-2"><Button size="sm" variant="ghost" aria-label={`Settlement history for fine ${fine.id}`} onClick={() => setSelected(fine)}>{t("View")}</Button></td>
            </tr>)}</tbody>
          </table></div>
          <Pager page={account.data.page} pageSize={account.data.pageSize} total={account.data.total} onPage={setPage} />
        </>}
      </>}
    </>}
  </Modal>;
}
