import { expect, test } from "@playwright/test";

test("home quick preview prefills calculator and computes differentiated estimates", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/BuildWise/);
  await expect(page.getByText("₹ 64,35,000")).toBeVisible();

  await page.locator("#hero-type").click();
  await page.getByRole("option", { name: "Commercial" }).click();
  await expect(page.getByText("₹ 80,43,750")).toBeVisible();

  await page.locator("#hero-area").focus();
  await page.keyboard.press("ArrowUp");
  await expect(page.locator("#hero-area")).toHaveValue("1550");
  await expect(page.getByText("₹ 83,11,875")).toBeVisible();

  await page.getByRole("link", { name: /Full BOQ/i }).click();
  await expect(page).toHaveURL(/\/calculator\?/);
  await expect(page.getByText("₹ 83,11,875")).toBeVisible();
  await expect(page.getByText("Side-by-Side Quality Tier Comparison")).toBeVisible();
});

test("calculator inline validation, projects filter, gallery lightbox, contact validation, and 404 route", async ({
  page,
}) => {
  await page.goto("/calculator");
  await page.getByRole("button", { name: "Calculate Estimate" }).click();
  await expect(
    page.getByText("Please enter a valid built-up area in sq.ft.")
  ).toBeVisible();

  await page.goto("/projects");
  await page.getByRole("button", { name: "Commercial", exact: true }).click();
  await expect(page.getByText("Bistupur Commercial Plaza")).toBeVisible();
  await expect(page.getByText("Kanke Modern Duplex Villa")).toHaveCount(0);

  await page.goto("/gallery");
  await page.getByText("Kanke Modern Duplex Villa").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.goto("/contact");
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(
    page.getByText("Name must be at least 2 characters.")
  ).toBeVisible();

  await page.goto("/does-not-exist");
  await expect(page.getByRole("heading", { name: "Page Not Found" })).toBeVisible();
});

test("AI Scope & Budget Advisor parses brief, flags budget overage, and applies scenario", async ({
  page,
}) => {
  await page.goto("/calculator");
  await page
    .locator("#advisor-brief")
    .fill("1800 sq ft G+1 duplex villa in Ranchi within 65 lakh");
  await page.getByRole("button", { name: "Analyze & Optimize" }).click();

  await expect(page.getByText(/Over Target by ₹/)).toBeVisible();
  await expect(page.getByText("Verified Optimization Scenarios")).toBeVisible();
  await expect(page.getByText("₹ 86,48,640").first()).toBeVisible();

  await page.getByRole("button", { name: "Apply Scenario" }).first().click();
  await expect(
    page.getByText("Switch finishes from Standard to Basic").first()
  ).toBeVisible();
  await expect(page.getByText("₹ 70,76,160").first()).toBeVisible();
});

test("theme switcher toggles Light, Dark, and System modes with reload persistence", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");

  const html = page.locator("html");
  await expect(
    page.getByRole("button", { name: "System theme" })
  ).toHaveAttribute("aria-pressed", "true");
  await expect(html).not.toHaveClass(/dark/);

  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(html).toHaveClass(/dark/);
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(17, 16, 15)"
  );

  await page.reload();
  await expect(html).toHaveClass(/dark/);

  await page.getByRole("button", { name: "Light theme" }).click();
  await expect(html).not.toHaveClass(/dark/);
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(250, 249, 245)"
  );

  await page.getByRole("button", { name: "System theme" }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html).toHaveClass(/dark/);
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(17, 16, 15)"
  );
});

test("login retry button rechecks API and advisor surfaces non-unavailable server errors", async ({
  page,
}) => {
  let meCalls = 0;
  await page.route("**/api/auth/me", async (route) => {
    meCalls += 1;
    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "Service unavailable" }),
    });
  });

  await page.goto("/login");
  await expect(page.getByText(/Cloud API is currently offline/i)).toBeVisible();
  const beforeRetry = meCalls;
  await page.getByRole("button", { name: "Retry connection" }).click();
  await expect.poll(() => meCalls).toBeGreaterThan(beforeRetry);

  await page.route("**/api/advisor/analyze", async (route) => {
    await route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ error: "Advisor overloaded" }),
    });
  });

  await page.goto("/calculator");
  await page
    .locator("#advisor-brief")
    .fill("1500 sq ft residential house in Ranchi");
  await page.getByRole("button", { name: "Analyze & Optimize" }).click();
  await expect(page.getByRole("alert")).toContainText("Advisor overloaded");
});
