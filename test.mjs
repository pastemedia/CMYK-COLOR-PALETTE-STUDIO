import { chromium } from "playwright";
import { library } from "./colors.ts";
import assert from "node:assert/strict";
assert.equal(
  new Set(library().map((p) => JSON.stringify(p.colors))).size,
  10000,
);
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1360, height: 850 } });
page.setDefaultTimeout(30000);
page.on("pageerror", console.error);
page.on("requestfailed", (r) => console.log(r.url(), r.failure()));
await page.goto("http://localhost:4173");
await page.waitForSelector(".current");
await page.screenshot({ path: "/tmp/app.png" });
const click = (s) => page.locator(s).first().click();
await click(".card:nth-child(2) .palette");
await click(".selected button:last-child");
await click(".save button");
await click(".dialog .dark");
await page.waitForSelector(".selected");
for (const x of ["PDF", "PNG", "ASE", "CSV"]) {
  await click("header .dark");
  const done = page.waitForEvent("download");
  await page.getByText(x + " ·", { exact: false }).click();
  const d = await done;
  await d.saveAs("/tmp/test." + x.toLowerCase());
}
await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
await page.context().setOffline(true);
await page.reload();
console.log(
  await page.title(),
  await page.evaluate(async () => [
    !!navigator.serviceWorker.controller,
    await caches.keys(),
    document.body.innerText.slice(0, 100),
  ]),
);
await page.getByText("Custom", { exact: true }).click();
await page.waitForSelector(".palette");
await page.setViewportSize({ width: 390, height: 844 });
await page.getByText("All palettes", { exact: true }).click();
await page.screenshot({ path: "/tmp/mobile.png" });
await click(".current text");
await page.screenshot({ path: "/tmp/edit.png" });
for (let i = 0; i < 10; i++) await page.locator(".tray button").nth(i).click();
await browser.close();
console.log("PASS");
