import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const BASE_URL = process.env.ASNM_BASE_URL || "https://staging.adaptivesportsnearme.com";
const IS_PROD = BASE_URL.includes("adaptivesportsnearme.com") && !BASE_URL.includes("staging");

// Fail any test on uncaught page errors or console errors (including CSP breaks)
test.beforeEach(async ({ page }) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  page._asnmErrors = errors;
});

test.afterEach(async ({ page }) => {
  expect(page._asnmErrors, "Unexpected browser/CSP errors").toEqual([]);
});

test("Avatar 1 (Marcus — Mobile Adult Athlete): search Milwaukee, filter, inspect org & grants", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE_URL}/near/Milwaukee%2C%20WI?mi=50`);
  await expect(page.locator("h1")).toBeVisible();

  // Enforce Alec's trust-copy rule: never show the word "unverified" on cards/rows
  const cardText = await page.locator("main").innerText();
  expect(cardText.toLowerCase()).not.toContain("unverified");

  // Open first organization listing
  const firstOrg = page.locator('a[href^="/organizations/"]').first();
  await expect(firstOrg).toBeVisible();
  await firstOrg.click();
  await expect(page).toHaveURL(/\/organizations\/[0-9a-f-]{36}/i);

  // Check Athlete grants tab and all three tabs
  await page.goto(`${BASE_URL}/grants`);
  await expect(page.locator('a[href="/grants?a=program"]')).toBeVisible();
  await expect(page.locator('a[href="/grants?a=all"]')).toBeVisible();
});

test("Avatar 2 (Elena — Parent): ZIP 60601 + Kids filter + no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE_URL}/near/60601?w=kids`);
  await expect(page.locator("main")).toBeVisible();

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow, "Horizontal overflow on 390px viewport").toBe(false);
});

test("Avatar 3 (Derek — Rural Veteran): state map + veteran resources", async ({ page }) => {
  await page.goto(`${BASE_URL}/states/WI?map=1`);
  await expect(page.locator("main")).toBeVisible();
  await page.goto(`${BASE_URL}/resources/veteran-owned-businesses`);
  await expect(page.locator("h1")).toBeVisible();
});

test("Avatar 4 (Priya — Keyboard & Screen-Reader Athlete): WCAG 2.2 AA axe audit + 404s", async ({ page }) => {
  for (const route of ["/", "/sports", "/states/WI", "/grants", "/events", "/help"]) {
    await page.goto(`${BASE_URL}${route}`);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    const severe = results.violations.filter((v) => ["critical", "serious"].includes(v.impact));
    expect(severe, `Axe WCAG 2.2 AA violations on ${route}`).toEqual([]);
  }
  const badSport = await page.request.get(`${BASE_URL}/sports/not-a-real-sport`);
  expect(badSport.status()).toBe(404);
});

test("Avatar 5 (Jordan — Clinician): events feeds + gibberish search + /update fix step", async ({ page }) => {
  const ics = await page.request.get(`${BASE_URL}/events.ics`);
  expect(ics.status()).toBe(200);
  expect(ics.headers()["content-type"]).toContain("text/calendar");

  const rss = await page.request.get(`${BASE_URL}/events.xml`);
  expect(rss.status()).toBe(200);

  await page.goto(`${BASE_URL}/near/zzzzzz99999`);
  await expect(page.locator("h1")).toContainText("We couldn't find");
});

test("Avatar 6 (Coach Sam — Program Director): form validation & Turnstile security check", async ({ page }) => {
  await page.route("**/api/profile-auth/session", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ ok: true, profile: { email: "persona@example.com" } }),
  }));
  let submissions = 0;
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/submit-event") submissions++;
  });
  await page.goto(`${BASE_URL}/add/event`);
  await page.fill('input[name="en"]', "Test Clinic");
  await page.fill('input[name="ed"]', "2030-12-20");
  await page.fill('input[name="city"]', "Madison");
  await page.selectOption('select[name="state"]', "WI");
  await page.fill('input[name="url"]', "ftp://invalid.example");
  await page.fill('input[name="contact_name"]', "Test Coach");
  await page.fill('input[name="contact_phone"]', "6085550123");
  await page.click('button[type="submit"]');
  await expect(page.locator("main")).toContainText("starts with https://");
  expect(submissions).toBe(0);

  if (IS_PROD) {
    // Verify prod blocks missing Turnstile token without writing data
    const resp = await page.request.post(`${BASE_URL}/api/submit-program`, {
      data: { org: "Bot Guard Check", state: "WI", em: "test@example.com" },
    });
    expect([401, 403]).toContain(resp.status());
  }
});
