import { Helmet } from "react-helmet-async";
import { SITE_URL, LEGAL_NAME, OG_IMAGE_PATH } from "@/lib/site-config";

// schema.org JobPosting requires employmentType from a fixed enum, but
// employment_type in job_postings is a free-text admin field (see
// admin/careers/CareersManager.js — plain <input type="text">). Map the
// common values an admin would actually type; anything unrecognized falls
// back to FULL_TIME rather than emitting an invalid enum value.
const EMPLOYMENT_TYPE_MAP = {
  "full-time": "FULL_TIME",
  fulltime: "FULL_TIME",
  "part-time": "PART_TIME",
  parttime: "PART_TIME",
  contract: "CONTRACTOR",
  contractor: "CONTRACTOR",
  intern: "INTERN",
  internship: "INTERN",
  temporary: "TEMPORARY",
  temp: "TEMPORARY",
  volunteer: "VOLUNTEER",
  "per diem": "PER_DIEM",
};

function toSchemaEmploymentType(raw) {
  const key = (raw || "").trim().toLowerCase();
  return EMPLOYMENT_TYPE_MAP[key] || "FULL_TIME";
}

// A role titled "... Intern ..." is an internship even when its type field
// says Full-time (e.g. a full-time internship): list both.
function employmentTypes(job) {
  const type = toSchemaEmploymentType(job.employment_type);
  if (type !== "INTERN" && /\bintern(ship)?\b/i.test(job.title || "")) return [type, "INTERN"];
  return type;
}

// Google for Jobs requires a validThrough date or treats the posting as
// stale after ~30 days. job_postings has no explicit expiry column, so
// this uses a rolling 90-day window from created_at as a reasonable
// stand-in — long enough that an actively "open" posting won't be flagged
// expired, short enough that a forgotten posting eventually ages out of
// rich results instead of showing indefinitely.
function getValidThrough(createdAt) {
  const posted = createdAt ? new Date(createdAt) : new Date();
  const validThrough = new Date(posted);
  validThrough.setDate(validThrough.getDate() + 90);
  return validThrough.toISOString();
}

// job.location is free text such as "Work From Office (Guntur)" or "Remote".
// Google for Jobs needs a structured address with a country, so on-site roles
// get the Guntur office address (the only office) and remote roles are marked
// TELECOMMUTE, open to applicants in India.
const OFFICE_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress:
    "R V Plaza, Door No. 134-77/1, 3rd Floor, Gayathri Nagar, Phase-2, Mahatma Gandhi Inner Ring Road",
  addressLocality: "Guntur",
  addressRegion: "Andhra Pradesh",
  postalCode: "522034",
  addressCountry: "IN",
};

function locationFields(rawLocation) {
  const loc = (rawLocation || "").toLowerCase();
  const remote = /remote|work from home|wfh/.test(loc);
  const onsite = !remote || /hybrid|office|guntur/.test(loc);
  const fields = {};
  if (onsite) fields.jobLocation = { "@type": "Place", address: OFFICE_ADDRESS };
  if (remote) {
    fields.jobLocationType = "TELECOMMUTE";
    fields.applicantLocationRequirements = { "@type": "Country", name: "India" };
  }
  return fields;
}

export default function JobPostingJsonLd({ job }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description || `${job.title} at ${LEGAL_NAME}.`,
    datePosted: job.created_at || undefined,
    validThrough: getValidThrough(job.created_at),
    employmentType: employmentTypes(job),
    hiringOrganization: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: LEGAL_NAME,
      sameAs: SITE_URL,
      logo: `${SITE_URL}${OG_IMAGE_PATH}`,
    },
    ...locationFields(job.location),
    url: `${SITE_URL}/careers/${job.id}`,
    directApply: true,
  };

  return (
    <Helmet defer={false}>
      <script type="application/ld+json">{JSON.stringify(data)}</script>
    </Helmet>
  );
}
