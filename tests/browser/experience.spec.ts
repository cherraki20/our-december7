import { test, expect, type Page } from "@playwright/test";

const diagnostics = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  diagnostics.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("request", (request) => {
    if (
      new URL(request.url()).pathname.startsWith("/api/") ||
      ["fetch", "xhr"].includes(request.resourceType())
    )
      errors.push("Unexpected backend request: " + request.url());
  });
  page.on("requestfailed", (request) => {
    if (request.failure()?.errorText !== "net::ERR_ABORTED")
      errors.push("Failed request: " + request.url());
  });
  page.on("response", (response) => {
    if (response.status() >= 400)
      errors.push(`HTTP ${response.status()}: ${response.url()}`);
  });
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00+01:00"));
});
test.afterEach(async ({ page }) => {
  expect(diagnostics.get(page)).toEqual([]);
});

async function unlock(page: Page) {
  await page.goto("/");
  await page.getByLabel("Enter our special date").fill("07122023");
  await page.getByRole("button", { name: "Unlock our story" }).click();
  await page
    .getByRole("button", { name: "Discover Our Story", exact: true })
    .click();
  await expect(page.locator(".experience")).toHaveCSS("opacity", "1");
  await expect(page.locator(".hero-copy > div")).toHaveCSS("opacity", "1");
  await expect(page.locator(".hero-photo-wrap")).toHaveCSS("opacity", "1");
}
async function noOverflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
}

test("decorative gate rejects a wrong code, remembers unlocking on refresh and closes locally", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Enter our special date").fill("00000000");
  await page.getByRole("button", { name: "Unlock our story" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Think about the day we became us.",
  );
  await page.getByLabel("Enter our special date").fill("07122023");
  await page.getByRole("button", { name: "Unlock our story" }).click();
  await expect(page.locator(".gate-lock")).toHaveClass(/unlocked/);
  await page
    .getByRole("button", { name: "Discover Our Story", exact: true })
    .click();
  await expect(page.locator(".hero")).toBeVisible();
  expect(
    await page.evaluate(() => sessionStorage.getItem("hanouda-unlocked")),
  ).toBe("true");
  await page.reload();
  await expect(page.locator(".hero")).toBeVisible();
  await expect(page.getByLabel("Enter our special date")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Close our world", exact: true })
    .click();
  await expect(page.getByLabel("Enter our special date")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Enter our special date")).toBeVisible();
  const otherSession = await page.context().browser()!.newContext();
  try {
    const otherPage = await otherSession.newPage();
    await otherPage.goto("http://127.0.0.1:4173");
    await expect(otherPage.getByLabel("Enter our special date")).toBeVisible();
  } finally {
    await otherSession.close();
  }
});

test("browser-only countdown opens automatically at Casablanca midnight", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-06T23:59:58+01:00"));
  await page.goto("/");
  await page.getByLabel("Enter our special date").fill("07122023");
  await page.getByRole("button", { name: "Unlock our story" }).click();
  await expect(page.locator(".countdown-page")).toBeVisible();
  await page.reload();
  await expect(page.locator(".countdown-page")).toBeVisible();
  await page.clock.setFixedTime(new Date("2026-12-07T00:00:01+01:00"));
  await page
    .getByRole("button", { name: "Discover Our Story", exact: true })
    .click();
  await expect(page.locator(".hero")).toBeVisible();
});

test("all photos, videos, sections, romantic interactions and animations work in the production build", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await unlock(page);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "artifacts/static-desktop.png" });
  await noOverflow(page);
  await expect(page.locator(".hero h1")).toContainText("my Hanouda.");
  for (const id of [
    "counter",
    "story",
    "gallery",
    "little-things",
    "letter",
    "future",
    "forever",
  ]) {
    const section = page.locator("#" + id);
    await section.scrollIntoViewIfNeeded();
    await expect(section).toBeVisible();
  }
  for (const image of await page.locator(".photo-card img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    await expect(image).toHaveAttribute("src", /^\/images\/photo-\d\.webp$/);
  }
  await page.locator(".photo-card").first().click();
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.locator(".lightbox-caption")).toHaveText(
    "My favorite person.",
  );
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".lightbox-caption")).toHaveText(
    "My beautiful Hanouda.",
  );
  await page.keyboard.press("Escape");
  await page.locator(".reason-card").first().click();
  await expect(page.locator(".reason-card").first()).toContainText(
    "Your beautiful smile.",
  );
  await page
    .getByRole("button", { name: "Open the letter from my heart" })
    .click();
  await expect(page.locator(".love-letter")).toContainText(
    "To my beloved Hind, my beautiful Hanouda",
  );
  await expect(page.locator(".love-letter")).toHaveAttribute("dir", "ltr");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await page.locator(".secret-heart").first().click();
  await expect(page.locator(".secret-toast")).toContainText(
    "I love you more than yesterday.",
  );
  await expect(page.locator(".found-count")).toContainText("1 / 6");
  for (let i = 0; i < 3; i++) {
    await page.locator(".film-card").nth(i).click();
    await expect
      .poll(() =>
        page
          .locator(".video-modal video")
          .evaluate((v: HTMLVideoElement) => v.readyState),
      )
      .toBeGreaterThan(0);
    await page.keyboard.press("Escape");
  }
  await page
    .getByRole("button", { name: "Open your anniversary surprise" })
    .click();
  await expect(page.locator(".surprise-modal")).toContainText("Forever to go.");
  await expect(page.locator(".three-hearts > div")).toHaveCount(3);
  await expect(page.locator(".year-promises p").last()).toHaveCSS(
    "opacity",
    "1",
  );
  await page.keyboard.press("Escape");
});

