import { expect, test } from "@playwright/test";

// Written for deferred browser verification once the browser lane is free.
test("read-only /share proposal recomputes BOQ, ignores tampered totalCost, and hides save controls", async ({
  page,
}) => {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: "Unauthorized" }),
    })
  );

  await page.goto(
    "/share?area=1500&type=Residential&quality=Standard&locationTier=Tier+2+(City)&floors=1&contingency=0&label=Client+Draft&totalCost=1"
  );

  await expect(page.getByText("Read-Only Shared Proposal")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Client Draft" })
  ).toBeVisible();
  await expect(page.getByText("₹ 33,00,000").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Save Estimate/i })).toHaveCount(
    0
  );
  await expect(
    page.getByRole("link", { name: "Open in Calculator" })
  ).toBeVisible();
});

test("invalid /share link shows clear error alert with calculator link", async ({
  page,
}) => {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: "Unauthorized" }),
    })
  );

  await page.goto("/share?area=-500&type=Residential&quality=Standard");
  await expect(page.getByRole("alert")).toContainText(
    "Invalid or Incomplete Share Link"
  );
  await expect(
    page.getByRole("link", { name: "Open Cost Calculator" })
  ).toBeVisible();
});
