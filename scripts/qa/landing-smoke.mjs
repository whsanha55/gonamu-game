// scripts/qa/landing-smoke.mjs
import puppeteer from "puppeteer";
import { mkdir } from "node:fs/promises";

const URL = process.env.QA_URL ?? "http://localhost:3000/";
const OUT = "tmp/qa-landing";

const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-375", width: 375, height: 812 },
];

const ASSERTIONS = [
  "반상(盤上)에서",
  "천천히, 한 수.",
  "바로 두기",
  "룸 만들고 초대",
  "가입 없음",
  "4가지 모드",
  "실시간 채팅",
  "3가지 게임",
  "어떤 판을 펼칠까요",
  "Google Ads · Horizontal",
  "© 2026 고나무",
];

await mkdir(OUT, { recursive: true });

const browser = await puppeteer.launch({ headless: "new" });
try {
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 2 });
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(`pageerror: ${e.message}`));
    page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(`console: ${msg.text()}`); });

    await page.goto(URL, { waitUntil: "networkidle0", timeout: 15000 });

    const bodyText = await page.evaluate(() => document.body.textContent ?? "");
    const missing = ASSERTIONS.filter((a) => !bodyText.includes(a));
    if (missing.length) {
      console.error(`[${vp.name}] MISSING:`, missing);
      process.exitCode = 1;
    } else {
      console.log(`[${vp.name}] all ${ASSERTIONS.length} assertions passed`);
    }

    const overflow = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    if (overflow.scroll > overflow.client) {
      console.error(
        `[${vp.name}] horizontal overflow: scrollWidth=${overflow.scroll} > clientWidth=${overflow.client}`,
      );
      process.exitCode = 1;
    } else {
      console.log(`[${vp.name}] no horizontal overflow (${overflow.scroll}px ≤ ${overflow.client}px)`);
    }

    if (consoleErrors.length) {
      console.error(`[${vp.name}] console errors:`, consoleErrors);
      process.exitCode = 1;
    }

    await page.screenshot({
      path: `${OUT}/${vp.name}.png`,
      fullPage: true,
    });
    console.log(`[${vp.name}] screenshot → ${OUT}/${vp.name}.png`);
    await page.close();
  }
} finally {
  await browser.close();
}
