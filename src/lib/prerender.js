// Build-time prerendering support (see vite.config.js → @prerenderer).
//
// Why: the site is a client-rendered SPA. Without prerendering, every URL
// ships the same empty index.html shell, so crawlers that do not run
// JavaScript (GPTBot, ClaudeBot, PerplexityBot, Common Crawl, often Bing)
// see one page with the home title and no H1. At build time Puppeteer opens
// each sitemap route, waits for the 'prerender-ready' event and saves the
// fully rendered HTML as dist/<route>/index.html.
//
// Readiness is event-driven, not a fixed sleep: the event fires only when
// a page's <Seo> has mounted AND every useAsync() data load has settled,
// so data pages (blog post, job, portfolio) are captured with their content.

// Set by the prerenderer (rendererOptions.inject) before any app code runs.
export const IS_PRERENDER =
  typeof window !== "undefined" && Boolean(window.__PRERENDER_INJECTED?.prerender);

let pending = 0;
let seoMounted = false;
let timer = null;

function schedule() {
  if (typeof document === "undefined") return;
  clearTimeout(timer);
  // A short delay lets loads started in the same commit register first,
  // and lets the final data commit reach the DOM. No requestAnimationFrame:
  // rAF stalls in headless Puppeteer.
  timer = setTimeout(() => {
    if (seoMounted && pending === 0) document.dispatchEvent(new Event("prerender-ready"));
  }, 50);
}

export function beginLoad() {
  pending += 1;
  clearTimeout(timer);
}

export function endLoad() {
  pending = Math.max(0, pending - 1);
  schedule();
}

export function markSeoMounted() {
  seoMounted = true;
  schedule();
}

// ── Keep the prerendered page on screen while the route chunk loads ──────
// main.jsx uses createRoot(), which replaces the prerendered markup with the
// Suspense fallback (a spinner) until the lazy page chunk arrives. That is a
// visible flash for visitors, and a crawler snapshot taken during a slow
// chunk fetch would see an empty page. So main.jsx copies the prerendered
// route region first, and SiteChrome uses it as the first Suspense fallback.
// hydrateRoot() is not an option: the prerenderer serialises a client DOM
// without React's Suspense markers, so hydration would fail on every page.
export const ROUTE_ROOT_ATTR = "data-route-root";

let snapshot = null;

export function capturePrerenderSnapshot(container) {
  const region = container?.querySelector(`[${ROUTE_ROOT_ATTR}]`);
  // Only reuse markup that was rendered for this exact path. Lovable serves
  // the prerendered home page (dist/index.html) for every unknown URL, and
  // that must never flash on /login or a 404.
  const path = region?.getAttribute(ROUTE_ROOT_ATTR);
  const html = region?.innerHTML.trim();
  snapshot = html && path === window.location.pathname ? html : null;
}

export function getPrerenderSnapshot() {
  return snapshot;
}

export function clearPrerenderSnapshot() {
  snapshot = null;
}
