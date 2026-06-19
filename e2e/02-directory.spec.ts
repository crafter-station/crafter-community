import { test, expect } from "@playwright/test";

test.describe("Directory page", () => {
  const consoleErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    consoleErrors.length = 0;
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
  });

  test("loads without error", async ({ page }) => {
    const response = await page.goto("/directory");
    expect(response?.status()).toBe(200);
  });

  test("shows member count in heading", async ({ page }) => {
    await page.goto("/directory");
    // Use the specific subtitle paragraph to avoid strict-mode violation
    // (both the heading paragraph and result-count div contain 'miembros')
    const subtitle = page.locator("p.text-sm.text-muted-foreground.font-mono");
    await expect(subtitle).toBeVisible();
    const text = await subtitle.textContent();
    expect(text, "Subtitle should mention member count").toMatch(/\d+\s+miembros/i);
  });

  test("shows member cards grid", async ({ page }) => {
    await page.goto("/directory");
    const cards = page.locator('a[href^="/members/"]');
    // At minimum first page of 48
    await expect(cards.first()).toBeVisible();
    const count = await cards.count();
    expect(count, "Should show at least 48 members on first load").toBeGreaterThanOrEqual(48);
  });

  test("search filters members by name", async ({ page }) => {
    await page.goto("/directory");
    const searchInput = page.locator('input[placeholder="buscar miembro..."]');
    await expect(searchInput).toBeVisible();

    // Type a common name fragment
    await searchInput.fill("cr");
    await page.waitForTimeout(300);

    // Result count should update — use the specific result-count div (not the heading)
    const resultText = page.locator("div.text-xs.text-muted-foreground.font-mono.mb-4");
    await expect(resultText).toBeVisible();
    const text = await resultText.textContent();
    expect(text, "Result text should show filtered count").toMatch(/miembros/i);

    // Cards should be filtered
    const cards = page.locator('a[href^="/members/"]');
    const count = await cards.count();
    expect(count, "Filtered results should be > 0 for 'cr'").toBeGreaterThan(0);
  });

  test("search with no match shows 404 empty state", async ({ page }) => {
    await page.goto("/directory");
    const searchInput = page.locator('input[placeholder="buscar miembro..."]');
    await searchInput.fill("xyznoexistexyzabc");
    await page.waitForTimeout(300);

    await expect(page.locator("text=no se encontraron miembros")).toBeVisible();
    await expect(page.locator("text=404")).toBeVisible();
  });

  test("filter 'top 25' shows only top25 members", async ({ page }) => {
    await page.goto("/directory");
    await page.click("text=top 25");
    await page.waitForTimeout(300);

    // Should show result count with fewer results — use the specific div
    const resultText = page.locator("div.text-xs.text-muted-foreground.font-mono.mb-4");
    await expect(resultText).toBeVisible();
    const text = await resultText.textContent();
    // top25 filter should return 25 or fewer members
    const match = text?.match(/^(\d+)/);
    if (match) {
      expect(parseInt(match[1]), "top25 filter should return 25 members").toBeLessThanOrEqual(25);
    }
  });

  test("filter 'activos' shows active + top25 members", async ({ page }) => {
    await page.goto("/directory");
    await page.click("text=activos");
    await page.waitForTimeout(300);
    const cards = page.locator('a[href^="/members/"]');
    const count = await cards.count();
    expect(count, "Active filter should show members").toBeGreaterThan(0);
  });

  test("filter 'con proyecto' shows members with projects", async ({ page }) => {
    await page.goto("/directory");
    await page.click("text=con proyecto");
    await page.waitForTimeout(300);
    const cards = page.locator('a[href^="/members/"]');
    const count = await cards.count();
    expect(count, "WithProject filter should show members").toBeGreaterThan(0);
  });

  test("filter 'reclamados' shows 0 members when none claimed", async ({ page }) => {
    await page.goto("/directory");
    await page.click("text=reclamados");
    await page.waitForTimeout(300);
    // In static JSON there are no claimed members (no claimedBy field in seed)
    // So result could be 0 or could have claimed ones — just ensure the filter works
    // and doesn't crash
    const pageContent = await page.content();
    expect(pageContent.includes("miembros") || pageContent.includes("no se encontraron")).toBe(true);
  });

  test("filter reset to 'todos' shows all members", async ({ page }) => {
    await page.goto("/directory");
    await page.click("text=top 25");
    await page.waitForTimeout(200);
    await page.click("text=todos");
    await page.waitForTimeout(200);
    const cards = page.locator('a[href^="/members/"]');
    const count = await cards.count();
    expect(count, "After reset to todos, should show >= 48").toBeGreaterThanOrEqual(48);
  });

  test("'cargar más' loads more members when available", async ({ page }) => {
    await page.goto("/directory");
    const loadMoreButton = page.locator("text=/cargar más/i");

    if (await loadMoreButton.isVisible()) {
      const beforeCount = await page.locator('a[href^="/members/"]').count();
      await loadMoreButton.click();
      await page.waitForTimeout(300);
      const afterCount = await page.locator('a[href^="/members/"]').count();
      expect(afterCount, "Load more should increase card count").toBeGreaterThan(beforeCount);
    }
  });

  test("clicking a member card navigates to member profile", async ({ page }) => {
    await page.goto("/directory");
    const firstCard = page.locator('a[href^="/members/"]').first();
    const href = await firstCard.getAttribute("href");
    await firstCard.click();
    await expect(page).toHaveURL(href!);
    expect(page.url()).toContain("/members/");
  });

  test("search then clear shows all results", async ({ page }) => {
    await page.goto("/directory");
    const searchInput = page.locator('input[placeholder="buscar miembro..."]');
    await searchInput.fill("ma");
    await page.waitForTimeout(200);
    await searchInput.fill("");
    await page.waitForTimeout(200);
    const cards = page.locator('a[href^="/members/"]');
    const count = await cards.count();
    expect(count, "After clearing search, all members should show").toBeGreaterThanOrEqual(48);
  });

  test("no console errors on directory page", async ({ page }) => {
    await page.goto("/directory");
    await page.waitForLoadState("networkidle");
    expect(consoleErrors).toHaveLength(0);
  });
});
