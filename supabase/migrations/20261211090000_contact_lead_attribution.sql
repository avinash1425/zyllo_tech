-- Lead qualification + attribution on contact enquiries.
-- budget was previously appended to the message text; lead_source is the
-- coarse channel (organic_search, ai_assistant, paid_search, referral, ...)
-- and attribution holds the session's landing page, referrer host, UTM tags
-- and click IDs, captured client-side by src/lib/attribution.js.
alter table public.contact_submissions
  add column if not exists budget text,
  add column if not exists lead_source text,
  add column if not exists attribution jsonb;

create index if not exists contact_submissions_lead_source_idx
  on public.contact_submissions (lead_source);
