// Single source of truth for SEO-related site facts — sitemap.js,
// robots.js, root layout metadata, and any JSON-LD structured data all
// import from here instead of hardcoding these values in multiple places.
//
// SITE_URL is a PLACEHOLDER (see .env.local) until the real production
// domain is confirmed. Update VITE_SITE_URL there and every SEO
// artifact (sitemap, robots.txt, canonical tags, OG links) picks it up
// automatically — nothing else needs to change.
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || "https://www.zyllotech.com"
).replace(/\/$/, "");

export const SITE_NAME = "Zyllo Tech";

// Full legal name as it appears on the company's own logo artwork
// (public/zyllo-logo.png) — used for Organization structured data.
export const LEGAL_NAME = "Zyllo Tech Software Solutions Private Limited";

export const DEFAULT_DESCRIPTION =
  "Zyllo Tech is a custom software, web, mobile app and AI development company in Guntur, India, delivering projects remotely to startups and businesses worldwide.";

// Homepage <title>. Also the static fallback <title> in index.html.
export const HOME_TITLE = "Custom Software & AI Development Company | Zyllo Tech";

// Company logo, used as the "logo" in structured data.
export const LOGO_PATH = "/zyllo-logo.png";

// 1200x630 picture shown when a page is shared (og:image / twitter:image).
// Regenerate with: node scripts/make-og-image.mjs
export const OG_IMAGE_PATH = "/og-image.png";
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT = "Zyllo Tech: custom software, web, mobile app and AI development";

// Official profiles, used as Organization "sameAs" (tells Google and AI
// assistants which social accounts belong to this company). Only accounts
// Zyllo Tech owns; keep in sync with SOCIAL_LINKS in Footer.jsx and the
// static copy in index.html.
export const SAME_AS = [
  "https://www.linkedin.com/company/zyllo-tech/",
  "https://www.instagram.com/zyllotechsoftwaresolutions/",
  "https://www.youtube.com/@zylloTechSoftwareSolutions",
  "https://x.com/ZylloS85154",
];
