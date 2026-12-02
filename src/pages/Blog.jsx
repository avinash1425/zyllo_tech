import Seo from "@/components/Seo";
import PageHero from "@/components/PageHero";
import FeaturedArticle from "@/sections/FeaturedArticle";
import LatestArticles from "@/sections/LatestArticles";
import Newsletter from "@/sections/Newsletter";
import Reveal from "@/components/Reveal";

export default function BlogPage() {
  return (
    <>
      <Seo 
        title="Software Development & AI Blog"
        description="Practical articles on custom software, web and mobile development, AI and product strategy from the Zyllo Tech team in Guntur, India."
        path="/blog"
        breadcrumbs={[["Blog", "/blog"]]}
       />
      <PageHero
        breadcrumbLabel="Blog"
        eyebrow="Blog"
        title="Ideas, lessons, and notes from the team"
        description="Practical writing on engineering, design, and building software that lasts — not just theory."
        image="/blog.png"
        imageAlt="Zyllo Tech blog"
      />
      <Reveal>
        <FeaturedArticle />
      </Reveal>
      <Reveal>
        <LatestArticles />
      </Reveal>
      <Reveal>
        <Newsletter />
      </Reveal>
    </>
  );
}
