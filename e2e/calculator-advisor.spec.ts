import { expect, test } from "@playwright/test";

// Runs completely offline against `vite preview`; every /api/* call is mocked via page.route.
test("calculator validation errors and happy-path BOQ render", async ({
  page,
}) => {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: "Unauthorized" }),
    })
  );

  await page.goto("/calculator");

  await page.getByRole("button", { name: "Calculate Estimate" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Please enter a valid built-up area in sq.ft."
  );

  await page.locator("#calc-area").fill("1500");
  await page.locator("#calc-rate").fill("100");
  await page.getByRole("button", { name: "Calculate Estimate" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Custom rate must be at least ₹500/sq.ft."
  );

  await page.locator("#calc-rate").fill("");
  await page.getByRole("button", { name: "Calculate Estimate" }).click();
  await expect(page.getByText("Estimated Project Cost")).toBeVisible();
  await expect(page.getByText("₹ 33,00,000").first()).toBeVisible();
  await expect(
    page.getByText("Bill of Quantities (Material Breakdown)")
  ).toBeVisible();
  await expect(
    page.getByText("Side-by-Side Quality Tier Comparison")
  ).toBeVisible();
});

test("advisor shows validation error, loading state, failure alert, and happy-path AI response", async ({
  page,
}) => {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: "Unauthorized" }),
    })
  );

  await page.goto("/calculator");

  // Empty submit validation error
  await page.getByRole("button", { name: "Analyze & Optimize" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Enter a project description below or calculate an estimate first."
  );

  // Delayed 500 response exercises loading state and error message branch
  let releaseError!: () => void;
  const errorGate = new Promise<void>((resolve) => {
    releaseError = resolve;
  });

  await page.route("**/api/advisor/analyze", async (route) => {
    await errorGate;
    await route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ error: "Advisor temporarily unavailable" }),
    });
  });

  await page
    .locator("#advisor-brief")
    .fill("1800 sq ft G+1 duplex villa in Ranchi within 65 lakh");
  await page.getByRole("button", { name: "Analyze & Optimize" }).click();

  const loadingBtn = page.getByRole("button", { name: "Analyzing..." });
  await expect(loadingBtn).toBeVisible();
  await expect(loadingBtn).toBeDisabled();

  releaseError();
  await expect(page.getByRole("alert")).toContainText(
    "Advisor temporarily unavailable"
  );
  await expect(
    page.getByRole("button", { name: "Analyze & Optimize" })
  ).toBeEnabled();

  // Happy-path mocked AI + deterministic response
  await page.unroute("**/api/advisor/analyze");
  await page.route("**/api/advisor/analyze", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        mode: "ai+deterministic",
        parsedBrief: {
          input: {
            area: 1500,
            type: "Residential",
            quality: "Standard",
            locationTier: "Tier 2 (City)",
            floors: 1,
            includeContingency: false,
          },
          targetBudgetInr: 4000000,
          extractedFields: ["1500 sq.ft", "Residential", "Standard"],
          assumptions: ["Location defaulted to Tier 2 (City)."],
        },
        estimate: {
          area: 1500,
          totalArea: 1500,
          floors: 1,
          type: "Residential",
          quality: "Standard",
          locationTier: "Tier 2 (City)",
          includeContingency: false,
          isCustomRate: false,
          effectiveRatePerSqft: 2200,
          baseCost: 3300000,
          contingencyCost: 0,
          totalCost: 3300000,
          duration: "8 - 12 Months",
          materials: { cement: 600, steel: 6000, bricks: 12000, sand: 2700, aggregate: 2250 },
          costBreakdown: { materials: 1815000, labour: 825000, finishing: 495000, mepAndMisc: 165000, contingency: 0 },
          boqItems: [],
          tierComparison: [],
        },
        advisory: {
          budgetStatus: "within",
          targetBudgetInr: 4000000,
          deltaFromBudgetInr: -700000,
          summary: "Mocked estimate sits comfortably inside your ₹40L budget.",
          topDrivers: ["Steel (₹ 4,20,000)", "Cement (₹ 2,52,000)"],
          recommendations: [],
          limitations: ["Indicative rates only."],
        },
        narrative: "- Your scope fits within target with headroom for approvals.",
      }),
    })
  );

  await page.getByRole("button", { name: "Analyze & Optimize" }).click();
  await expect(page.getByText("AI Narrative + Deterministic BOQ")).toBeVisible();
  await expect(
    page.getByText("Your scope fits within target with headroom for approvals.")
  ).toBeVisible();
  await expect(page.getByText("Within Budget")).toBeVisible();
});

test("dashboard handles empty project list and empty cloud estimates state", async ({
  page,
}) => {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: { id: "u1", name: "Alice Builder", email: "alice@example.com" },
      }),
    })
  );
  await page.route("**/api/projects", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ projects: [] }),
    })
  );
  await page.route("**/api/estimates", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ estimates: [] }),
    })
  );

  await page.goto("/dashboard");
  await expect(page.getByText("Alice Builder's Workspace")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "All Estimates" })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "No Cloud Estimates Yet" })
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Delete project/i })).toHaveCount(
    0
  );
});

