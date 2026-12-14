// Automated checks that back the manual keyboard/accessibility-tree review.
// Writes docs/test-report.md and docs/accessibility-tree.txt.
import { writeFileSync } from "node:fs";
import { launch, pageUrl } from "./browser.mjs";

const browser = await launch();
const out = [];
const log = (s = "") => { out.push(s); console.log(s); };
let failures = 0;
const check = (ok, msg) => { log(`- [${ok ? "PASS" : "FAIL"}] ${msg}`); if (!ok) failures++; };

async function open(width, extra = {}) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, ...extra });
  await page.goto(pageUrl);
  await page.evaluate(() => document.fonts.ready);
  return page;
}
const overflow = (page) => page.evaluate(() => ({
  doc: document.documentElement.scrollWidth, view: document.documentElement.clientWidth,
}));
const cols = (page, sel) => page.evaluate((s) =>
  getComputedStyle(document.querySelector(s)).gridTemplateColumns.split(" ").length, sel);

log("# Test report\n");
log(`Run: ${new Date().toISOString()}\n`);

log("## Horizontal overflow");
for (const w of [320, 640, 768, 1280]) {
  const p = await open(w); const o = await overflow(p);
  check(o.doc <= o.view, `${w}px viewport: scrollWidth ${o.doc} <= clientWidth ${o.view}` +
    (w === 640 ? " (this is a 1280px window at 200% browser zoom)" : ""));
  await p.close();
}
{ // Text-only enlargement: root font 200% at 320px
  const p = await open(320);
  await p.addStyleTag({ content: "html{font-size:200% !important}" });
  const o = await overflow(p);
  check(o.doc <= o.view, `320px viewport with root font-size 200%: scrollWidth ${o.doc} <= clientWidth ${o.view}`);
  await p.close();
}
{ // Browser zoom emulation: 320px wide at 400% equals a 1280px window (WCAG 1.4.10 reflow)
  const p = await open(320); const o = await overflow(p);
  check(o.doc <= o.view, `320px reflow check (equals 1280px window at 400% zoom): no horizontal scroll`);
  await p.close();
}

log("\n## Breakpoint (md = 48rem = 768px)");
for (const [w, sel, label] of [[767, "#events ul", "event grid"], [768, "#events ul", "event grid"]]) {
  const p = await open(w);
  log(`- ${label} at ${w}px: ${await cols(p, sel)} column(s)`);
  await p.close();
}
{
  const a = await open(767), b = await open(768);
  check(await cols(a, "#events ul") === 1 && await cols(b, "#events ul") === 2, "Event grid switches 1 -> 2 columns exactly at 768px");
  const dir = (p) => p.evaluate(() => getComputedStyle(document.querySelector("header > div")).flexDirection);
  check(await dir(a) === "column" && await dir(b) === "row", "Navigation flex-direction switches column -> row at 768px");
  await a.close(); await b.close();
}

log("\n## Typography at 200% zoom (640px viewport)");
{
  const p = await open(640);
  const sizes = await p.evaluate(() => ["p", "label", "h1"].map((t) =>
    [t, parseFloat(getComputedStyle(document.querySelector(t)).fontSize)]));
  for (const [t, s] of sizes) log(`- ${t}: ${s}px computed`);
  check(sizes.every(([t, s]) => t === "h1" ? s >= 32 : s >= 16), "Body/label text >= 16px CSS, headline >= 32px");
  await p.close();
}

log("\n## Semantics");
{
  const p = await open(1280);
  const lm = await p.evaluate(() => ({
    header: document.querySelectorAll("body > header").length,
    nav: document.querySelectorAll("nav[aria-label]").length,
    main: document.querySelectorAll("main").length,
    footer: document.querySelectorAll("body > footer").length,
  }));
  check(lm.header === 1 && lm.nav === 1 && lm.main === 1 && lm.footer === 1, `Landmarks: ${JSON.stringify(lm)}`);
  const heads = await p.evaluate(() => [...document.querySelectorAll("h1,h2,h3,h4")].map((h) => +h.tagName[1]));
  const okOrder = heads[0] === 1 && heads.filter((h) => h === 1).length === 1 &&
    heads.every((h, i) => i === 0 || h - heads[i - 1] <= 1);
  check(okOrder, `Heading levels in order, one h1: ${heads.join(",")}`);
  const unlabeled = await p.evaluate(() => [...document.querySelectorAll("input,select,textarea")]
    .filter((el) => !document.querySelector(`label[for="${el.id}"]`)).map((el) => el.id || el.name));
  check(unlabeled.length === 0, `Every form control has an explicit <label for>. Unlabelled: ${unlabeled.length}`);
  const dupIds = await p.evaluate(() => { const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
    return ids.filter((x, i) => ids.indexOf(x) !== i); });
  check(dupIds.length === 0, "No duplicate ids");

  const tree = await p.locator("body").ariaSnapshot();
  writeFileSync("docs/accessibility-tree.txt", tree + "\n");
  log("- Accessibility tree saved to docs/accessibility-tree.txt");
  await p.close();
}

log("\n## Keyboard focus (Tab through the page at 1280px)");
{
  const p = await open(1280);
  const stops = [];
  for (let i = 0; i < 30; i++) {
    await p.keyboard.press("Tab");
    const s = await p.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null;
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      const name = (el.getAttribute("aria-label") || el.textContent || el.id || el.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
      return { tag: el.tagName.toLowerCase(), name, outline: cs.outlineStyle, w: parseFloat(cs.outlineWidth),
               color: cs.outlineColor, h: r.height, vis: el.matches(":focus-visible") };
    });
    if (!s) break;
    if (stops.length && stops[0].name === s.name && stops[0].tag === s.tag && i > 1) break;
    stops.push(s);
  }
  log(`- ${stops.length} focus stops:\n`);
  stops.forEach((s, i) => log(`  ${i + 1}. ${s.tag} "${s.name}" outline ${s.w}px ${s.outline} ${s.color}`));
  check(stops.every((s) => s.outline !== "none" && s.w >= 3 && s.vis), "Every focus stop shows a >=3px outline");
  const names = stops.map((s) => s.name);
  check(names[0].startsWith("Skip to main"), "First Tab stop is the skip link");
  check(stops.filter((s) => ["input", "button"].includes(s.tag)).length === 3, "Form: name, email and submit are all reachable");
  check(stops.every((s) => s.h >= 24), "Every focus target is at least 24px tall (WCAG 2.5.8)");
  await p.close();
}

log("\n## Form mockup behaviour");
{
  const p = await open(1280);
  await p.fill("#name", "Ada Lovelace"); await p.fill("#email", "ada@eastbrook.example");
  await p.click("button[type=submit]");
  const msg = await p.textContent("#form-status");
  check(/mockup/i.test(msg) && /Nothing was saved/.test(msg), `Submit message: "${msg}"`);
  const reqs = await p.evaluate(() => performance.getEntriesByType("resource").filter((r) => r.initiatorType === "fetch" || r.initiatorType === "xmlhttprequest").length);
  check(reqs === 0, "No network request is made on submit");
  await p.close();
}

log(`\n**${failures === 0 ? "All checks passed" : failures + " check(s) failed"}.**`);
writeFileSync("docs/test-report.md", out.join("\n") + "\n");
await browser.close();
process.exit(failures ? 1 : 0);
