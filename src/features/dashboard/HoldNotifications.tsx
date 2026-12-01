import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { appApi, toApiError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { useTranslation } from "@/lib/translations";

export function HoldNotifications({ userId }: { userId: number }) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const key = ["opac-hold-notifications", userId];
  const list = useQuery({ queryKey: key, queryFn: appApi.holdNotifications, refetchInterval: 30_000 });
  const read = useMutation({ mutationFn: appApi.readHoldNotification,
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });
  return <Panel className="space-y-3 p-4">
    <h2 className="font-semibold">{t("OPAC hold notifications")}</h2>
    {list.isPending && <p role="status">{t("Loading notifications.")}</p>}
    {list.isError && <p role="alert">{toApiError(list.error).message}</p>}
    {read.isError && <p role="alert">{toApiError(read.error).message}</p>}
    {list.data?.length === 0 && <p className="text-sm text-muted">{t("No unread OPAC holds.")}</p>}
    {list.data?.length === 100 && <p>{t("Showing the first 100 unread holds. Mark reviewed entries as read to see more.")}</p>}
    <ul className="divide-y divide-line">{list.data?.map(n => <li key={n.reservationId} className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0 break-words">
        <Link className="font-medium underline" to={`/circulation?view=reservations&hold=${n.reservationId}`}>{n.title}</Link>
        <p>{n.memberName} ({n.memberNumber})</p>
        <p className="text-xs text-muted"><time dateTime={n.createdAt}>{new Date(n.createdAt).toLocaleString()}</time> · {t(n.status)}</p>
      </div>
      <Button size="sm" disabled={read.isPending} onClick={() => read.mutate(n.reservationId)}>{t("Mark as read")}</Button>
    </li>)}</ul>
  </Panel>;
}