test("calculator and advisor expose accessible labels, aria-invalid, describedby, and Select activedescendant", async ({
  page,
}) => {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: "Unauthorized" }),
    })
  );

  await page.goto("/calculator");

  // Advisor section uses labelled heading and links error via aria-describedby
  await expect(
    page.getByRole("region", { name: "AI Scope & Budget Advisor" })
  ).toBeVisible();
  await page.getByRole("button", { name: "Analyze & Optimize" }).click();
  await expect(page.locator("#advisor-brief")).toHaveAttribute(
    "aria-invalid",
    "true"
  );
  await expect(page.locator("#advisor-brief")).toHaveAttribute(
    "aria-describedby",
    "advisor-error"
  );

  // Calculator area links validation error via aria-invalid and aria-describedby
  await page.getByRole("button", { name: "Calculate Estimate" }).click();
  await expect(page.locator("#calc-area")).toHaveAttribute(
    "aria-invalid",
    "true"
  );
  await expect(page.locator("#calc-area")).toHaveAttribute(
    "aria-describedby",
    "calc-area-error"
  );

  // Custom Select updates aria-activedescendant during ArrowDown keyboard navigation
  const typeCombo = page.locator("#calc-type");
  await typeCombo.focus();
  await page.keyboard.press("ArrowDown");
  const activeId = await typeCombo.getAttribute("aria-activedescendant");
  expect(activeId).toBeTruthy();
  await page.keyboard.press("ArrowDown");
  const nextActiveId = await typeCombo.getAttribute("aria-activedescendant");
  expect(nextActiveId).toBeTruthy();
  expect(nextActiveId).not.toBe(activeId);
  await page.keyboard.press("Escape");

  // Result region and BOQ table caption/column headers render properly
  await page.locator("#calc-area").fill("1500");
  await page.getByRole("button", { name: "Calculate Estimate" }).click();
  await expect(
    page.getByRole("region", { name: "Estimate summary and Bill of Quantities" })
  ).toBeVisible();
  await expect(
    page.getByRole("table", { name: "Bill of quantities material breakdown" })
  ).toBeVisible();
});

test("calculator tier switch, contingency toggle, and custom rate override update BOQ totals", async ({
  page,
}) => {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: "Unauthorized" }),
    })
  );

  await page.goto("/calculator");
  await page.locator("#calc-area").fill("1500");

  // Switch quality tier Standard -> Premium
  await page.locator("#calc-quality").click();
  await page.getByRole("option", { name: "Premium" }).click();
  await page.getByRole("button", { name: "Calculate Estimate" }).click();
  await expect(page.getByText("₹ 42,00,000").first()).toBeVisible();
  await expect(page.getByText("₹ 2,800 / sq.ft").first()).toBeVisible();

  // Enable 5% contingency buffer
  await page.locator("#calc-contingency").check();
  await page.getByRole("button", { name: "Calculate Estimate" }).click();
  await expect(page.getByText("₹ 44,10,000").first()).toBeVisible();
  await expect(page.getByText(/5% Contingency: ₹\s*2,10,000/)).toBeVisible();

  // Apply custom rate override (₹2,500/sq.ft + 5% contingency)
  await page.locator("#calc-rate").fill("2500");
  await page.getByRole("button", { name: "Calculate Estimate" }).click();
  await expect(page.getByText("Custom Rate", { exact: true })).toBeVisible();
  await expect(page.getByText("₹ 39,37,500").first()).toBeVisible();
  await expect(page.getByText("₹ 2,500 / sq.ft").first()).toBeVisible();
});

test("guest save persists estimate in browser localStorage and supports reload and delete", async ({
  page,
}) => {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: "Unauthorized" }),
    })
  );

  await page.goto("/calculator");
  await page.locator("#calc-area").fill("1500");
  await page.getByRole("button", { name: "Calculate Estimate" }).click();
  await expect(page.getByText("₹ 33,00,000").first()).toBeVisible();

  await page.getByRole("button", { name: "Save Estimate" }).click();
  await expect(
    page.getByText("Recent Saved Estimates (Browser)")
  ).toBeVisible();

  // Survives full page reload via localStorage
  await page.reload();
  await expect(
    page.getByText("Recent Saved Estimates (Browser)")
  ).toBeVisible();
  await expect(page.getByText(/₹\s*33,00,000/).first()).toBeVisible();

  // Deleting removes the saved entry from the UI
  await page.getByRole("button", { name: /^Delete / }).first().click();
  await expect(
    page.getByText("Recent Saved Estimates (Browser)")
  ).toHaveCount(0);
});

test("advisor surfaces non-JSON 500 error and cloud save surfaces failure toast", async ({
  page,
}) => {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: { id: "u1", name: "Alice Builder", email: "alice@example.com" },
      }),
    })
  );
  await page.route("**/api/projects", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ projects: [] }),
    })
  );
  await page.route("**/api/estimates", (route) => {
    if (route.request().method() === "POST") {
      return route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "Database write failed" }),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ estimates: [] }),
    });
  });
  await page.route("**/api/advisor/analyze", (route) =>
    route.fulfill({
      status: 500,
      contentType: "text/html",
      body: "<html><body>Internal Error</body></html>",
    })
  );

  await page.goto("/calculator");

  // Non-JSON 500 must NOT silently fall back to offline deterministic mode
  await page
    .locator("#advisor-brief")
    .fill("1500 sq ft residential house in Ranchi");
  await page.getByRole("button", { name: "Analyze & Optimize" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Server returned an unexpected response (500)."
  );

  // Cloud save failure shows error toast without clearing the computed result
  await page.locator("#calc-area").fill("1500");
  await page.getByRole("button", { name: "Calculate Estimate" }).click();
  await page.getByRole("button", { name: "Save Estimate to Cloud" }).click();
  await expect(page.getByText("Database write failed")).toBeVisible();
  await expect(page.getByText("₹ 33,00,000").first()).toBeVisible();
});
