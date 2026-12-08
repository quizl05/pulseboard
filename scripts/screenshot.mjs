// Full-page screenshots of an already running dev server. Usage: npm run shots
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const URL = "http://localhost:3000";
const WIDTHS = [375, 768, 1440];
const OUT = "screenshots";

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

try {
  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(URL, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const path = `${OUT}/${width}.png`;
    await page.screenshot({ path, fullPage: true });
    console.log(path);
    await page.close();
  }
} finally {
  await browser.close();
}
