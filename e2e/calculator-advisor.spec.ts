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
