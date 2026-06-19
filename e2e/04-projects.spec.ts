import { test, expect } from "@playwright/test";

test.describe("Projects page", () => {
  test("loads without error", async ({ page }) => {
    const response = await page.goto("/projects");
    expect(response?.status()).toBe(200);
  });

  test("shows >= 25 real projects (goal requirement)", async ({ page }) => {
    await page.goto("/projects");
    const projectCards = page.locator('.grid a[href]');
    const count = await projectCards.count();
    expect(count, `Goal requires >= 25 projects. Found: ${count}`).toBeGreaterThanOrEqual(25);
  });

  test("shows project count in header", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.locator("text=/proyectos reales/i")).toBeVisible();
  });

  test("shows source breakdown badges", async ({ page }) => {
    await page.goto("/projects");
    // Should have at least one source badge
    const sourceBadges = page.locator(".flex.flex-wrap.gap-2 span");
    const count = await sourceBadges.count();
    expect(count, "Should show source breakdown badges").toBeGreaterThan(0);
  });

  test("project cards have title, author, and URL", async ({ page }) => {
    await page.goto("/projects");
    const firstCard = page.locator('.grid a').first();
    await expect(firstCard).toBeVisible();

    // Card should contain 'by' text for author
    const cardText = await firstCard.textContent();
    expect(cardText?.includes("by"), "Project card should show author with 'by'").toBe(true);
  });

  test("project cards are real URLs (not placeholder)", async ({ page }) => {
    await page.goto("/projects");
    const firstCard = page.locator('.grid a[target="_blank"]').first();
    const href = await firstCard.getAttribute("href");
    expect(href, "Project URL should be a real URL").toMatch(/^https?:\/\//);
    expect(href?.includes("REPLACE"), "Project URL should not be a placeholder").toBe(false);
  });

  test("project cards link to external sites with target=_blank", async ({ page }) => {
    await page.goto("/projects");
    const cards = page.locator('.grid a[target="_blank"]');
    const count = await cards.count();
    expect(count, "Project cards should have target=_blank").toBeGreaterThan(0);
  });

  test("empty state not shown when projects exist", async ({ page }) => {
    await page.goto("/projects");
    // Should NOT show empty state
    await expect(page.locator("text=sin proyectos todavía")).not.toBeVisible();
  });

  test("no console errors on projects page", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto("/projects");
    await page.waitForLoadState("networkidle");
    expect(errors, `Console errors: ${errors.join(", ")}`).toHaveLength(0);
  });
});
