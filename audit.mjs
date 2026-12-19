import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage();
  p.setDefaultTimeout(30000);
  p.on("pageerror", console.log);
  p.on("requestfailed", (r) => console.log(r.url(), r.failure()));
  await p.goto("http://localhost:4173");
  await p.waitForSelector(".current");
  await p.evaluate(() => document.fonts.ready);
  const range = p.locator("input[type=range]").first();
  let v = await range.inputValue(),
    r = await range.boundingBox();
  await p.mouse.move(r.x + r.width * 0.96, r.y + 3);
  await p.mouse.down();
  await p.mouse.move(r.x + 12, r.y + 3, { steps: 9 });
  await p.mouse.up();
  assert.notEqual(await range.inputValue(), v);
  await p.click("[title=Undo]");
  assert.equal(await range.inputValue(), v);
  await p.click(".gallery");
  await p.screenshot({ path: "/tmp/grid.png" });
  assert.equal(await p.locator(".grid button").count(), 10);
  await p.keyboard.press("Escape");
  await p.waitForSelector("dialog", { state: "detached" });
  for (let [width, height] of [
    [1440, 900],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [320, 640],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height });
    if (width <= 960) await p.locator("nav button").first().click();
    await p.waitForTimeout(250);
    const measure = () =>
      p.evaluate(() =>
        [
          ...document.querySelectorAll(
            "header,.bar,.right,.role,.pad,.slider,.values,nav,.rail,.visible,.palette",
          ),
        ]
          .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 2)
          .map((e) => e.className || e.tagName),
      );
    assert.deepEqual(await measure(), []);
    console.log(width, "passed");
    if (width === 390 || width === 1440)
      await p.screenshot({ path: "/tmp/chroma" + width + ".png" });
    await p.click(".gallery");
    await p.locator(".grid button").nth(8).click();
    await p.click('[title="Next layout"]');
    await p.click('[title="Next layout"]');
    if (width <= 960) await p.locator("nav button").last().click();
    assert.deepEqual(await measure(), []);
  }
} finally {
  await b.close();
}
