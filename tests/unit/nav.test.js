import { describe, it, expect } from "vitest";
import { buildNav } from "@/lib/server/nav";

const site = {
  settings: {},
  text: { stories: { title: "Stories", approachTitle: "Our Approach" } },
  menuCategories: [
    { slug: "portraits", name: "Portraits & Families", accent: "terracotta" },
    { slug: "maternity", name: "Maternity & Newborn", accent: "rose" },
    { slug: "events", name: "Events & Concert", accent: "plum" },
    { slug: "strangers", name: "Strangers", subtitle: "Street Portraits" },
  ],
};

describe("main navigation", () => {
  const { nav } = buildNav(site, { approachSlugs: ["how-a-session-is-planned"] });

  it("is Home | Portfolio | Our Approach | Sessions | About | Contact", () => {
    expect(nav.map((n) => n.label)).toEqual(["Home", "Portfolio", "Our Approach", "Sessions", "About", "Contact"]);
    expect(nav.find((n) => n.label === "Our Approach")).toMatchObject({ href: "/stories/approach" });
    expect(nav.some((n) => n.label === "Stories")).toBe(false);
  });

  it("Portfolio menu: Stories, All Portfolios, then categories in saved order", () => {
    const items = nav.find((n) => n.label === "Portfolio").children.filter((c) => !c.divider);
    expect(items.map((c) => c.label)).toEqual(["Stories", "All Portfolios", "Portraits & Families", "Maternity & Newborn", "Events & Concert", "Strangers"]);
    expect(items.map((c) => c.href)).toEqual(["/stories", "/portfolio", "/portfolio/portraits", "/portfolio/maternity", "/portfolio/events", "/strangers"]);
  });

  it("Our Approach pages highlight Our Approach, not Portfolio", () => {
    const portfolio = nav.find((n) => n.label === "Portfolio");
    const approach = nav.find((n) => n.label === "Our Approach");
    expect(portfolio.exclude).toEqual(expect.arrayContaining(["/stories/approach", "/stories/how-a-session-is-planned"]));
    expect(approach.match).toEqual(expect.arrayContaining(["/stories/approach", "/stories/how-a-session-is-planned"]));
  });
});
