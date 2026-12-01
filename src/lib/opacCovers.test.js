import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { JSDOM } from "jsdom";
import { afterEach, expect, it, vi } from "vitest";

const source = readFileSync(resolve("src-tauri/src/services/opac/catalogue.js"), "utf8");
const html = readFileSync(resolve("src-tauri/src/services/opac/index.html"), "utf8");
let dom;
afterEach(() => { dom?.window.close(); });

async function page(onlineCoversEnabled) {
  dom = new JSDOM(html.replace(/<style>[\s\S]*?<\/style>/g, ""), { url: "http://library.test/opac", runScripts: "outside-only" });
  const book = { id: 1, title: "Matilda", authors: ["Roald Dahl"], isbn: "9780140328721", locations: [], availableCopies: 1, totalCopies: 1 };
  dom.window.fetch = vi.fn(async (url) => {
    const path = String(url);
    if (path.startsWith("/api/opac/search")) return new globalThis.Response(JSON.stringify({ items: [book], total: 1, pageSize: 20, onlineCoversEnabled }));
    if (path === "/api/opac/categories") return new globalThis.Response("[]");
    if (path === "/api/opac/patron/session") return new globalThis.Response("{}", { status: 403 });
    throw new Error(`Unexpected request: ${path}`);
  });
  dom.window.eval(source);
  await vi.waitFor(() => expect(dom.window.document.querySelector(".book-cover img")).not.toBeNull());
  return dom.window.document.querySelector(".book-cover img");
}

it.each([false, undefined])("OPAC uses only local images when online covers are %s", async value => {
  const image = await page(value);
  image.dispatchEvent(new dom.window.Event("error"));
  expect(image.src).toBe("http://library.test/api/opac/cover/1");
  expect(image.hidden).toBe(true);
});

it("OPAC retains its ISBN fallback when the server explicitly enables it", async () => {
  const image = await page(true);
  image.dispatchEvent(new dom.window.Event("error"));
  expect(image.src).toBe("https://covers.openlibrary.org/b/isbn/9780140328721-M.jpg?default=false");
});

it("OPAC displays a saved cover even when remote lookup is off", async () => {
  const image = await page(false);
  image.dispatchEvent(new dom.window.Event("load"));
  expect(image.src).toBe("http://library.test/api/opac/cover/1");
  expect(image.hidden).toBe(false);
  expect(image.style.opacity).toBe("1");
});
