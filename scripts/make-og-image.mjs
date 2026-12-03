// Renders public/og-image.png (1200x630), the picture shown when a page is shared
// on LinkedIn, WhatsApp, X, etc. Run by hand after changing the text: node scripts/make-og-image.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import puppeteer from "puppeteer";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const logo = readFileSync(path.join(root, "public/zyllo-logo.png")).toString("base64");

const html = `<!DOCTYPE html><html><head><style>
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;font-family:"Segoe UI",Arial,sans-serif;background:#fff;color:#0b0e17;
    display:flex;flex-direction:column;justify-content:space-between;padding:72px 80px 0}
  img{width:820px;display:block}
  h1{font-size:46px;line-height:1.15;font-weight:700;margin-top:52px;max-width:960px}
  p{font-size:28px;color:#3b4252;margin-top:18px}
  footer{margin:0 -80px;height:96px;background:#0b0e17;color:#fff;display:flex;align-items:center;
    justify-content:space-between;padding:0 80px;font-size:28px;font-weight:600}
  footer span:last-child{color:#f7931e}
</style></head><body>
  <div>
    <img src="data:image/png;base64,${logo}" alt="">
    <h1>Custom software, web, mobile app and AI development</h1>
    <p>Based in Guntur, India · delivering remotely worldwide</p>
  </div>
  <footer><span>zyllotech.com</span><span>info@zyllotech.com</span></footer>
</body></html>`;

const browser = await puppeteer.launch();
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: "load" });
await page.screenshot({ path: path.join(root, "public/og-image.png") });
await browser.close();
console.log("wrote public/og-image.png");
