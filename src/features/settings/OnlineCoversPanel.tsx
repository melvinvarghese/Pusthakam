import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Panel } from "@/components/ui/Panel";
import { appApi, toApiError } from "@/lib/api";
import { coverLookupOptions, ONLINE_COVER_SETTING } from "@/lib/coverLookup";

export function OnlineCoversPanel({ canEdit }: { canEdit: boolean }) {
  const client = useQueryClient();
  const setting = useQuery(coverLookupOptions);
  const save = useMutation({
    mutationFn: (enabled: boolean) => appApi.setSetting(ONLINE_COVER_SETTING, String(enabled)),
    onSuccess: (_, enabled) => client.setQueryData(coverLookupOptions.queryKey, enabled),
  });
  const error = save.error ?? setting.error;
  return <Panel aria-labelledby="online-covers-heading" className="space-y-3 p-4">
    <h2 id="online-covers-heading" className="font-semibold">Online book covers</h2>
    <label className="flex items-center gap-2">
      <input type="checkbox" checked={setting.data === true}
        disabled={!canEdit || !setting.isSuccess || save.isPending}
        onChange={event => save.mutate(event.target.checked)} />
      Look up book covers online using ISBN
    </label>
    <p className="text-sm text-muted">Applies to the app and public catalogue. Open Library receives the ISBN and normal network information when a cover is requested. Saved covers and images you upload remain available when this is off.</p>
    <p className="text-sm text-muted">Reload other open staff and catalogue pages after changing this setting.</p>
    {error && <p role="alert" className="text-sm text-danger">{toApiError(error).message}</p>}
  </Panel>;
}
