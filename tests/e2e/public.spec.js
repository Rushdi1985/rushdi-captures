import { test, expect } from "@playwright/test";
import { isolateNetwork } from "./helpers";

test.beforeEach(async ({ context }) => {
  await isolateNetwork(context);
});

test("homepage shows real content only, in the intended order", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Rushdi");
  const html = await page.content();
  expect(html).not.toContain("picsum.photos");
  expect(html).not.toContain("[MOCK]");
  const sections = await page.locator("main h2").allTextContents();
  expect(sections.join("|")).toMatch(/Recent work.*Selected work.*Strangers.*Photography sessions.*How a session comes together/s);
});

test("main navigation dropdowns work with the keyboard", async ({ page }) => {
  await page.goto("/about");
  const portfolio = page.getByRole("button", { name: "Portfolio" });
  await portfolio.focus();
  await page.keyboard.press("Enter");
  await expect(portfolio).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: /Maternity & Newborn/ }).first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(portfolio).toHaveAttribute("aria-expanded", "false");
});

test("navigation: Home | Portfolio | Our Approach | Sessions | About | Contact", async ({ page }) => {
  await page.goto("/");
  const top = page.locator('header nav[aria-label="Main"] > ul > li');
  await expect(top).toHaveText([/^Home$/, /^Portfolio/, /^Our Approach$/, /^Sessions$/, /^About$/, /^Contact$/]);
  const portfolio = page.getByRole("button", { name: "Portfolio" });
  await portfolio.click();
  const menu = page.locator("#menu-portfolio a");
  const labels = (await menu.allTextContents()).map((t) => t.trim());
  expect(labels[0]).toMatch(/^Stories/);
  expect(labels[1]).toBe("All Portfolios");
  expect(labels.slice(2, 6)).toEqual(["Portraits & Families", "Maternity & Newborn", "Events & Concert", "Nature & Documentary"]);
  await page.locator("#menu-portfolio").getByRole("link", { name: /^Stories/ }).click();
  await expect(page).toHaveURL(/\/stories$/);
  await expect(page.getByRole("button", { name: "Portfolio" })).toHaveClass(/active/);
  await page.locator('header nav[aria-label="Main"]').getByRole("link", { name: "Our Approach" }).click();
  await expect(page).toHaveURL(/\/stories\/approach$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Our Approach/);
  await expect(page.locator('header nav[aria-label="Main"]').getByRole("link", { name: "Our Approach" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("button", { name: "Portfolio" })).not.toHaveClass(/active/);
});

test("mobile menu has the same structure", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Menu" });
  await expect(dialog.locator("> ul > li")).toHaveText([/Home/, /Portfolio/, /Our Approach/, /Sessions/, /About/, /Contact/]);
  await dialog.getByRole("button", { name: /Portfolio/ }).click();
  const sub = (await dialog.locator("ul li a").allTextContents()).map((t) => t.trim()).filter(Boolean);
  expect(sub.slice(1, 3)).toEqual(["Stories", "All Portfolios"]);
  await dialog.getByRole("link", { name: "Our Approach" }).click();
  await expect(page).toHaveURL(/\/stories\/approach$/);
});

test("mobile menu opens, navigates and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Menu" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: /Portfolio/ }).click();
  await dialog.getByRole("link", { name: /Portraits & Families/ }).click();
  await expect(page).toHaveURL(/\/portfolio\/portraits$/);
  await expect(page.getByRole("dialog", { name: "Menu" })).toHaveCount(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(overflow).toBe(false);
});

test("portfolio → category → gallery → lightbox", async ({ page }) => {
  await page.goto("/portfolio");
  await page.getByRole("link", { name: /Portraits & Families/ }).first().click();
  await expect(page).toHaveURL(/\/portfolio\/portraits$/);
  await page.getByRole("link", { name: /Mini Sessions/ }).first().click();
  await expect(page).toHaveURL(/\/portfolio\/portraits\/mini-sessions$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mini Sessions");
  await page.getByRole("button", { name: /Open photograph 1 of/ }).first().click();
  const viewer = page.locator(".yarl__root");
  await expect(viewer).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".yarl__counter")).toContainText("2");
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
});

