import { useParams } from "react-router-dom";
import { Check } from "lucide-react";
import { CompatLink as Link } from "@/components/NextCompat";
import { getArticleBySlug } from "@/data/articles";
import SEOHead, { breadcrumbSchema, serviceSchema, SITE_URL } from "@/components/SEOHead";
import FaqSection from "@/components/FaqSection";
import PageHero from "@/components/PageHero";
import OtherServices from "@/sections/OtherServices";
import ContactCTA from "@/sections/ContactCTA";
import NotFound from "@/pages/NotFound";
import { CompatImage as Image } from "@/components/NextCompat";
import { getServiceBySlug } from "@/data/services";
import { getServiceDetails } from "@/data/service-details";
import { SERVICE_THEMES } from "@/sections/ServiceGrid";

const DEFAULT_THEME = SERVICE_THEMES["web-development"];

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const service = getServiceBySlug(slug);
  const details = getServiceDetails(slug);

  if (!service) return <NotFound />;

  const theme = SERVICE_THEMES[service.slug] ?? DEFAULT_THEME;

  return (
    <>
      <SEOHead
        title={details?.seoTitle || `${service.title} | Zyllo Tech`}
        description={details?.seoDescription || service.description}
        canonical={`/services/${service.slug}`}
        structuredData={[
          breadcrumbSchema([
            { name: "Home", url: SITE_URL },
            { name: "Services", url: `${SITE_URL}/services` },
            { name: service.title, url: `${SITE_URL}/services/${service.slug}` },
          ]),
          serviceSchema({
            name: service.title,
            description: service.description,
            url: `${SITE_URL}/services/${service.slug}`,
          }),
        ]}
      />
      <PageHero
        breadcrumbLabel="Services"
        eyebrow="Our Services"
        title={service.title}
        description={service.description}
        image={service.image}
        imageAlt={service.title}
      />

      <section className="bg-white py-10 lg:py-14">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
              <Image src={service.image} alt={service.title} fill className="object-cover" />
            </div>

            <div>
              <span className="text-sm font-bold uppercase tracking-[0.2em]" style={{ color: theme.text ?? theme.accent }}>
                What We Deliver
              </span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#1d2735] sm:text-3xl">
                {service.title}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#5d6878]">{service.overview}</p>

              <ul className="mt-6 flex flex-col gap-3">
                {service.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span
                      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${theme.accent}26` }}
                    >
                      <Check className="h-3.5 w-3.5" style={{ color: theme.accent }} aria-hidden="true" />
                    </span>
                    <span className="text-base text-[#1d2735]">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {details && (
        <>
          {/* How we work */}
          <section className="bg-[#fafbfc] py-10 lg:py-14">
            <div className="mx-auto max-w-6xl px-6 lg:px-8">
              <span className="text-sm font-bold uppercase tracking-[0.2em]" style={{ color: theme.text ?? theme.accent }}>
                How We Work
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#1d2735] sm:text-3xl">
                Our {service.title} Process
              </h2>
              <ol className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {details.process.map((step, i) => (
                  <li key={step.title} className="rounded-xl border border-[#e7e9ee] bg-white p-6">
                    <span className="text-sm font-bold" style={{ color: theme.text ?? theme.accent }}>
                      Step {i + 1}
                    </span>
                    <h3 className="mt-2 text-base font-semibold text-[#1d2735]">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#54607a]">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Deliverables + stack */}
          <section className="bg-white py-10 lg:py-14">
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[#1d2735]">What You Get</h2>
                <ul className="mt-6 flex flex-col gap-3">
                  {details.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                        style={{ backgroundColor: `${theme.accent}26` }}
                      >
                        <Check className="h-3.5 w-3.5" style={{ color: theme.accent }} aria-hidden="true" />
                      </span>
                      <span className="text-base text-[#1d2735]">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[#1d2735]">Technology We Use</h2>
                <ul className="mt-6 flex flex-wrap gap-2.5">
                  {details.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full border border-[#e7e9ee] bg-[#fafbfc] px-4 py-1.5 text-sm font-medium text-[#1d2735]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm leading-relaxed text-[#54607a]">
                  Tools serve the project, not the other way around — recommendations always come
                  with the reasoning, and we work within your existing stack where it makes sense.
                </p>
              </div>
            </div>
          </section>

          {/* FAQs — on-page content only; deliberately no FAQPage schema
              (Google restricts FAQ rich results to gov/health sites). */}
          <section className="bg-[#fafbfc] py-10 lg:py-14">
            <div className="mx-auto max-w-3xl px-6 lg:px-8">
              <h2 className="text-2xl font-bold tracking-tight text-[#1d2735] sm:text-3xl">
                {service.title} — Common Questions
              </h2>
              <FaqSection faqs={details.faqs} />
            </div>
          </section>

          {/* Further reading — resolves slugs from service-details against the
              article data so a renamed/removed post drops out instead of 404ing
              (also guarded by src/test/article-links.test.ts). */}
          {details.relatedReading?.length > 0 && (
            <section className="bg-white py-10 lg:py-14">
              <div className="mx-auto max-w-3xl px-6 lg:px-8">
                <h2 className="text-2xl font-bold tracking-tight text-[#1d2735] sm:text-3xl">
                  Further Reading
                </h2>
                <ul className="mt-6 flex flex-col gap-3">
                  {details.relatedReading
                    .map((slug) => getArticleBySlug(slug))
                    .filter(Boolean)
                    .map((article) => (
                      <li key={article.slug}>
                        <Link
                          href={`/blog/${article.slug}`}
                          className="text-base font-medium text-[#1d2735] underline decoration-[#e7e9ee] underline-offset-4 transition-colors hover:text-[#f96706] hover:decoration-[#f96706]"
                        >
                          {article.title}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            </section>
          )}
        </>
      )}

      {/* The service pages are the highest buyer-intent pages on the site;
          they previously ended without any way to start a conversation. */}
      <ContactCTA
        heading={`Planning a ${service.title} project?`}
        description="Share what you're building. Within one business day you get a reply from an engineer — not a sales script — with next steps and a realistic estimate range."
        buttonLabel="Get a free estimate"
        buttonHref={`/contact?service=${service.slug}#contact-form`}
      />

      <OtherServices excludeSlug={service.slug} />
    </>
  );
}
