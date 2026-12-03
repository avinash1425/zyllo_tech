// Tells Bing (and other IndexNow engines: Yandex, Seznam, Naver) that the site's
// pages changed, so they recrawl soon. Bing's index also feeds ChatGPT search and Copilot.
// Run by hand AFTER a Lovable Publish:  node scripts/indexnow.mjs
// Sends every URL in the LIVE https://zyllotech.com/sitemap.xml.
// The key is public by design: it must be served at https://zyllotech.com/<key>.txt
// (public/<key>.txt), which proves the site owns the submission.

const HOST = "zyllotech.com";
const KEY = "4c96582ac1f27c10075ef1b211dd74fa";

const keyRes = await fetch(`https://${HOST}/${KEY}.txt`);
const keyBody = keyRes.ok ? (await keyRes.text()).trim() : "";
if (keyBody !== KEY) {
  console.error(`Key file https://${HOST}/${KEY}.txt is not live yet (status ${keyRes.status}). Publish first.`);
  process.exit(1);
}

const sitemap = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (!urlList.length) {
  console.error("No URLs found in the live sitemap.");
  process.exit(1);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: submitted ${urlList.length} URLs, status ${res.status} ${res.statusText}`);
// 200 or 202 = accepted. 403 = key not valid for host. 422 = URLs don't match host.
if (res.status !== 200 && res.status !== 202) process.exit(1);
