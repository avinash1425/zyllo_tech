// Home page FAQ: short, direct answers to the questions people (and answer
// engines) ask first about the company. Every fact here is already stated
// elsewhere on the site (llms.txt, /about, /contact, Organization schema), so
// do not add a claim here that the rest of the site does not make.
// Rendered visibly by Home.jsx and mirrored there in FAQPage structured data.
import { SERVICE_AREA_SUMMARY } from "@/data/service-areas";

export const HOME_FAQS = [
  {
    q: "What does Zyllo Tech do?",
    a: "Zyllo Tech Software Solutions Private Limited builds custom software, web applications, mobile apps and AI solutions. We also offer UI/UX design, cloud solutions, quality assurance, cybersecurity engineering and ongoing maintenance and support.",
  },
  {
    q: "Where is Zyllo Tech based?",
    a: "Zyllo Tech has one office, in Guntur, Andhra Pradesh, India: R V Plaza, Gayathri Nagar Phase-2, Mahatma Gandhi Inner Ring Road, Guntur 522034. Our whole team works from there.",
  },
  {
    q: "Do you work with clients outside Guntur?",
    a: `Yes. ${SERVICE_AREA_SUMMARY} We have no offices in other cities or countries; every project is delivered remotely from Guntur over video calls, shared boards and written updates.`,
  },
  {
    q: "How do I start a project with Zyllo Tech?",
    a: "Use the contact form, email info@zyllotech.com, or call or WhatsApp +91 70757 73680. Tell us briefly what you want to build; you do not need a finished brief. We reply to every enquiry within one business day.",
  },
  {
    q: "Who will I be speaking with?",
    a: "The people who will actually build your product, so your questions get clear, direct answers. The first conversation is about understanding your needs, not a sales pitch.",
  },
];
