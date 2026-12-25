import { expect, test } from "@playwright/test";
import { calculateEstimate } from "../shared/estimator";

// Written for deferred browser verification once the browser lane is free.
test("dashboard compares two saved cloud estimates side by side and swaps A/B", async ({
  page,
}) => {
  const estA = calculateEstimate({
    area: 1500,
    type: "Residential",
    quality: "Standard",
    locationTier: "Tier 2 (City)",
    floors: 1,
    includeContingency: false,
  });
  const estB = calculateEstimate({
    area: 1500,
    type: "Residential",
    quality: "Premium",
    locationTier: "Tier 2 (City)",
    floors: 1,
    includeContingency: true,
  });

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
      body: JSON.stringify({
        projects: [
          {
            _id: "p1",
            name: "Kanke Plot",
            location: "Ranchi",
            description: "",
            constructionType: "Residential",
            createdAt: "2026-12-20T00:00:00.000Z",
            updatedAt: "2026-12-20T00:00:00.000Z",
          },
        ],
      }),
    })
  );
  await page.route("**/api/estimates", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        estimates: [
          {
            _id: "e1",
            label: "Standard Plan",
            project: { _id: "p1", name: "Kanke Plot", constructionType: "Residential" },
            rateVersion: "v1",
            input: {
              area: 1500,
              type: "Residential",
              quality: "Standard",
              locationTier: "Tier 2 (City)",
              floors: 1,
              includeContingency: false,
            },
            result: estA,
            createdAt: "2026-12-21T00:00:00.000Z",
            updatedAt: "2026-12-21T00:00:00.000Z",
          },
          {
            _id: "e2",
            label: "Premium Plan",
            project: { _id: "p1", name: "Kanke Plot", constructionType: "Residential" },
            rateVersion: "v1",
            input: {
              area: 1500,
              type: "Residential",
              quality: "Premium",
              locationTier: "Tier 2 (City)",
              floors: 1,
              includeContingency: true,
            },
            result: estB,
            createdAt: "2026-12-22T00:00:00.000Z",
            updatedAt: "2026-12-22T00:00:00.000Z",
          },
        ],
      }),
    })
  );

  await page.goto("/dashboard");
  const compareSection = page.getByRole("region", {
    name: "Compare Two Estimates",
  });
  await expect(compareSection).toBeVisible();
  await expect(compareSection).toContainText("+₹ 11,10,000 (+33.6%)");

  await page.getByRole("button", { name: "Swap compared estimates" }).click();
  await expect(compareSection).toContainText("-₹ 11,10,000 (-25.2%)");
});
