// Old URLs from the earlier zyllotech.com site (the Lovable build live until
// October 2026, branch lovable-tmp/main) mapped to their closest current page.
// Search engines may still list them; without these they show "Page not found".
//
// Used twice:
//   * App.jsx: an in-app <Navigate replace> for visitors and Google.
//   * vite.config.js: a static dist/<old path>/index.html stub (canonical +
//     meta refresh) for crawlers that do not run JavaScript. Lovable's host
//     cannot send real 301s, and search engines treat this as a permanent move.
//
// The country/city pages (USA, Europe, Hyderabad) go to the home page on
// purpose: Zyllo Tech has one office, in Guntur, and no overseas offices.
export const LEGACY_REDIRECTS = {
  "/privacy-policy": "/privacy",
  "/terms-of-service": "/terms",
  "/cookie-policy": "/privacy",
  "/services/ai-ml-development": "/services/ai-solutions",
  "/services/cloud-devops": "/services/cloud-solutions",
  "/services/cybersecurity": "/services/cybersecurity-engineering",
  "/services/qa-testing": "/services/quality-engineering-qa",
  "/hire-dedicated-developers": "/services",
  "/engagement-models": "/services",
  "/startups": "/services",
  "/resources": "/blog",
  "/arthaai": "/",
  "/custom-software-development-hyderabad": "/",
  "/software-development-company-usa": "/",
  "/software-development-company-europe": "/",
};
