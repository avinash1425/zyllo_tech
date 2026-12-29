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
  // Blog posts of the old site. Bing still lists them (Webmaster Tools, 2026-12-29).
  // Do not reuse these slugs for new posts: the redirect would hide the post.
  "/blog/ai-reshaping-enterprise-software-2025": "/services/ai-solutions",
  "/blog/langchain-vs-llamaindex-rag": "/services/ai-solutions",
  "/blog/migrating-to-microservices-playbook": "/services/cloud-solutions",
  "/blog/kubernetes-cost-optimization": "/services/cloud-solutions",
  "/blog/scalable-react-typescript": "/services/web-development",
  "/blog/api-design-principles": "/services/web-development",
  "/blog/design-systems-that-scale": "/services/ui-ux-design",
  "/blog/micro-interactions-ux": "/services/ui-ux-design",
  "/blog/software-rfp-guide": "/services/product-strategy-consulting",
  "/blog/digital-banking-platform-implementation-guide": "/industries",
  "/blog/headless-commerce-architecture-retail": "/industries",
  "/blog/fhir-patient-portal-implementation": "/industries",
  "/blog/lms-scaling-edtech-implementation": "/industries",
  "/blog/fleet-tracking-iot-cloud-implementation": "/industries",
  "/blog/predictive-maintenance-manufacturing-implementation": "/industries",
  "/blog/game-backend-architecture-scaling": "/industries",
  "/blog/proptech-crm-project-management": "/industries",
  "/blog/hotel-booking-engine-travel-implementation": "/industries",
  "/blog/telecom-customer-portal-billing-automation": "/industries",
  "/blog/headless-cms-migration-media-publishing": "/industries",
  "/blog/iot-farm-monitoring-agritech-implementation": "/industries",
};
