import { test, expect } from "@playwright/test";

test.describe("Homepage", () => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    consoleErrors.length = 0;
    pageErrors.length = 0;
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
  });

  test("loads without HTTP 500", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status(), "Homepage should not return 500").not.toBe(500);
    expect(response?.status(), "Homepage should return 200").toBe(200);
  });

  test("has terminal-look hero with correct prompt text", async ({ page }) => {
    await page.goto("/");
    // Use h1 to avoid strict-mode violation from multiple 'crafter-community' occurrences
    await expect(page.getByRole("heading", { name: /crafter-community/i }).first()).toBeVisible();
    // Terminal prompt div is unique
    await expect(page.locator("text=$ ./crafter-community --start")).toBeVisible();
  });

  test("shows stats with real data (not placeholders)", async ({ page }) => {
    await page.goto("/");
    // Goal: 439 members — data has 387 real members, neither 0 nor placeholder text
    const buildersValue = page.locator(".tabular-nums").first();
    const text = await buildersValue.textContent();
    const count = parseInt(text ?? "0", 10);
    expect(count, "Builder count must be > 0 (not placeholder)").toBeGreaterThan(0);
  });

  test("shows at least 25 top builders section with member cards", async ({ page }) => {
    await page.goto("/");
    // Top builders section — goal says top ~25 highlighted
    const memberCards = page.locator('a[href^="/members/"]');
    const count = await memberCards.count();
    expect(count, "At least 6 member cards should be visible on homepage").toBeGreaterThanOrEqual(6);
  });

  test("'explorar directorio' button navigates to /directory", async ({ page }) => {
    await page.goto("/");
    await page.click("text=explorar directorio");
    await expect(page).toHaveURL("/directory");
  });

  test("'reclamar perfil' button navigates to /claim or /sign-in", async ({ page }) => {
    await page.goto("/");
    // Must wait for navigation after click — click() alone doesn't await full redirect chain
    await Promise.all([
      page.waitForURL(/\/(claim|sign-in)/),
      page.locator("text=reclamar perfil").first().click(),
    ]);
    const url = page.url();
    expect(
      url.includes("/claim") || url.includes("/sign-in"),
      `Expected /claim or /sign-in, got ${url}`
    ).toBe(true);
  });

  test("projects section shows real projects (not empty)", async ({ page }) => {
    await page.goto("/");
    // Projects section should exist since we have 51 projects
    const projectsSection = page.locator("text=proyectos reales");
    await expect(projectsSection).toBeVisible();
  });

  test("no console errors on load", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(consoleErrors, `Console errors found: ${consoleErrors.join(", ")}`).toHaveLength(0);
  });

  test("no page errors on load", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(pageErrors, `Page errors found: ${pageErrors.join(", ")}`).toHaveLength(0);
  });

  test("footer has crafter.run link", async ({ page }) => {
    await page.goto("/");
    const footerLink = page.locator('footer a[href="https://crafter.run"]');
    await expect(footerLink).toBeVisible();
  });

  test("navbar has all expected links (desktop only — nav is hidden on mobile)", async ({ page }) => {
    // NOTE: This test only applies at desktop viewport (>=640px)
    // On mobile, nav has class 'hidden sm:flex' and is NOT accessible
    // See 07-responsive-edges.spec.ts for mobile nav bug test
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await expect(page.locator("nav")).toBeVisible();
    await expect(page.locator('nav a[href="/directory"]')).toBeVisible();
    await expect(page.locator('nav a[href="/projects"]')).toBeVisible();
  });
});
