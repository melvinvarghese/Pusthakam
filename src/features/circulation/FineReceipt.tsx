import { useTranslation } from "@/lib/translations";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { configApi } from "@/lib/api";
import type { Fine, FineHistoryPage } from "@/lib/api/types";
import { formatMinor } from "@/lib/money";
import { PAYMENT_METHODS } from "./paymentMethods";

export function FineReceipt({ fine, entry, onClose }: { fine: Fine; entry: FineHistoryPage["rows"][number]; onClose: () => void }) {
  const { t } = useTranslation();
  const { data } = useQuery({ queryKey: ["config"], queryFn: configApi.overview, retry: false });
  return (
    <Modal title={t("Fine payment receipt")} onClose={onClose} footer={<>
      <Button onClick={onClose}>{t("Back to history")}</Button>
      <Button variant="primary" onClick={() => window.print()}>{t("Print receipt")}</Button>
    </>}>
      <section className="print-area w-[80mm] max-w-full space-y-2 bg-white p-3 text-black">
        <header className="border-b border-black/20 pb-2">
          <p className="font-semibold">{data?.library?.name ?? t("Library")}</p>
          <p>Fine payment receipt #{entry.id}</p>
        </header>
        <dl className="space-y-2 text-sm">
          <div><dt>{t("Member")}</dt><dd>{fine.memberName} ({fine.memberNumber})</dd></div>
          <div><dt>{t("Title")}</dt><dd>{fine.title}</dd></div>
          <div><dt>{t("Amount paid")}</dt><dd>{formatMinor(entry.amountMinor, fine.currency)}</dd></div>
          <div><dt>{t("Payment method")}</dt><dd>{t(PAYMENT_METHODS[entry.method ?? ""] ?? "Other")}</dd></div>
          <div><dt>{t("Recorded")}</dt><dd>{new Date(entry.recordedAt).toLocaleString()}</dd></div>
          <div><dt>{t("Received by")}</dt><dd>{entry.staffName}</dd></div>
        </dl>
      </section>
    </Modal>
  );
}
