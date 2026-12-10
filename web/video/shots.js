/* Take real screenshots of the live DriftLens demo studio (prod server on :3300). */
const { chromium } = require("playwright-core");
const path = require("path");

const BASE = "http://localhost:3300";
const OUT = path.join(__dirname, "..", "public", "screenshots");
const EXE = "/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome";

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name), fullPage: false });
  console.log("saved", name);
}

(async () => {
  const browser = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on("pageerror", (e) => console.log("PAGE ERROR:", String(e).slice(0, 200)));

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForSelector("text=Watch", { timeout: 30000 });
  await page.waitForTimeout(800);
  await shot(page, "01-dashboard.png");

  await page.getByRole("button", { name: "Stale work" }).click();
  await page.waitForSelector("text=FAL-109", { timeout: 15000 });
  await page.waitForTimeout(500);
  await shot(page, "02-stale.png");

  await page.getByRole("button", { name: "Focus" }).click();
  await page.waitForSelector("text=bus factor 1", { timeout: 15000 });
  await page.waitForTimeout(500);
  await shot(page, "03-focus.png");

  await page.getByRole("button", { name: "MCP tools" }).click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "stale_work_audit" }).click();
  await page.waitForSelector("text=very stale", { timeout: 15000 });
  await page.waitForTimeout(1200);
  await shot(page, "04-mcp.png");

  await browser.close();
  console.log("done");
})().catch((e) => { console.error(e); process.exit(1); });
