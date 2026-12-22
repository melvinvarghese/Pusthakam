import { useTranslation } from "@/lib/translations";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pager } from "@/components/Pager";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Modal } from "@/components/ui/Modal";
import { circulationApi, isDesktop, openExternal, toApiError } from "@/lib/api";
import { openUrl } from "@tauri-apps/plugin-opener";
import { buildGroupedOverdueNotice, buildMailtoUrl, buildOverdueReminderMessage, buildWhatsAppUrl } from "@/lib/reminders";
import type { ConfigOverview, OverdueLoan } from "@/lib/api/types";

export function OverdueLoans({ onReturn, busy }: { onReturn: (loan: OverdueLoan) => void; busy: boolean }) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);
  const [noticeError, setNoticeError] = useState<string | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [queue, setQueue] = useState<OverdueLoan[][] | null>(null);
  const qc = useQueryClient();
  const libraryName = qc.getQueryData<ConfigOverview>(["config"])?.library?.name;
  const result = useQuery({
    queryKey: ["circulation", "overdue", page],
    queryFn: () => circulationApi.listOverdue(page),
    retry: false,
    refetchInterval: 60_000,
  });
  const preview = useMutation({ mutationFn: circulationApi.previewOverdueNotices, onSuccess: setQueue });
  const markSent = useMutation({
    mutationFn: ({ borrower, loans }: { borrower: OverdueLoan; loans: OverdueLoan[] }) =>
      circulationApi.recordOverdueNotice(borrower.memberId, loans.map((loan) => loan.loanId), borrower.lastNoticeSentId),
    onSuccess: async (_, { borrower }) => {
      setSelected((ids) => ids.filter((id) => id !== borrower.memberId));
      setQueue((current) => current?.filter((loans) => loans[0]?.memberId !== borrower.memberId) ?? null);
      setNotice(`Recorded notice for ${borrower.memberName}.`);
      await qc.invalidateQueries({ queryKey: ["circulation", "overdue"] });
    },
  });

  if (result.isPending) return <p role="status" className="text-muted">{t("Loading overdue loans.")}</p>;
  if (result.isError) return <p role="alert" className="text-danger">{toApiError(result.error).message}</p>;

  const { rows, total, page: currentPage, pageSize } = result.data;
  if (total === 0 && !queue) return <Panel className="p-6 text-muted">{t("No overdue loans.")}</Panel>;

  const sendReminder = async (url: string, channel: string, memberName: string) => {
    setNotice(null); setNoticeError(null);
    try {
      if (url.startsWith("mailto:")) {
        if (isDesktop()) await openUrl(url);
        else window.open(url, "_self");
      } else {
        await openExternal(url);
      }
      setNotice(t("Opened {channel} reminder for {member}.", { channel, member: memberName }));
    } catch (e) {
      setNoticeError(toApiError(e).message);
    }
  };
  const copyReminder = async (loan: OverdueLoan, message = buildOverdueReminderMessage(loan, libraryName)) => {
    setNotice(null); setNoticeError(null);
    try {
      await navigator.clipboard.writeText(message);
      setNotice(t("Copied reminder message for {member}.", { member: loan.memberName }));
    } catch {
      setNoticeError(t("Could not copy the reminder to clipboard."));
    }
  };
  const previewQueue = () => {
    setNotice(null);
    setNoticeError(null);
    markSent.reset();
    preview.mutate(selected);
  };

  return (
    <Panel>
      <div className="flex flex-wrap items-center gap-3 border-b border-line p-3">
        <Button disabled={!selected.length || preview.isPending || busy} onClick={previewQueue}>
          {preview.isPending ? "Preparing notices…" : `Preview notices (${selected.length})`}
        </Button>
        {selected.length > 0 && <Button variant="ghost" disabled={preview.isPending} onClick={() => setSelected([])}>Clear selection</Button>}
        <span className="text-sm text-muted">Select up to 50 borrowers to review one notice per borrower.</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">{t("Overdue loans, oldest due first")}</caption>
          <thead className="border-b border-line text-xs text-muted">
            <tr>{["Select borrower", "Title", "Borrower", "Due date", "Days overdue", "Action"].map((label) => (
              <th key={label} scope="col" className="px-4 py-2">{t(label)}</th>
            ))}</tr>
          </thead>
          <tbody>
            {rows.map((loan) => (
              <tr key={loan.loanId} className="border-b border-line last:border-b-0">
                <td className="px-4 py-2">
                  <input type="checkbox" className="size-4 accent-[var(--primary)]"
                    aria-label={`Select borrower ${loan.memberName} for copy ${loan.barcode}`}
                    checked={selected.includes(loan.memberId)}
                    disabled={preview.isPending || (!selected.includes(loan.memberId) && selected.length >= 50)}
                    onChange={(event) => {
                      const checked = event.target.checked;
                      setSelected((ids) => checked ? [...ids, loan.memberId] : ids.filter((id) => id !== loan.memberId));
                    }} />
                </td>
                <td className="px-4 py-2">
                  <div>{loan.title}</div>
                  <div className="font-mono text-xs text-muted">{loan.barcode}</div>
                </td>
                <td className="px-4 py-2">
                  <div>{loan.memberName}</div>
                  <div className="font-mono text-xs text-muted">{loan.memberNumber}</div>
                  {loan.lastNoticeSentAt && <div className="text-xs text-muted">Last notice recorded {new Date(loan.lastNoticeSentAt).toLocaleDateString()}</div>}
                </td>
                <td className="whitespace-nowrap px-4 py-2">{loan.dueOn}</td>
                <td className="px-4 py-2 font-medium text-danger">{loan.daysOverdue}</td>
                <td className="px-4 py-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button size="sm" variant="ghost" disabled={busy} aria-label={t("Return copy {barcode}", { barcode: loan.barcode })} onClick={() => onReturn(loan)}>
                      {t("Return")}</Button>
                    {(() => {
                      const mailUrl = buildMailtoUrl(loan, libraryName);
                      return mailUrl ? (
                        <Button size="sm" variant="ghost" disabled={busy} aria-label={t("Email reminder to {member}", { member: loan.memberName })} onClick={() => void sendReminder(mailUrl, "email", loan.memberName)}>
                          {t("Email")}</Button>
                      ) : null;
                    })()}
                    {(() => {
                      const waUrl = buildWhatsAppUrl(loan, libraryName);
                      return waUrl ? (
                        <Button size="sm" variant="ghost" disabled={busy} aria-label={t("WhatsApp reminder to {member}", { member: loan.memberName })} onClick={() => void sendReminder(waUrl, "WhatsApp", loan.memberName)}>
                          {t("WhatsApp")}</Button>
                      ) : null;
                    })()}
                    <Button size="sm" variant="ghost" disabled={busy} aria-label={t("Copy reminder for {member}", { member: loan.memberName })} onClick={() => void copyReminder(loan)}>
                      {t("Copy notice")}</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!queue && notice && <p role="status" className="px-4 py-2 text-xs text-ok">{notice}</p>}
      {!queue && noticeError && <p role="alert" className="px-4 py-2 text-xs text-danger">{noticeError}</p>}
      {preview.isError && !queue && <p role="alert" className="px-4 py-2 text-xs text-danger">{toApiError(preview.error).message}</p>}
      <Pager total={total} page={currentPage} pageSize={pageSize} onPage={setPage} />
      {queue && (
        <Modal title="Overdue notice queue" wide onClose={() => { if (!markSent.isPending && !preview.isPending) setQueue(null); }}>
          <p className="text-sm text-muted">Send each notice using Email, WhatsApp, or a copied message. Choose Mark as sent after you send it.</p>
          {queue.length === 0 && <p role="status">There are no current overdue notices left in this preview.</p>}
          {queue.map((loans) => {
            const [borrower, ...rest] = loans;
            if (!borrower) return null;
            const message = buildGroupedOverdueNotice([borrower, ...rest], libraryName);
            const mail = buildMailtoUrl(borrower, libraryName, message);
            const whatsapp = buildWhatsAppUrl(borrower, libraryName, message);
            const updating = preview.isPending || markSent.isPending;
            return (
              <section key={borrower.memberId} className="space-y-2 border-t border-line pt-3">
                <h3 className="font-semibold">{borrower.memberName} <span className="font-normal text-muted">({borrower.memberNumber})</span></h3>
                {borrower.lastNoticeSentAt && <p className="text-xs text-muted">Last notice recorded {new Date(borrower.lastNoticeSentAt).toLocaleString()}</p>}
                <p className="whitespace-pre-wrap break-words rounded bg-band p-3 text-sm">{message}</p>
                <div className="flex flex-wrap gap-2">
                  {mail && <Button disabled={updating} onClick={() => void sendReminder(mail, "email", borrower.memberName)}>Email</Button>}
                  {whatsapp && <Button disabled={updating} onClick={() => void sendReminder(whatsapp, "WhatsApp", borrower.memberName)}>WhatsApp</Button>}
                  <Button disabled={updating} onClick={() => void copyReminder(borrower, message)}>Copy notice</Button>
                  <Button variant="primary" disabled={updating} onClick={() => markSent.mutate({ borrower, loans })}>Mark as sent</Button>
                </div>
              </section>
            );
          })}
          {notice && <p role="status" className="text-sm text-ok">{notice}</p>}
          {noticeError && <p role="alert" className="text-sm text-danger">{noticeError}</p>}
          {(markSent.error || preview.error) && <p role="alert" className="text-sm text-danger">{toApiError(markSent.error ?? preview.error).message}</p>}
          <div className="flex justify-end gap-2">
            <Button disabled={!selected.length || markSent.isPending || preview.isPending} onClick={previewQueue}>Refresh preview</Button>
            <Button disabled={markSent.isPending || preview.isPending} onClick={() => setQueue(null)}>Close</Button>
          </div>
        </Modal>
      )}
    </Panel>
  );
}
