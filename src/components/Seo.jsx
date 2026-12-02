// Replaces Next metadata / generateMetadata. Render <Seo ... /> in each page.
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { markSeoMounted } from "@/lib/prerender";
import { SITE_URL, SITE_NAME, DEFAULT_DESCRIPTION, OG_IMAGE_PATH } from "@/lib/site-config";

export default function Seo({
  title,
  // Full <title> used as-is, without the " | Zyllo Tech" suffix.
  absoluteTitle,
  description = DEFAULT_DESCRIPTION,
  path,
  image = OG_IMAGE_PATH,
  type = "website",
  noindex = false,
  // Optional trail below Home, e.g. [["Blog", "/blog"], ["Post title", "/blog/x"]].
  // Emits BreadcrumbList structured data matching the visible breadcrumb.
  breadcrumbs,
  children,
}) {
  const fullTitle = absoluteTitle || (title ? `${title} | ${SITE_NAME}` : SITE_NAME);
  const url = path != null ? `${SITE_URL}${path}` : undefined;
  const breadcrumbJsonLd = breadcrumbs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [["Home", "/"], ...breadcrumbs].map(([name, p], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: `${SITE_URL}${p}`,
        })),
      }
    : null;
  const img = image?.startsWith("http") ? image : `${SITE_URL}${image}`;
  // Tells the build-time prerender this page's head and body are committed
  // (it still waits for pending data loads). No-op for visitors.
  useEffect(() => {
    markSeoMounted();
  });
  return (
    // defer={false}: commit head tags synchronously. The default waits for
    // requestAnimationFrame, which stalls in headless Puppeteer and would
    // save pages with the home page's default <title>.
    <Helmet defer={false}>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}
      {url && <link rel="canonical" href={url} />}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      {url && <meta property="og:url" content={url} />}
      <meta property="og:image" content={img} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
      {breadcrumbJsonLd && (
        <script type="application/ld+json">{JSON.stringify(breadcrumbJsonLd)}</script>
      )}
      {children}
    </Helmet>
  );
}
