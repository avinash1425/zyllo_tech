# Blog drafts (SEO / AEO)

Drafts for the admin blog editor (Admin > Blog > New post). They are NOT live.
Read and edit each one before publishing: they speak for the company.

For each file: paste the "Title", "Slug", "Category" and "Excerpt" lines into those fields,
and everything under the `---` line into Content. The site now renders `## headings`,
`- bullets`, `1. numbered items`, `**bold**` and `[links](/contact)` in post content.

1. `00-update-existing-custom-software-post.md`: replacement content for the live post
   "Why Every Business Needs a Custom Software Solution in 2026". It removes the stray
   "Content" line and repeated title at the top and turns its section names into real headings.
2. `01-how-to-choose-a-software-development-company.md`
3. `02-what-happens-in-a-discovery-phase.md`
4. `03-website-vs-web-application.md`

Not drafted, because they need real numbers only you have:
- How much does custom software development cost in India? (your price ranges)
- How long does it take to build a mobile app? (your real stage durations)

Publish about one post a month rather than all at once. After a post is published, the
prerendered HTML only picks it up on the next build: push + Publish in Lovable, then run
`node scripts/indexnow.mjs`.
