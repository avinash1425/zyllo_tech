import { supabase } from "@/integrations/supabase/client";
import { notifyAdmin } from "@/lib/notify";
import { getAttribution } from "@/lib/attribution";

// Ported from the Next.js server action. The contact_submissions RLS policy
// allows public inserts, so this works unchanged from the browser client.
export async function submitContactForm(prevState, formData) {
  const fullName = formData.get("fullName")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim();
  const company = formData.get("company")?.toString().trim();
  const service = formData.get("service")?.toString().trim();
  const budget = formData.get("budget")?.toString().trim();
  const message = formData.get("description")?.toString().trim();

  if (!fullName || !email || !message) {
    return { status: "error", message: "Please fill in your name, email, and project details." };
  }

  // Budget also stays in the message body so it is visible even where the
  // budget column has not been migrated yet.
  const fullMessage = budget ? `${message}\n\n[Budget range: ${budget}]` : message;
  const attribution = getAttribution();
  const leadSource = attribution.channel || "direct";

  const base = {
    full_name: fullName,
    email,
    phone: phone || null,
    company: company || null,
    service: service || null,
    message: fullMessage,
  };

  let { error } = await supabase.from("contact_submissions").insert({
    ...base,
    budget: budget || null,
    lead_source: leadSource,
    attribution,
  });

  // Never lose a lead to schema drift: if the attribution migration has not
  // been applied to this database yet, retry with the original columns.
  if (error && /column|schema cache|PGRST204|42703/i.test(`${error.code} ${error.message}`)) {
    console.warn("Lead attribution columns missing; saving without them:", error.message);
    ({ error } = await supabase.from("contact_submissions").insert(base));
  }

  if (error) {
    console.error("Failed to save contact submission:", error.message);
    return {
      status: "error",
      message: "Something went wrong sending your message. Please try again.",
    };
  }

  notifyAdmin("contact", {
    full_name: fullName,
    email,
    phone,
    company,
    service,
    budget,
    lead_source: leadSource,
    landing_page: attribution.landing_page,
    conversion_page: attribution.conversion_page,
    referrer: attribution.referrer_host,
    campaign: [attribution.utm_source, attribution.utm_medium, attribution.utm_campaign, attribution.utm_term]
      .filter(Boolean)
      .join(" / "),
    message: fullMessage,
  });
  import("@/lib/analytics").then(({ trackEvent }) =>
    trackEvent("generate_lead", {
      lead_type: "contact_form",
      service: service || "(none)",
      budget: budget || "(none)",
      lead_source: leadSource,
    }),
  );

  return { status: "success", message: "Thanks — we've got your message." };
}