test("mobile layout, swipe, English content and session preferences survive refresh", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() =>
    sessionStorage.setItem("hanouda-lang", JSON.stringify("ar")),
  );
  await unlock(page);
  await page.screenshot({ path: "artifacts/static-mobile.png" });
  for (const width of [320, 375, 390, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await noOverflow(page);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page.getByRole("link", { name: "The gallery", exact: true }).click();
  await expect(page.locator(".site-header nav")).not.toBeVisible();
  await page.locator(".photo-card").first().click();
  const box = (await page.locator(".lightbox-stage img").boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5, {
    steps: 12,
  });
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
  await expect(page.locator("body")).not.toContainText(/\p{Script=Arabic}/u);
});

test("static image, audio and video URLs work directly without API functions", async ({
  request,
}) => {
  for (let i = 1; i <= 6; i++) {
    const image = await request.get(`/images/photo-${i}.webp`);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toContain("image/webp");
  }
  const music = await request.head("/music/blue-love.mp3");
  expect(music.status()).toBe(200);
  expect(music.headers()["content-type"]).toContain("audio/mpeg");
  const range = await request.get("/music/blue-love.mp3", {
    headers: { Range: "bytes=0-63" },
  });
  expect(range.status()).toBe(206);
  expect((await range.body()).length).toBe(64);
  for (let i = 1; i <= 3; i++)
    expect((await request.head(`/videos/video-${i}.mp4`)).status()).toBe(200);
});

test("Blue Love plays after interaction, pauses, loops and remembers volume", async ({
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
        .evaluate((a: HTMLAudioElement) => a.currentTime),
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
  await page.reload();
  await page.getByRole("button", { name: "Music settings" }).click();
  await expect(page.locator("#music-volume")).toHaveValue("0.2");
  await expect(
    page.getByRole("button", { name: "Play music", exact: true }),
  ).toBeVisible();
});

test("the existing quiet fallback works if an audio file cannot be decoded", async ({
  page,
}) => {
  await page.route("**/music/blue-love.mp3", (route) =>
    route.fulfill({
      status: 200,
      contentType: "audio/mpeg",
      body: "Not a decodable audio file",
    }),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await unlock(page);
  await expect(page.locator(".player-info")).toContainText(
    "A quiet moment for us",
  );
  await expect(
    page.getByRole("button", { name: "Play music", exact: true }),
  ).toBeDisabled();
});
