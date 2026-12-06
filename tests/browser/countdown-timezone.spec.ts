import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("hanouda-unlocked", "true"),
  );
});

for (const timezoneId of ["Africa/Casablanca", "UTC", "America/New_York"]) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId });

    test("stays locked before Casablanca midnight and opens at and after it", async ({
      page,
    }) => {
      // December 2026 Casablanca uses GMT, even on browsers with older tzdb data.
      await page.clock.setFixedTime(new Date("2026-12-06T23:00:00Z"));
      await page.goto("/");
      await expect(page.locator(".countdown-page")).toBeVisible();
      await expect(page.locator(".countdown-digits strong")).toHaveText([
        "00",
        "01",
        "00",
        "00",
      ]);

      await page.clock.setFixedTime(new Date("2026-12-06T23:59:59.999Z"));
      await page.reload();
      await expect(page.locator(".countdown-digits strong")).toHaveText([
        "00",
        "00",
        "00",
        "01",
      ]);
      await expect(page.locator(".hero")).toHaveCount(0);

      await page.clock.setFixedTime(new Date("2026-12-07T00:00:00Z"));
      await page.reload();
      await expect(page.locator(".hero")).toBeVisible();
      await expect(page.locator(".countdown-page")).toHaveCount(0);

      await page.clock.setFixedTime(new Date("2026-12-07T00:00:00.001Z"));
      await page.reload();
      await expect(page.locator(".hero")).toBeVisible();
      await expect(page.locator(".countdown-page")).toHaveCount(0);
    });
  });
}

test("running countdown automatically opens when Casablanca midnight arrives", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-06T23:59:59.999Z"));
  await page.goto("/");
  await expect(page.locator(".countdown-page")).toBeVisible();
  await expect(page.locator(".countdown-digits strong")).toHaveText([
    "00",
    "00",
    "00",
    "01",
  ]);
  await expect(page.locator(".opening")).toHaveCount(0);
  await page.clock.setFixedTime(new Date("2026-12-07T00:00:00Z"));
  await expect(page.locator(".opening")).toBeVisible();
  await expect(page.locator(".countdown-page")).toHaveCount(0);
});

test("returning to a suspended page rechecks the midnight deadline", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-06T23:58:00Z"));
  await page.goto("/");
  await expect(page.locator(".countdown-page")).toBeVisible();
  await page.clock.setFixedTime(new Date("2026-12-07T00:00:05Z"));
  await page.evaluate(() => window.dispatchEvent(new Event("pageshow")));
  await expect(page.locator(".opening")).toBeVisible();
});