test("old gallery addresses redirect to the new ones", async ({ request }) => {
  const r1 = await request.get("/galleries", { maxRedirects: 0 });
  expect(r1.status()).toBe(308);
  expect(r1.headers().location).toContain("/portfolio");
  const r2 = await request.get("/galleries/g1", { maxRedirects: 0 });
  expect(r2.headers().location).toContain("/portfolio/portraits/mini-sessions");
  const r3 = await request.get("/portfolio/landscape", { maxRedirects: 0 });
  expect(r3.headers().location).toContain("/portfolio/nature-documentary");
});

test("uncategorised galleries stay visible under More work", async ({ page }) => {
  await page.goto("/portfolio");
  await expect(page.getByRole("heading", { name: "More work" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Wedding-Couple-Engagements/ })).toBeVisible();
});

test("Strangers project page shows the portraits", async ({ page }) => {
  await page.goto("/strangers");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Strangers/);
  expect(await page.getByRole("button", { name: /Open photograph/ }).count()).toBeGreaterThan(0);
});

test("stories: published visible, drafts hidden (except owner preview)", async ({ page, request }) => {
  await page.goto("/stories");
  await expect(page.getByText("Moments That Speak").first()).toBeVisible();
  await expect(page.getByText(/unpublished draft/i)).toHaveCount(0);
  expect((await request.get("/stories/unpublished-draft-sample")).status()).toBe(404);
  await page.goto("/stories/moments-that-speak");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Moments That Speak");
  await page.goto("/stories/approach");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Our Approach/);
});

test("session estimator uses only configured prices", async ({ page }) => {
  await page.goto("/sessions/estimator-test-session-sample");
  const total = page.locator("text=Estimated total").locator("..");
  const before = await total.textContent();
  await page.getByRole("checkbox", { name: /Test extra A/ }).check();
  await expect(total).not.toHaveText(before);
  await page.getByRole("button", { name: /More Test extra B/ }).click();
  await expect(page.locator("output")).toHaveText("1");
  await page.goto("/sessions/family-session-sample");
  await expect(page.getByRole("heading", { name: "Request a quote" })).toBeVisible();
});

test("contact form validates, then delivers (mocked email)", async ({ page }) => {
  await page.goto("/contact?type=consultation");
  await expect(page.getByRole("radio", { name: "Book a free consultation" })).toBeChecked();
  await page.getByRole("button", { name: /Send message/ }).click();
  await expect(page.getByText("Please tell me your name.")).toBeVisible();
  await page.getByLabel("Name").fill("Test Visitor");
  await page.getByLabel("Email").fill("visitor@example.com");
  await page.getByLabel("Message").fill("Hello — testing the form.");
  await page.waitForTimeout(2600); // anti-bot minimum time
  await page.getByRole("button", { name: /Send message/ }).click();
  await expect(page.getByRole("status")).toContainText(/nothing was sent/);
});

test("SEO: non-production hosts are never indexable; pages carry structured data", async ({ page, request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Disallow: \//);
  await page.goto("/portfolio/portraits/mini-sessions");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.rushdicaptures.com/portfolio/portraits/mini-sessions");
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join(" ")).toContain('"ImageGallery"');
  expect(ld.join(" ")).toContain('"BreadcrumbList"');
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/portfolio/portraits/mini-sessions");
  expect(sitemap).not.toContain("seed-story");
});

test("content is fully visible for visitors who prefer reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const opacity = await page.locator(".reveal").first().evaluate((el) => getComputedStyle(el).opacity);
  expect(opacity).toBe("1");
});

test("footer keeps its links and shows the Canopus-Lab credit", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer).toContainText("All photographs are protected by copyright.");
  await expect(footer).toContainText("Ottawa, Ontario, Canada");
  await expect(footer.getByRole("link", { name: "Our Approach" })).toBeVisible();
  await expect(footer).toContainText("Crafted with care by Canopus-Lab, LLC");
  const credit = footer.getByRole("link", { name: "Canopus-Lab, LLC" });
  await expect(credit).toHaveAttribute("href", "https://www.canopus-lab.com/");
  await expect(credit).toHaveAttribute("target", "_blank");
  await expect(credit).toHaveAttribute("rel", "noopener noreferrer");
});
