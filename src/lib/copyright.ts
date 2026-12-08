const SUPPORT_BASE_URL = "https://pusthakam.melvinvarghese.in/support/";

export type CopyrightPlacement = "app_sidebar" | "app_auth" | "opac_footer";

/** Builds the support link with static UTM campaign attribution (never sends library data). */
export function supportUrl(placement: CopyrightPlacement): string {
  const url = new URL(SUPPORT_BASE_URL);
  url.searchParams.set("utm_source", "melvinvarghese.in");
  url.searchParams.set("utm_medium", placement === "opac_footer" ? "opac" : "app");
  url.searchParams.set("utm_campaign", "copyright_footer");
  url.searchParams.set("utm_content", placement);
  return url.toString();
}
