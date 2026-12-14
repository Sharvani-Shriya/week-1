import { launch, pageUrl } from "./browser.mjs";
const browser = await launch();
for (const width of [320, 768, 1280]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(pageUrl);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `screenshots/${width}.png`, fullPage: true });
  console.log(`screenshots/${width}.png`);
  await page.close();
}
await browser.close();
