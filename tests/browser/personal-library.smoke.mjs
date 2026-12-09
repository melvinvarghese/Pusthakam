/* global window, document, navigator, setInterval, clearInterval */
import { Buffer } from "node:buffer";
import { expect, test } from "@playwright/test";

test("Personal library scans an ISBN from camera and photo, then opens the review form", async ({ page }) => {
  const config = {
    library: { name: "Home books", profile: "private", currency: "USD" },
    collections: [], locations: [], shelves: [], classificationSchemes: [],
  };
  const replies = {
    setup_status: { configured: true, profiles: [] },
    current_session: {
      userId: 1, username: "owner", displayName: "Owner", role: "administrator",
      permissions: ["catalogue.read", "catalogue.write"],
    },
    config_overview: config,
    catalogue_search: { rows: [], total: 0, page: 1, pageSize: 25 },
    catalogue_find_duplicates: [],
  };
  await page.route("**/staff", async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace("</head>",
      '<meta name="pusthakam-staff-api" content="/api/staff/commands"><meta name="pusthakam-staff-csrf" content="fixture"></head>');
    await route.fulfill({ response, body: html });
  });
  const checked = [];
  await page.route("**/api/staff/commands", async (route) => {
    const { command, args } = route.request().postDataJSON();
    if (command === "catalogue_find_duplicates") checked.push(args.probe.isbn);
    await route.fulfill({ json: { result: replies[command] ?? null } });
  });
  await page.goto("/staff#/catalogue");
  await expect(page.getByRole("heading", { name: "My books" })).toBeVisible();
  await page.addScriptTag({ path: "node_modules/jsbarcode/dist/JsBarcode.all.min.js" });
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const barcode = document.createElement("canvas");
      window.JsBarcode(barcode, "9780140328721", { format: "EAN13", width: 4, height: 130, displayValue: false, margin: 20 });
      window.testBarcodePhoto = barcode.toDataURL("image/png").split(",")[1];
      const videoFrame = document.createElement("canvas");
      videoFrame.width = 640;
      videoFrame.height = 360;
      const context = videoFrame.getContext("2d");
      const draw = () => {
        context.fillStyle = "#fff";
        context.fillRect(0, 0, videoFrame.width, videoFrame.height);
        context.drawImage(barcode, (videoFrame.width - barcode.width) / 2, 100);
      };
      draw();
      const stream = videoFrame.captureStream(10);
      const tracks = stream.getVideoTracks();
      const timer = setInterval(() => {
        if (tracks.every((track) => track.readyState === "ended")) clearInterval(timer);
        else draw();
      }, 100);
      window.testCameraTracks = tracks;
      return stream;
    };
  });
  await page.getByRole("button", { name: "Scan ISBN" }).click();
  await page.getByRole("button", { name: "Start camera" }).click();
  await expect(page.getByRole("textbox", { name: "ISBN" })).toHaveValue("9780140328721", { timeout: 15_000 });
  await expect.poll(() => page.evaluate(() => window.testCameraTracks[0].readyState)).toBe("ended");
  await page.keyboard.press("Escape");
  await page.evaluate(() => Object.defineProperty(window, "isSecureContext", { configurable: true, value: false }));
  await page.getByRole("button", { name: "Scan ISBN" }).click();
  await expect(page.getByRole("button", { name: "Start camera" })).toHaveCount(0);
  const photo = await page.evaluate(() => window.testBarcodePhoto);
  await page.getByLabel("Take or choose a barcode photo").setInputFiles({
    name: "book-barcode.png", mimeType: "image/png", buffer: Buffer.from(photo, "base64"),
  });
  await expect(page.getByRole("textbox", { name: "ISBN" })).toHaveValue("9780140328721");
  await page.getByRole("button", { name: "Check My books" }).click();
  await page.getByRole("button", { name: "Review a new book" }).click();
  await expect(page.getByRole("dialog", { name: "Add a book" }).getByRole("textbox", { name: "ISBN" })).toHaveValue("9780140328721");
  expect(checked).toEqual(["9780140328721"]);
});
