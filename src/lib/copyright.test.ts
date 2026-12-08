import { describe, expect, it } from "vitest";
import { supportUrl } from "./copyright";

describe("supportUrl", () => {
  it("includes static UTM attribution for app and OPAC placements", () => {
    const appUrl = new URL(supportUrl("app_sidebar"));
    expect(appUrl.origin + appUrl.pathname).toBe("https://pusthakam.melvinvarghese.in/support/");
    expect(appUrl.searchParams.get("utm_source")).toBe("melvinvarghese.in");
    expect(appUrl.searchParams.get("utm_medium")).toBe("app");
    expect(appUrl.searchParams.get("utm_campaign")).toBe("copyright_footer");
    expect(appUrl.searchParams.get("utm_content")).toBe("app_sidebar");

    const opacUrl = new URL(supportUrl("opac_footer"));
    expect(opacUrl.searchParams.get("utm_medium")).toBe("opac");
    expect(opacUrl.searchParams.get("utm_content")).toBe("opac_footer");
  });
});
