import { describe, expect, it } from "vitest";
import { deriveChannel } from "@/lib/attribution";

describe("deriveChannel", () => {
  it("classifies paid clicks before anything else", () => {
    expect(deriveChannel({ gclid: "x", referrer_host: "www.google.com" })).toBe("paid_search");
    expect(deriveChannel({ utm_source: "google", utm_medium: "cpc" })).toBe("paid_search");
    expect(deriveChannel({ li_fat_id: "x" })).toBe("paid_social");
  });

  it("separates AI assistants from search engines", () => {
    expect(deriveChannel({ referrer_host: "chatgpt.com" })).toBe("ai_assistant");
    expect(deriveChannel({ referrer_host: "www.perplexity.ai" })).toBe("ai_assistant");
    expect(deriveChannel({ referrer_host: "gemini.google.com" })).toBe("ai_assistant");
    expect(deriveChannel({ utm_source: "chatgpt.com" })).toBe("ai_assistant");
    expect(deriveChannel({ referrer_host: "www.google.co.in" })).toBe("organic_search");
    expect(deriveChannel({ referrer_host: "www.bing.com" })).toBe("organic_search");
  });

  it("falls back to utm, social, referral, direct", () => {
    expect(deriveChannel({ utm_source: "clutch", utm_medium: "profile" })).toBe("clutch / profile");
    expect(deriveChannel({ referrer_host: "www.linkedin.com" })).toBe("social");
    expect(deriveChannel({ referrer_host: "clutch.co" })).toBe("referral");
    expect(deriveChannel({})).toBe("direct");
  });
});
