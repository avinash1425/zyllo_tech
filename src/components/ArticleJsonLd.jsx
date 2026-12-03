import { Helmet } from "react-helmet-async";
import { SITE_URL, SITE_NAME, OG_IMAGE_PATH, LOGO_PATH } from "@/lib/site-config";

// Article structured data for a single published blog post. Only uses
// fields the post row actually has (see blog/[slug]/page.js's select) —
// no dateModified since blog_posts has no updated_at column to draw from.
export default function ArticleJsonLd({ post }) {
  const image = post.featured_image_url
    ? post.featured_image_url
    : `${SITE_URL}${OG_IMAGE_PATH}`;

  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt || undefined,
    image: [image],
    datePublished: post.created_at,
    inLanguage: "en",
    // A byline like "Zyllo Engineering Team" is a group, not a Person.
    author:
      post.author && !/\b(team|zyllo)\b/i.test(post.author)
        ? { "@type": "Person", name: post.author }
        : { "@type": "Organization", name: post.author || SITE_NAME, url: `${SITE_URL}/` },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: `${SITE_URL}${LOGO_PATH}` },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${post.slug}`,
    },
  };

  return (
    <Helmet defer={false}>
      <script type="application/ld+json">{JSON.stringify(data)}</script>
    </Helmet>
  );
}
