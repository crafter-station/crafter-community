import { test, expect } from "@playwright/test";

test.describe("Auth + Claim flow", () => {
  test("/claim redirects to /sign-in when not authenticated", async ({ page }) => {
    const response = await page.goto("/claim");
    const url = page.url();
    // Should redirect to sign-in
    expect(
      url.includes("/sign-in"),
      `Expected redirect to /sign-in from /claim, got: ${url}`
    ).toBe(true);
  });

  test("/me redirects to /sign-in when not authenticated", async ({ page }) => {
    const response = await page.goto("/me");
    const url = page.url();
    expect(
      url.includes("/sign-in"),
      `Expected redirect to /sign-in from /me, got: ${url}`
    ).toBe(true);
  });

  test("/sign-in page loads without error", async ({ page }) => {
    const response = await page.goto("/sign-in");
    expect(response?.status()).toBe(200);
  });

  test("/sign-up page loads without error", async ({ page }) => {
    const response = await page.goto("/sign-up");
    expect(response?.status()).toBe(200);
  });

  test("sign-in page has login UI or fallback message", async ({ page }) => {
    await page.goto("/sign-in");
    const content = await page.content();
    // Should have something visible — not blank
    expect(content.length, "Sign-in page should not be empty").toBeGreaterThan(500);
  });

  test("API /api/claim POST returns 401 when not authenticated", async ({ request }) => {
    const response = await request.post("http://localhost:3000/api/claim", {
      data: { slug: "test-slug" },
    });
    const status = response.status();
    // Without Clerk configured, API routes must guard early and return 401 (not throw 500)
    expect(status, `Unauthenticated claim should return 401, got: ${status}`).toBe(401);
  });

  test("API /api/profile PATCH returns 401 when not authenticated", async ({ request }) => {
    const response = await request.patch("http://localhost:3000/api/profile", {
      data: { slug: "test-slug", bio: "test bio" },
    });
    const status = response.status();
    // Without Clerk configured, API routes must guard early and return 401 (not throw 500)
    expect(status, `Unauthenticated profile update should return 401, got: ${status}`).toBe(401);
  });

  test("API /api/claim POST rejects empty body", async ({ request }) => {
    // Unauthenticated request with empty body — returns 401 (auth check runs first)
    const response = await request.post("http://localhost:3000/api/claim", {
      data: {},
    });
    const status = response.status();
    expect([400, 401], `Should be 400 or 401 for empty body, got: ${status}`).toContain(status);
  });

  test("API /api/members GET responds", async ({ request }) => {
    const response = await request.get("http://localhost:3000/api/members");
    // Should respond (200 or other valid code, but not 500)
    expect(response.status()).not.toBe(500);
  });

  test("navbar shows sign_in link when Clerk not configured", async ({ page }) => {
    await page.goto("/");
    // In local dev without Clerk keys, should show fallback sign_in link
    const signInLink = page.locator('a[href="/sign-in"]');
    await expect(signInLink).toBeVisible();
  });
});
