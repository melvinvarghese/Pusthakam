import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { expect, it, vi } from "vitest";

it("opens and closes staff-assisted password recovery without submitting credentials", async () => {
  const html = readFileSync("src-tauri/src/services/opac/index.html", "utf8");
  const script = readFileSync("src-tauri/src/services/opac/catalogue.js", "utf8");
  const dom = new JSDOM(html, { url: "http://library.test/opac", runScripts: "outside-only" });
  try {
    dom.window.HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
    dom.window.HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
    const fetch = vi.fn(async url => new globalThis.Response(JSON.stringify(String(url).includes("search") ? { items: [], total: 0, pageSize: 20 } : String(url).includes("categories") ? [] : { signedIn: false })));
    dom.window.fetch = fetch;
    dom.window.eval(script);
    dom.window.document.querySelector("#account-btn").click();
    await vi.waitFor(() => expect([...dom.window.document.querySelectorAll("button")].find(b => b.textContent === "Forgot password?")).toBeTruthy());
    [...dom.window.document.querySelectorAll("button")].find(b => b.textContent === "Forgot password?").click();
    const popup = dom.window.document.querySelector("#password-help");
    expect(popup.open).toBe(true);
    expect(popup.textContent).toContain("Please contact library staff to have a new password assigned to your account.");
    popup.querySelector("button").click();
    expect(popup.open).toBe(false);
    expect(fetch.mock.calls.some(([url]) => String(url).includes("/login"))).toBe(false);
  } finally { dom.window.close(); }
});
