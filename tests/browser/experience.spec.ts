import { test, expect, type Page } from "@playwright/test";
import { existsSync } from "node:fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const code = process.env.ANNIVERSARY_CODE!;
async function unlock(page: Page) {
  await page.goto("/");
  await page.getByLabel("Enter our special date").fill(code);
  await page.getByRole("button", { name: "Unlock our story" }).click();
  await page
    .getByRole("button", { name: "Discover Our Story", exact: true })
    .click();
  await expect(page.locator(".hero")).toBeVisible();
  await expect(page.locator(".experience")).toHaveCSS("opacity", "1");
  await expect(page.locator(".hero-copy > div")).toHaveCSS("opacity", "1");
  await expect(page.locator(".hero-photo-wrap")).toHaveCSS("opacity", "1");
}
async function overflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
}

test("private entrance, validation, countdown and automatic release", async ({
  page,
}) => {
  let released = false;
  const target = Date.now() + 6000;
  await page.route("**/api/auth", async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    released = Date.now() >= target;
    await route.fulfill({
      response,
      json: { ...json, released, releaseAt: new Date(target).toISOString() },
    });
  });
  await page.goto("/");
  await expect(page.getByText("For Hanouda’s")).toBeVisible();
  await page.getByLabel("Enter our special date").fill("00000000");
  await page.getByRole("button", { name: "Unlock our story" }).click();
  await expect(page.getByRole("status")).toContainText("Think about the day");
  await page.getByLabel("Enter our special date").fill(code);
  await page.getByRole("button", { name: "Unlock our story" }).click();
  await expect(page.locator(".countdown-page")).toBeVisible();
  await expect(page.locator(".hero")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Discover Our Story", exact: true }),
  ).toBeVisible({ timeout: 12000 });
  await page
    .getByRole("button", { name: "Discover Our Story", exact: true })
    .click();
  await expect(page.locator(".hero")).toBeVisible();
});

test("desktop photos, lightbox keys, reasons, letter, notes, videos, gift and logout", async ({
  page,
}) => {
  const errors: string[] = [];
  await page.route("**/api/media?id=song", (route) =>
    route.fulfill({
      status: 404,
      contentType: "application/json",
      body: '{"error":"Song unavailable"}',
    }),
  );
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await unlock(page);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "artifacts/desktop-hero.png" });
  await overflow(page);
  await expect(page.locator(".hero img")).toHaveJSProperty(
    "naturalWidth",
    1013,
  );
  await page.locator(".photo-card").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.locator(".lightbox-caption")).toHaveText(
    "My favorite person.",
  );
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".lightbox-caption")).toHaveText(
    "My beautiful Hanouda.",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.locator(".reason-card").first().click();
  await expect(page.locator(".reason-card").first()).toContainText(
    "Your beautiful smile.",
  );
  await expect(page.locator(".reason-card").first()).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await page
    .getByRole("button", { name: "Open the letter from my heart" })
    .click();
  await expect(page.locator(".love-letter")).toHaveAttribute("dir", "ltr");
  await expect(page.locator(".love-letter")).toContainText(
    "To my beloved Hind, my beautiful Hanouda",
  );
  await expect(page.locator("body")).not.toContainText(/\p{Script=Arabic}/u);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await page.locator(".secret-heart").first().click();
  await expect(page.locator(".secret-toast")).toContainText(
    "I love you more than yesterday.",
  );
  await expect(page.locator(".found-count")).toContainText("1 / 6");
  await page.locator(".film-card").first().click();
  await expect(page.locator(".video-modal video")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".video-modal video")
        .evaluate((v: HTMLVideoElement) => v.readyState),
    )
    .toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Open your anniversary surprise" })
    .click();
  await expect(page.locator(".surprise-modal")).toContainText("Forever to go.");
  await expect(page.locator(".three-hearts>div")).toHaveCount(3);
  await page.screenshot({ path: "artifacts/final-surprise.png" });
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Music settings" }).click();
  await expect(page.locator(".player-volume")).toBeVisible();
  await expect(page.getByRole("button", { name: "Play music" })).toBeDisabled();
  await expect(page.locator(".player-info")).toContainText(
    "A quiet moment for us",
  );
  await page
    .getByRole("button", { name: "Close our world", exact: true })
    .click();
  await expect(page.getByLabel("Enter our special date")).toBeVisible();
  expect(errors).toEqual([]);
});

