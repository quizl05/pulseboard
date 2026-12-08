// Screenshots of an already running dev server.
//   npm run shots              full-page shots at 375 / 768 / 1440
//   npm run shots -- --live    1440: moves the mouse over the hero for 3 s, shoots the hero (live),
//                              then waits 2.5 s idle and shoots again (flat-signal hint),
//                              then sweeps the mouse down the whole page and shoots the attention
//                              section (live heat), the funnel (visitor's step) and the full
//                              page with the heat overlay on
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const URL = "http://localhost:3000";
const WIDTHS = [375, 768, 1440];
const OUT = "screenshots";
const LIVE = process.argv.includes("--live");

async function open(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(URL, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  return page;
}

async function fullPage(browser) {
  for (const width of WIDTHS) {
    const page = await open(browser, width);
    const path = `${OUT}/${width}.png`;
    await page.screenshot({ path, fullPage: true });
    console.log(path);
    await page.close();
  }
}

async function liveHero(browser) {
  const page = await open(browser, 1440);
  const hero = page.locator('[data-section="signal"]');
  const box = await hero.boundingBox();

  // 3 s sweep along a sine with varying speed, so velocity has peaks and dips
  const start = Date.now();
  while (Date.now() - start < 3000) {
    const t = (Date.now() - start) / 1000;
    const x = box.x + box.width * (0.5 + 0.4 * Math.sin(t * 2.1));
    const y = box.y + 300 + 180 * Math.sin(t * 5.3);
    await page.mouse.move(x, y);
    await page.waitForTimeout(16);
  }

  const live = `${OUT}/hero-live-1440.png`;
  await hero.screenshot({ path: live });
  console.log(live);

  await page.waitForTimeout(2500);
  const flat = `${OUT}/hero-flat-1440.png`;
  await hero.screenshot({ path: flat });
  console.log(flat);

  await sweepPage(page);
  const attention = page.locator('[data-section="attention"]');
  await attention.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800); // heat redraws at most twice a second
  const heat = `${OUT}/attention-live-1440.png`;
  await attention.screenshot({ path: heat });
  console.log(heat);

  const funnel = page.locator('[data-section="funnel"]');
  await funnel.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600); // marker transition is 400 ms
  const funnelPath = `${OUT}/funnel-live-1440.png`;
  await funnel.screenshot({ path: funnelPath });
  console.log(funnelPath);

  await attention.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Overlay on this page" }).click();
  await page.waitForTimeout(800);
  const overlay = `${OUT}/overlay-1440.png`;
  await page.screenshot({ path: overlay, fullPage: true });
  console.log(overlay);
  await page.close();
}

/** Scroll down the page in steps, wiggling the mouse at each stop so every band gets some heat */
async function sweepPage(page) {
  const { width, height } = page.viewportSize();
  const total = await page.evaluate(() => document.body.offsetHeight);
  for (let y = 0, k = 0; y < total; y += height * 0.6, k++) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    const start = Date.now();
    while (Date.now() - start < 500) {
      const t = (Date.now() - start) / 1000 + k;
      await page.mouse.move(width * (0.5 + 0.35 * Math.sin(t * 1.7 + k)), height * (0.5 + 0.3 * Math.sin(t * 3.1)));
      await page.waitForTimeout(30);
    }
  }
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  await (LIVE ? liveHero(browser) : fullPage(browser));
} finally {
  await browser.close();
}
