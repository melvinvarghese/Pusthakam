import { appApi } from "@/lib/api";

export const ONLINE_COVER_SETTING = "covers.online_enabled";
export const coverLookupOptions = {
  queryKey: ["settings", ONLINE_COVER_SETTING],
  queryFn: async () => {
    const value = await appApi.setting(ONLINE_COVER_SETTING);
    return value === null || value === "true";
  },
  staleTime: 30_000,
  retry: false,
};
