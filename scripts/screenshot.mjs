// Screenshots of an already running dev server.
//   npm run shots              full-page shots at 375 / 768 / 1440
//   npm run shots -- --live    1440: moves the mouse over the hero for 3 s, shoots the hero (live),
//                              then waits 2.5 s idle and shoots again (flat-signal hint),
//                              then sweeps the mouse down the whole page and shoots the attention
//                              section (live heat), the funnel (visitor's step) and the full
//                              page with the heat overlay on; then, on a fresh page, the alert
//                              after a slow scroll (ARMED) and after a fast wheel flick (TRIGGERED);
//                              then the stream after hovering the tiers and clicking the trial button;
//                              then walks the page and saves the report PNG via the download button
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

/**
 * Alert, on a fresh page (sweepPage jumps fast enough to fire the alert):
 * slow wheel scroll (~400 px/s) until the section is in view → ARMED,
 * then one fast wheel flick down and back → TRIGGERED.
 */
async function liveAlert(browser) {
  const page = await open(browser, 1440);
  const alert = page.locator('[data-section="alert"]');
  await page.mouse.move(720, 450); // go live

  const alertTop = () => alert.evaluate((el) => el.getBoundingClientRect().top);
  while ((await alertTop()) > 160) {
    await page.mouse.wheel(0, 40);
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(1000); // a few more 250 ms windows of history
  const armed = `${OUT}/alert-armed-1440.png`;
  await alert.screenshot({ path: armed });
  console.log(armed);

  await page.mouse.wheel(0, 2400);
  await page.waitForTimeout(400);
  await page.mouse.wheel(0, -2400);
  await page.waitForTimeout(800); // settle + 300 ms recolor
  const triggered = `${OUT}/alert-triggered-1440.png`;
  await alert.screenshot({ path: triggered });
  console.log(triggered);
  await page.close();
}

/**
 * Stream, on a fresh page: slow wheel scroll down to pricing, hover the three tiers, click the
 * trial button, then jump back to the stream (the jump also fires the alert).
 */
async function liveStream(browser) {
  const page = await open(browser, 1440);
  await page.mouse.move(720, 450); // go live

  const cta = page.locator('[data-cta="trial"]');
  const ctaTop = () => cta.evaluate((el) => el.getBoundingClientRect().top);
  while ((await ctaTop()) > 300) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(500);
  for (const row of await page.locator("[data-track-hover]").all()) {
    await row.hover();
    await page.waitForTimeout(500);
  }
  await cta.click();
  await page.waitForTimeout(300);

  const stream = page.locator('[data-section="stream"]');
  await stream.evaluate((el) => el.scrollIntoView());
  await page.waitForTimeout(600);
  const path = `${OUT}/stream-live-1440.png`;
  await stream.screenshot({ path });
  console.log(path);
  await page.close();
}

/** Report, on a fresh page: walk the page, then download the PNG through the button */
async function liveReport(browser) {
  const page = await open(browser, 1440);
  await sweepPage(page);
  const report = page.locator('[data-section="report"]');
  await report.evaluate((el) => el.scrollIntoView());
  await page.waitForTimeout(1200); // the card refreshes once a second
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download report (PNG)" }).click(),
  ]);
  const path = `${OUT}/${download.suggestedFilename()}`;
  await download.saveAs(path);
  console.log(path);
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
  if (LIVE) {
    await liveHero(browser);
    await liveAlert(browser);
    await liveStream(browser);
    await liveReport(browser);
  } else {
    await fullPage(browser);
  }
} finally {
  await browser.close();
}
