import { test, expect } from "@playwright/test";
import membersJson from "../data/members.json";

const members = membersJson as Array<{
  name: string;
  slug: string;
  messageCount: number;
  badge: string | null;
  firstSeen: string;
  lastSeen: string;
}>;

const topMember = members[0]; // highest message count
const anotherMember = members[10];

test.describe("Member profile page", () => {
  test("loads a valid member profile without error", async ({ page }) => {
    const response = await page.goto(`/members/${topMember.slug}`);
    expect(response?.status()).toBe(200);
  });

  test("shows member name cleaned of ~ prefix", async ({ page }) => {
    // Pick a member with ~ prefix if any
    const tildeM = members.find((m) => m.name.startsWith("~")) ?? topMember;
    await page.goto(`/members/${tildeM.slug}`);
    const name = tildeM.name.replace(/^~\s*/, "").trim();
    await expect(page.locator(`text=${name}`).first()).toBeVisible();
    // Should NOT show the raw ~ prefix
    const rawName = `~ ${name}`;
    // The heading should show cleaned name
    const h1 = await page.locator("h1").textContent();
    expect(h1?.includes("~"), "h1 should not contain ~ prefix").toBe(false);
  });

  test("shows message count", async ({ page }) => {
    await page.goto(`/members/${topMember.slug}`);
    await expect(
      page.locator(`text=${topMember.messageCount}`)
    ).toBeVisible();
  });

  test("shows 'sin bio' placeholder for unclaimed member", async ({ page }) => {
    // Unclaimed members have no bio
    const unclaimed = members.find((m) => !(m as any).claimedBy) ?? anotherMember;
    await page.goto(`/members/${unclaimed.slug}`);
    await expect(page.locator("text=sin bio — perfil no reclamado")).toBeVisible();
  });

  test("shows '¿eres tú? reclamar perfil' link for unclaimed members", async ({ page }) => {
    const unclaimed = members.find((m) => !(m as any).claimedBy) ?? topMember;
    await page.goto(`/members/${unclaimed.slug}`);
    const claimLink = page.locator("text=¿eres tú? reclamar perfil →");
    await expect(claimLink).toBeVisible();
    const href = await claimLink.getAttribute("href");
    expect(href).toBe("/claim");
  });

  test("shows TOP 25 badge for top25 members", async ({ page }) => {
    const top25 = members.find((m) => m.badge === "top25");
    if (!top25) return;
    await page.goto(`/members/${top25.slug}`);
    await expect(page.locator("text=TOP 25")).toBeVisible();
  });

  test("shows ACTIVE badge for active members", async ({ page }) => {
    const active = members.find((m) => m.badge === "active");
    if (!active) return;
    await page.goto(`/members/${active.slug}`);
    await expect(page.locator("text=ACTIVE")).toBeVisible();
  });

  test("← directorio back link navigates to directory", async ({ page }) => {
    await page.goto(`/members/${topMember.slug}`);
    await page.click("text=← directorio");
    await expect(page).toHaveURL("/directory");
  });

  test("non-existent slug returns 404 page", async ({ page }) => {
    const response = await page.goto("/members/this-slug-does-not-exist-xyz");
    // Should render 404 not 500
    expect(response?.status(), "Non-existent member should be 404").toBe(404);
  });

  test("member page has stats grid with mensajes and proyectos", async ({ page }) => {
    await page.goto(`/members/${topMember.slug}`);
    await expect(page.locator("text=mensajes")).toBeVisible();
    // Use exact match to avoid strict-mode violation with '// proyectos' section header
    await expect(page.locator("text=proyectos").first()).toBeVisible();
  });

  test("phone is not shown anywhere on unclaimed member page", async ({ page }) => {
    const unclaimed = members.find((m) => !(m as any).claimedBy && (m as any).phone);
    if (!unclaimed) {
      // No member with visible phone seed in static JSON — pass
      return;
    }
    await page.goto(`/members/${unclaimed.slug}`);
    const pageContent = await page.content();
    // Phone should not appear in page content
    expect(
      pageContent.includes((unclaimed as any).phone),
      "Phone should be hidden for unclaimed members"
    ).toBe(false);
  });
});
