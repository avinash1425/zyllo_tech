// First-touch lead attribution for the current browsing session.
//
// Captured once, on the first page of a session (SiteChrome mounts on the
// landing page of the SPA), and attached to every lead form submission so we
// can see which channel, campaign and landing page actually produce enquiries.
// sessionStorage only: nothing persists past the tab, no cross-site tracking,
// and the referrer is reduced to its host.

const KEY = "zyllo-attribution";
const PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "msclkid",
  "fbclid",
  "li_fat_id",
];

const SEARCH_HOSTS = /(^|\.)(google|bing|duckduckgo|yahoo|yandex|baidu|ecosia|brave)\./i;
const AI_HOSTS =
  /(^|\.)(chatgpt\.com|chat\.openai\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|you\.com|phind\.com|deepseek\.com|meta\.ai)$/i;
const SOCIAL_HOSTS =
  /(^|\.)(linkedin\.com|lnkd\.in|facebook\.com|fb\.com|instagram\.com|x\.com|t\.co|twitter\.com|youtube\.com|reddit\.com|quora\.com|whatsapp\.com)$/i;

function clip(value, max = 200) {
  return String(value).slice(0, max);
}

function referrerHost() {
  try {
    if (!document.referrer) return null;
    const host = new URL(document.referrer).hostname;
    return host && host !== window.location.hostname ? host : null;
  } catch {
    return null;
  }
}

// Coarse channel bucket, kept deliberately simple so it is readable in the
// admin panel and in the notification email without a lookup table.
export function deriveChannel(a) {
  const medium = (a.utm_medium || "").toLowerCase();
  if (a.gclid || a.msclkid || /^(cpc|ppc|paid|paidsearch|paid_search)$/.test(medium)) return "paid_search";
  if (/^(paid_?social|social_?paid)$/.test(medium) || a.fbclid || a.li_fat_id) return "paid_social";
  if (medium === "email" || medium === "newsletter") return "email";
  const host = a.referrer_host || "";
  // AI assistants first: gemini.google.com would otherwise match "google."
  if (AI_HOSTS.test(host) || /chatgpt|perplexity|claude|gemini|copilot/i.test(a.utm_source || "")) return "ai_assistant";
  if (a.utm_source) return medium ? `${a.utm_source} / ${medium}` : a.utm_source;
  if (SEARCH_HOSTS.test(host)) return "organic_search";
  if (SOCIAL_HOSTS.test(host)) return "social";
  if (host) return "referral";
  return "direct";
}

export function captureAttribution() {
  if (typeof window === "undefined") return;
  try {
    if (window.sessionStorage.getItem(KEY)) return;
    const url = new URL(window.location.href);
    const data = {
      landing_page: clip(url.pathname, 300),
      referrer_host: referrerHost(),
      first_seen: new Date().toISOString(),
    };
    for (const param of PARAMS) {
      const value = url.searchParams.get(param);
      if (value) data[param] = clip(value);
    }
    data.channel = deriveChannel(data);
    window.sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage disabled or URL parsing failed: attribution is best-effort.
  }
}

export function getAttribution() {
  if (typeof window === "undefined") return {};
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(KEY) || "{}");
    return { ...stored, conversion_page: clip(window.location.pathname, 300) };
  } catch {
    return { conversion_page: window.location.pathname };
  }
}
