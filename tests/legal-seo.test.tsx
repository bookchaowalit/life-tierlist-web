import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

// Drops the AI training opt-out rule (the first rule, ai-training-opt-out) so the assertions
// below keep checking the site's own robots rules; the opt-out itself is tested at the end.
function stripAiOptOut<T extends { rules?: unknown }>(result: T): T {
  const rules = (Array.isArray(result.rules) ? result.rules : [result.rules]).slice(1);
  return { ...result, rules: rules.length === 1 ? rules[0] : rules } as T;
}


vi.mock("next/font/local", () => ({ default: () => ({ variable: "font-var" }) }));
const { metadata } = await import("@/app/layout");

// Interface coverage (ADR-0015 §1.2, free tool): legal link, status, contact, and SEO basics.
describe("footer and SEO basics", () => {
  it("home ends with a footer linking the hub, privacy, status and contact", () => {
    const html = renderToString(<Home />);
    expect(html).toContain("<footer");
    expect(html).toContain('href="https://bookchaowalit.com/privacy"');
    expect(html).toMatch(/href="https:\/\/bookchaowalit.com\/"[^>]*>bookchaowalit.com<\/a>/);
    expect(html).toContain('href="https://monitor.bookchaowalit.com/"');
    expect(html).toContain('href="mailto:bookchaowalit.work@gmail.com"');
  });

  it("footer privacy section keeps the Sentry error-report disclosure, collapsed under a summary", () => {
    const html = renderToString(<Home />);
    expect(html).toMatch(/<details[^>]*>\s*<summary[^>]*>ความเป็นส่วนตัวและรายงานข้อผิดพลาด<\/summary>/);
    expect(html).toContain("Sentry");
    expect(html).toContain("ไม่ส่งรายการที่คุณจัดอันดับ");
  });

  it("has an Open Graph title, robots.txt and a sitemap", () => {
    expect(metadata.openGraph?.title).toBeTruthy();
    const r = stripAiOptOut(robots());
    expect(r.sitemap).toMatch(/^https:\/\/.+\/sitemap\.xml$/);
    expect(sitemap()[0].url).toMatch(/^https:\/\//);
  });
});

describe("AI training opt-out (ai-training-opt-out)", () => {
  it("puts the training-crawler rule first and leaves search engines and AI assistants out of it", async () => {
    const { default: robotsRoute } = await import("@/app/robots");
    const result = robotsRoute();
    const first = (result.rules as { userAgent?: string | string[]; disallow?: string | string[] }[])[0];
    expect(first.disallow).toBe("/");
    expect(first.userAgent).toEqual(expect.arrayContaining(["GPTBot", "CCBot", "Google-Extended", "Applebot-Extended"]));
    for (const bot of ["Googlebot", "Bingbot", "Applebot", "ChatGPT-User", "OAI-SearchBot", "Claude-User"]) {
      expect(first.userAgent).not.toContain(bot);
    }
  });
});
