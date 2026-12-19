import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage();
p.on("pageerror", console.log);
await p.setContent(
  (await import("node:fs")).readFileSync("Chroma.html", "utf8"),
);
await p.waitForSelector(".current", { timeout: 30000 });
console.log("Standalone ready");
await p.locator(".palette").nth(1).click();
await p.locator("header .dark").click();
await p.getByText("PDF ·", { exact: false }).click();
await b.close();
