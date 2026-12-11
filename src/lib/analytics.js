const STORAGE_KEY = "zyllo-cookie-consent";

// GA4 property "Zyllotech" → web data stream "Zyllo Tech Website".
const GA_MEASUREMENT_ID = "G-LQYNCZH7K1";

let injected = false;
let clicksInstalled = false;

function readConsent() {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY))?.choice ?? null;
  } catch {
    return null;
  }
}

function consentState(granted) {
  // The banner only asks about analytics, so advertising signals stay denied
  // even on "Accept". Flip ad_* here if the banner copy ever covers ads.
  return {
    analytics_storage: granted ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };
}

// Google Consent Mode v2 (advanced). gtag loads for every visitor, but with
// analytics_storage denied until they click "Accept": no cookies are set and
// Google receives only cookieless pings, which GA4 uses to model the traffic
// and conversions of visitors who declined. Previously GA loaded only after
// "Accept", so most visits and leads were invisible in reporting.
export function initAnalytics() {
  if (injected) return;
  if (typeof window === "undefined") return;
  if (GA_MEASUREMENT_ID === "G-XXXXXXXXXX") return;
  injected = true;

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag("consent", "default", consentState(readConsent() === "accepted"));
  gtag("js", new Date());
  gtag("config", GA_MEASUREMENT_ID);

  installClickTracking();

  // Keep the third-party script off the critical path: queue it after load.
  const load = () => {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  };
  if (document.readyState === "complete") setTimeout(load, 0);
  else window.addEventListener("load", load, { once: true });
}

// Called by the cookie banner when the visitor makes a choice.
export function updateConsent(choice) {
  if (typeof window === "undefined") return;
  initAnalytics();
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", consentState(choice === "accepted"));
  }
}

// Safe no-op until gtag is defined — call freely from conversion points
// (contact form, job application, newsletter).
export function trackEvent(name, params) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

// One delegated listener covers every phone / email / WhatsApp link and every
// "contact" CTA on the site, so new sections are tracked without wiring.
function installClickTracking() {
  if (clicksInstalled || typeof document === "undefined") return;
  clicksInstalled = true;
  document.addEventListener(
    "click",
    (event) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link) return;
      const href = link.getAttribute("href") || "";
      let method = null;
      if (href.startsWith("tel:")) method = "phone";
      else if (href.startsWith("mailto:")) method = "email";
      else if (/wa\.me|whatsapp\.com/i.test(href)) method = "whatsapp";
      const params = {
        page_path: window.location.pathname,
        link_text: (link.textContent || link.getAttribute("aria-label") || "").trim().slice(0, 80),
      };
      if (method) {
        trackEvent("contact_click", { ...params, contact_method: method });
      } else if (/^\/contact(\b|[/?#]|$)/.test(href) && window.location.pathname !== "/contact") {
        trackEvent("cta_click", { ...params, cta_target: href.slice(0, 120) });
      }
    },
    { capture: true },
  );
}