test("English-only mobile layout, swipe navigation and persistent notes ignore old language preferences", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() =>
    sessionStorage.setItem("hanouda-lang", JSON.stringify("ar")),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await unlock(page);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "artifacts/mobile-hero.png", fullPage: false });
  for (const width of [320, 375, 390, 430, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await overflow(page);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await expect(
    page.getByRole("link", { name: "The gallery", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "The gallery", exact: true }).click();
  await expect(page.locator(".site-header nav")).not.toBeVisible();
  await page.locator(".photo-card").first().click();
  const swipeImage = page.locator(".lightbox-stage img");
  const bounds = (await swipeImage.boundingBox())!;
  await page.mouse.move(
    bounds.x + bounds.width * 0.8,
    bounds.y + bounds.height * 0.5,
  );
  await page.mouse.down();
  await page.mouse.move(
    bounds.x + bounds.width * 0.2,
    bounds.y + bounds.height * 0.5,
    { steps: 12 },
  );
  await page.mouse.up();
  await expect(page.locator(".lightbox-caption")).toHaveText(
    "My favorite person.",
  );
  await page.keyboard.press("Escape");
  await page.locator(".secret-heart").nth(2).click();
  await page.reload();
  await expect(page.locator(".found-count")).toContainText("1 / 6");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator(".language-toggle")).toHaveCount(0);
  await expect(page.locator(".hero h1")).toContainText("my Hanouda.");
  await expect(page.locator("body")).not.toContainText(/\p{Script=Arabic}/u);
  for (const width of [320, 390, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await overflow(page);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "artifacts/mobile-english.png" });
});

test("protected assets cannot be reached through Vite file paths", async ({
  request,
}) => {
  expect((await request.get("/api/content")).status()).toBe(401);
  expect((await request.get("/api/media?id=photo-3")).status()).toBe(401);
  expect((await request.get("/api/media?id=song")).status()).toBe(401);
  for (const url of [
    "/private/photo-3.webp",
    "/private/video-1.mp4",
    "/.env.local",
    "/server/session.mjs",
    "/server/anniversary.json",
    "/@fs/C:/Users/ISSMAIL/OneDrive/Desktop/hind/private/photo-3.webp",
  ])
    expect((await request.get(url)).status()).not.toBe(200);
});

test("provided audio can play, pause, loop and retain volume", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await unlock(page);
  const play = page.getByRole("button", { name: "Play music", exact: true });
  if (await play.count()) await play.click();
  await expect(page.getByRole("button", { name: "Pause music" })).toBeVisible();
  await expect(page.locator(".music-player audio")).toHaveJSProperty(
    "loop",
    true,
  );
  await expect
    .poll(() =>
      page
        .locator(".music-player audio")
        .evaluate((audio: HTMLAudioElement) => audio.currentTime),
    )
    .toBeGreaterThan(0);
  await expect(page.locator(".music-player audio")).toHaveJSProperty(
    "error",
    null,
  );
  await page.getByRole("button", { name: "Music settings" }).click();
  await page.locator("#music-volume").fill("0.2");
  await expect(page.locator(".music-player audio")).toHaveJSProperty(
    "volume",
    0.2,
  );
  await page.getByRole("button", { name: "Pause music" }).click();
  await expect(
    page.getByRole("button", { name: "Play music", exact: true }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Music settings" }).click();
  await expect(page.locator("#music-volume")).toHaveValue("0.2");
});
