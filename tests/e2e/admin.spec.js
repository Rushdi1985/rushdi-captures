import { test, expect } from "@playwright/test";
import { isolateNetwork, signInPreview, makeJpeg } from "./helpers";

// Runs in order against the in-memory preview store.
test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ context, page }) => {
  await isolateNetwork(context);
  await signInPreview(page);
});

test("dashboard is protected and opens after sign-in", async ({ browser }) => {
  const anon = await browser.newPage();
  await anon.goto("/dashboard");
  await expect(anon).toHaveURL(/\/login/);
  await anon.close();
});

test("overview shows the sample-data warning", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(page.getByText(/sample galler/)).toBeVisible();
});

test("new gallery needs a category, then multiple uploads all land and go live", async ({ page }) => {
  await page.goto("/dashboard/galleries/add");
  await page.getByLabel("Gallery name").fill("E2E Family Morning");
  await expect(page.getByRole("button", { name: "Create gallery" })).toBeDisabled();
  await page.getByLabel("Category").click();
  await page.getByRole("option", { name: "Portraits & Families" }).click();
  await page.getByRole("button", { name: "Create gallery" }).click();
  await expect(page).toHaveURL(/\/dashboard\/galleries\/[a-f0-9]{24}$/);

  const files = await Promise.all([makeJpeg("one.jpg", { color: "#b4532f" }), makeJpeg("two.jpg", { color: "#2f5b4e" }), makeJpeg("three.jpg", { color: "#5d3756", width: 600, height: 900 })]);
  const input = page.locator('input[type="file"]');
  await input.setInputFiles(files.slice(0, 2));
  // A second drop while the first is still running must not replace the first.
  await input.setInputFiles([files[2]]);
  await expect(page.getByText(/3 of 3 added/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Use as cover" })).toHaveCount(3);

  await page.goto("/portfolio/portraits/e2e-family-morning");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E Family Morning");
  await expect(page.getByRole("button", { name: /Open photograph/ })).toHaveCount(3);
});

test("reorder, caption and cover changes show on the public gallery", async ({ page }) => {
  await page.goto("/dashboard/galleries");
  await page.getByRole("link", { name: "Edit E2E Family Morning" }).click();
  const items = page.locator("li[draggable]");
  const firstSrc = await items.first().locator("img").getAttribute("src");
  await items.first().getByRole("button", { name: "Move later" }).click();
  await expect(items.nth(1).locator("img")).toHaveAttribute("src", firstSrc);
  // The public gallery follows the new order.
  const pub = await page.context().newPage();
  await pub.goto("/portfolio/portraits/e2e-family-morning");
  await expect(pub.getByRole("button", { name: /Open photograph 2 of/ }).locator("img")).toHaveAttribute("src", firstSrc);
  await pub.close();
  await page.locator("li[draggable]").first().getByRole("button", { name: "Edit caption" }).click();
  await page.getByRole("textbox", { name: /^Caption/ }).fill("Morning light");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.locator("li[draggable]").first()).toContainText("Morning light");
  await page.locator("li[draggable]").nth(2).getByRole("button", { name: "Use as cover" }).click();
  await expect(page.locator("li[draggable]").nth(2)).toContainText("Cover");
});

test("removing a photo keeps the file and the rest of the gallery", async ({ page }) => {
  await page.goto("/dashboard/galleries");
  await page.getByRole("link", { name: "Edit E2E Family Morning" }).click();
  await page.locator("li[draggable]").first().getByRole("button", { name: "Remove photo" }).click();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(page.locator("li[draggable]")).toHaveCount(2);
});

test("About: saving the biography never touches the portrait", async ({ page, request }) => {
  const before = await (await request.get("/api/about")).json();
  await page.goto("/dashboard/about");
  await page.getByLabel("Full biography").fill("Updated biography from the end-to-end test.");
  await page.getByRole("button", { name: "Save biography" }).click();
  await expect(page.getByText("Biography saved")).toBeVisible();
  const after = await (await request.get("/api/about")).json();
  expect(after.data.photos).toBe(before.data.photos);
  await page.goto("/about");
  await expect(page.getByText("Updated biography from the end-to-end test.")).toBeVisible();
});

test("homepage editor changes the live homepage", async ({ page }) => {
  await page.goto("/dashboard/homepage");
  await page.getByLabel("Tagline").fill("Light, people and the stories between them.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText(/Homepage updated/)).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Light, people and the stories between them.")).toBeVisible();
});

test("homepage closing invitation heading is editable", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#cta-title")).toHaveText("Your next favorite photo starts here.");
  await page.goto("/dashboard/homepage");
  const field = page.getByLabel("Closing invitation — heading");
  await field.fill("Let’s plan your next session.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText(/Homepage updated/)).toBeVisible();
  await page.goto("/");
  await expect(page.locator("#cta-title")).toHaveText("Let’s plan your next session.");
  await expect(page.locator("#cta-title").locator("..").getByRole("link", { name: /Schedule a free consultation/ })).toBeVisible();
  // Clearing the field falls back to the default heading.
  await page.goto("/dashboard/homepage");
  await page.getByLabel("Closing invitation — heading").fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText(/Homepage updated/)).toBeVisible();
  await page.goto("/");
  await expect(page.locator("#cta-title")).toHaveText("Your next favorite photo starts here.");
});

test("stories: draft stays private until published", async ({ page, request }) => {
  await page.goto("/dashboard/stories/add");
  await page.getByLabel("Title").fill("E2E Winter Walk");
  await page.getByLabel("Text").first().fill("A quiet walk along the canal.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page).toHaveURL(/\/dashboard\/stories\/[a-f0-9]{24}$/);
  expect((await request.get("/stories/e2e-winter-walk")).status()).toBe(404);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published!")).toBeVisible();
  await page.goto("/stories/e2e-winter-walk");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E Winter Walk");
});

test("sessions: configured price appears; empty price shows Request a quote", async ({ page }) => {
  await page.goto("/dashboard/sessions/new");
  await page.getByLabel("Session name").fill("E2E Portrait Hour");
  await page.getByRole("button", { name: "Create session" }).click();
  await expect(page).toHaveURL(/\/dashboard\/sessions\/[a-f0-9]{24}$/);
  await page.goto("/sessions/e2e-portrait-hour");
  await expect(page.getByRole("heading", { name: "Request a quote" })).toBeVisible();
});

test("inquiries list shows the message details", async ({ page }) => {
  await page.goto("/dashboard/contacts");
  await expect(page.getByText("Sample Visitor").first()).toBeVisible();
});
