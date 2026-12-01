import { useTranslation } from "@/lib/translations";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { configApi } from "@/lib/api";
import type { LoanDetails } from "@/lib/api/types";

export function DueSlip({ loan, renewed, reprint = false, onClose }: { loan: LoanDetails; renewed: boolean; reprint?: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const { data } = useQuery({ queryKey: ["config"], queryFn: configApi.overview, retry: false });
  return (
    <Modal title={t("Loan due slip")} onClose={onClose} footer={<>
      <Button onClick={onClose}>{t("Close")}</Button>
      <Button variant="primary" onClick={() => window.print()}>{t("Print slip")}</Button>
    </>}>
      <section className="print-area w-[80mm] max-w-full space-y-2 bg-white p-3 text-black">
        <header className="border-b border-black/20 pb-2">
          <p className="text-sm font-semibold">{data?.library?.name ?? t("Library")}</p>
          <p className="text-xs">{reprint ? t("Current loan") : renewed ? t("Loan renewal") : t("Loan issue")}</p>
        </header>
        <dl className="space-y-2 text-sm">
          <div><dt className="text-xs">{t("Borrower")}</dt><dd>{loan.memberName}</dd></div>
          <div><dt className="text-xs">{t("Title")}</dt><dd>{loan.title}</dd></div>
          <div><dt className="text-xs">{t("Due date")}</dt><dd className="font-mono font-semibold">{loan.dueOn}</dd></div>
        </dl>
      </section>
    </Modal>
  );
}
