# For Hanouda

The anniversary website for Ismail & Hind is a **100% static React/Vite frontend**. It preserves the cinematic pink design, English content, six original photos, three videos, Blue Love soundtrack, story, live relationship counter, letter, hidden notes, future dreams, and final surprise.

There are no API routes, server functions, database, cookies, external authentication services, or required environment variables.

## Run locally

Use Node.js 22.12+ (Node 24 recommended):

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://127.0.0.1:5173`. On Windows PowerShell, use `npm.cmd` if script execution policy prevents `npm` from running.

The entrance code is **07122023**. This is a **decorative browser gate, not secure authentication**. The code, text, photos, music, and videos are public files that visitors can inspect or access directly. The unlocked state is saved in `sessionStorage`, so refreshing the page in that browser session keeps it open. “Close our world” resets the gate.

Before midnight on December 7, 2026, Casablanca time, the unlocked gate shows the anniversary countdown. It opens the experience automatically at midnight using the visitor’s device clock. On or after that date it opens directly. For local review before the anniversary, `npm run dev:anniversary` skips the date countdown while retaining the decorative gate; no environment configuration is needed.

## Build and preview the production website

```sh
npm run build
npm run preview
```

Open the printed preview URL, normally `http://127.0.0.1:4173`. Vite serves only the built static files. The entire deployable website is in **`dist/`**.

## Vercel deployment

Use the existing repository **https://github.com/cherraki20/our-december7.git**, production branch **main**:

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm install` (default) |
| Environment variables | None required |

`vercel.json` contains only the Vite build settings. All navigation uses section anchors, so no API or frontend routing rewrites are necessary. Pushing to the connected `main` branch allows Vercel’s existing Git integration to build the static website. Old server environment variables are unused and may be removed from the Vercel project settings.

Do not configure a separate backend, function runtime, database, or authentication provider. The site also works on any static host that serves the contents of `dist/`.

## Edit content and media

| Item | Location |
| --- | --- |
| Names, dates, captions, timeline, letter, reasons, notes, dreams | `src/config/content.json` |
| Decorative access code, session key, media paths | `src/config/anniversary.ts` |
| Original photos | `public/images/photo-1.webp` through `photo-6.webp` |
| Blue Love MP3 | `public/music/blue-love.mp3` |
| Original videos | `public/videos/video-1.mp4` through `video-3.mp4` |
| Design and responsive styles | `src/styles.css` |

The supplied media files were moved without changing their contents. Replace a file at its existing path to update it; rebuild and redeploy afterward. The `public/` folder is copied to `dist/` by Vite. The media URL helper respects Vite’s base URL and never contacts an API. The player retains play/pause, volume, looping, session preferences, animated waves, and a quiet fallback. A browser may require a tap on play before allowing sound.

Search indexing remains discouraged through the HTML robots metadata and `robots.txt`. Fonts are self-hosted. There is no analytics or visitor tracking. Discovered notes, music preferences, and the decorative unlocked state stay in browser session storage.

## Checks

```sh
npm test
npm run build
npm run test:browser
```

The browser suite starts `npm run preview` against the production build on port 4173. Keep that port free when running the suite. It uses installed Chrome on this Windows computer, or Playwright Chromium elsewhere (`npx playwright install chromium`). It checks incorrect and correct codes, refresh/session behavior, countdown transition, all photos and videos, romantic interactions, music playback, mobile widths, reduced motion, and the absence of backend requests and console errors. Calendar tests cover Casablanca midnight, leap years, and Ramadan offsets. Screenshots and test artifacts are ignored by Git.
