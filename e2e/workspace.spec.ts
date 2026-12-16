import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (!["127.0.0.1", "localhost"].includes(url.hostname))
      return route.abort();
    return route.continue();
  });
});
test.afterEach(() => expect(errors).toEqual([]));

test("home to sample review, shortlist, persistent notes and labelled export", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Good work starts",
  );
  await page.screenshot({
    path: testInfo.outputPath("home.png"),
    fullPage: true,
  });
  await page
    .getByRole("link", { name: "Explore the workspace", exact: true })
    .click();
  await expect(page.getByText("Sample mode", { exact: true })).toBeVisible();
  await page
    .getByRole("textbox", { name: "Search collection" })
    .fill("Northstar");
  await expect(page.locator(".fw-business-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Review opportunity" }).click();
  await expect(page.getByText("Fictional sample business")).toBeVisible();
  await page
    .getByRole("textbox", { name: "Research notes" })
    .fill("Check menu access on a phone before making any claim.");
  await page
    .getByRole("button", { name: "Save to shortlist", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Your draft" })
    .fill("Hello — this is my edited sample draft.");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy draft", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Draft copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Hello — this is my edited sample draft.");
  await page.screenshot({
    path: testInfo.outputPath("review.png"),
    fullPage: true,
  });
  await page.reload();
  await page.getByRole("button", { name: /^Shortlist/ }).click();
  await expect(page.locator(".fw-business-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Review opportunity" }).click();
  await expect(
    page.getByRole("textbox", { name: "Research notes" }),
  ).toHaveValue("Check menu access on a phone before making any claim.");
  await expect(page.getByRole("textbox", { name: "Your draft" })).toHaveValue(
    "Hello — this is my edited sample draft.",
  );
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export shortlist" }).click();
  const download = await downloaded;
  const file = await readFile((await download.path())!, "utf8");
  expect(file).toContain("FICTIONAL SAMPLE");
  expect(file).toContain("Hello — this is my edited sample draft.");
  await page
    .getByRole("button", { name: "Saved · Remove from shortlist" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Your shortlist starts here" }),
  ).toBeVisible();
});

test("manual research stays separate and supports editing and removal", async ({
  page,
}) => {
  await page.goto("/search");
  await page.getByRole("button", { name: /^My prospects/ }).click();
  await expect(
    page.getByRole("heading", { name: "Bring your first prospect" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Add a prospect", exact: true })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Business name" })
    .fill("=Test Research Company");
  await page
    .getByRole("textbox", { name: "Location", exact: true })
    .fill("Test city");
  await page
    .getByRole("textbox", { name: "Category", exact: true })
    .fill("Consulting");
  await page
    .getByRole("textbox", { name: "Your observation", exact: true })
    .fill("A manually entered observation.");
  await page.getByRole("button", { name: "Add to my prospects" }).click();
  await expect(
    page.getByText("Added from your research", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Save to shortlist", exact: true })
    .click();
  await page.getByRole("button", { name: /^Sample collection/ }).click();
  await expect(page.locator(".fw-business-card")).toHaveCount(6);
  await expect(
    page.getByRole("heading", { name: "=Test Research Company" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: /^Shortlist/ }).click();
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export shortlist" }).click();
  const csv = await readFile((await (await downloaded).path())!, "utf8");
  expect(csv).toContain("'=Test Research Company");
  expect(csv).toContain("User research — unverified");
  await page.reload();
  await page.getByRole("button", { name: /^My prospects/ }).click();
  await page.getByRole("button", { name: "Review opportunity" }).click();
  await page.getByRole("button", { name: "Remove prospect" }).click();
  await expect(
    page.getByRole("heading", { name: "Bring your first prospect" }),
  ).toBeVisible();
});

test("filters, empty state and browser storage failure are recoverable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("findworkai-workspace-v1", "{invalid");
  });
  await page.goto("/search");
  await expect(
    page.getByRole("alert").filter({ hasText: "could not be loaded" }),
  ).toContainText("could not be loaded");
  await page.getByLabel("Category", { exact: true }).selectOption("Cafés");
  await expect(page.locator(".fw-business-card")).toHaveCount(2);
  await page
    .getByRole("textbox", { name: "Search collection" })
    .fill("does not exist");
  await expect(
    page.getByRole("heading", { name: "No matching businesses" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".fw-business-card")).toHaveCount(6);
  await page
    .getByRole("button", { name: "Save Northstar Coffee", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Export shortlist" }),
  ).toBeEnabled();
});

test("public navigation and account availability resolve without broken screens", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  if (testInfo.project.name === "mobile") {
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Availability" })
      .click();
  } else
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Availability" })
      .click();
  await expect(page).toHaveURL(/\/pricing$/);
  for (const route of [
    "/contact",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/dashboard",
    "/dashboard/search",
  ]) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    if (!["/contact"].includes(route))
      await expect(
        page.getByRole("heading", { name: "Accounts are unavailable here" }),
      ).toBeVisible();
  }
  await page.goto("/ai-demo");
  await expect(page).toHaveURL(/\/search$/);
});

test("layouts fit narrow and desktop widths", async ({ page }, testInfo) => {
  const widths =
    testInfo.project.name === "mobile" ? [320, 390, 768] : [1024, 1440];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/search", "/pricing", "/contact"]) {
      await page.goto(route);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
  }
});
