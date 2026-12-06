# For Hanouda

A private, English-only anniversary experience for Ismail & Hind, celebrating December 7, 2023–December 7, 2026. Built with React, TypeScript, Vite, Tailwind CSS, Motion, and Lucide. The original six supplied photos, three supplied videos, and Blue Love MP3 are already imported. Photos are resized and rotated where needed; no generated portraits or face alterations are used.

## Run locally

Use Node.js 22.12+ (Node 24 is recommended).

```sh
npm install
npm run setup
npm run dev
```

On Windows PowerShell with blocked npm scripts, use `npm.cmd` in place of `npm`. Open **http://127.0.0.1:5173**. The private API runs on port 3001. Keep both ports available; the dev script starts them together. Stop with Ctrl+C.

`npm run setup` creates an ignored `.env.local`, with the requested default date code and a cryptographically random session secret. It preserves an existing file. Enter the date as **DDMMYYYY**. Before the anniversary, authentication opens the countdown. The complete experience and its media become available at midnight, December 7, 2026, **Africa/Casablanca** (December 6 at 23:00 UTC).

To review the complete surprise before the anniversary, stop the server and run:

```sh
npm run dev:anniversary
```

This skips the date gate locally, while still requiring the password. The override is ignored whenever `NODE_ENV=production` or `VERCEL` is set. It cannot bypass the live countdown. Regular `npm run dev` returns to the real date behavior. Alternatively set `PREVIEW_ANNIVERSARY=true` in `.env.local` for local development.

## Make it yours

| Edit | Location |
| --- | --- |
| Photo order, captions, image positions | `server/anniversary.json` → `photos` |
| Story, reasons, dreams, hidden notes, English letter | `server/anniversary.json` |
| Original photo replacements | `private/photo-1.webp` through `private/photo-6.webp` |
| Videos | `private/video-1.mp4` through `private/video-3.mp4` |
| Server media allowlist / filenames | `server/media-config.mjs` |
| Access code | `.env.local` → `ANNIVERSARY_CODE`; Vercel environment variable when deployed |
| Theme and responsive layout | `src/styles.css` |
| Release instant | `server/session.mjs` → `RELEASE_AT`; keep `server/anniversary.json` → `releaseAt` consistent |

Keep replacement photos as WebP, ideally no more than 1600–1800 pixels on the long edge. The optional one-time `node scripts/import-media.mjs` imports from the supplied original Downloads paths on this computer. It is not needed when running or deploying the project. Replacing files directly in `private/` is enough. To add additional media, update the server allowlist and the frontend configuration. Media is fetched using opaque IDs through `/api/media`, never by public file paths.

## Add the song

Your supplied **ElgrandeToto BLUE LOVE Lyrics video.mp3** is already installed at **`private/blue-love.mp3`** and served through the protected media endpoint. To replace it, copy an MP3 you have permission to use to that path, then restart or redeploy. The player displays “Blue Love — ElGrandeToto,” supports play/pause, volume, looping, and session preferences. It checks availability before loading. Without a file it presents “A quiet moment for us,” with no broken audio player. No copyrighted music is downloaded automatically.

The browser may require a tap on play before allowing sound. Playing an unmuted gallery video pauses the soundtrack. Native mobile video controls remain available.

## Environment variables

`.env.example` documents the variables. Keep actual values in `.env.local` or your hosting provider’s secret settings. Never use a `VITE_` prefix for secrets.

| Variable | Required | Purpose |
| --- | --- | --- |
| `ANNIVERSARY_CODE` | Yes | Eight-digit private date code; validated on the server |
| `SESSION_SECRET` | Yes | At least 32 random characters; signs session and cooldown cookies |
| `PREVIEW_ANNIVERSARY` | No | Local preview only, defaults to false and is ignored in production |

Generate a fresh production secret with:

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Changing `SESSION_SECRET` invalidates all existing sessions. Change it as well as the code if you want previously authenticated browsers to sign in again. Authentication reports a graceful configuration error if required secrets are missing.

## Deploy securely to Vercel

1. Put this project in a **private** Git repository. Include `private/` so the server function can serve the media. `.env.local`, dependencies, screenshots, and build artifacts are ignored. Do not move personal media into `public/`, `src/`, or `dist/`.
2. Import the repository in Vercel. Select the **Vite** framework, Node **24.x**, build command `npm run build`, and output directory `dist`. `vercel.json` supplies these settings and bundles `private/**` only into the media function, and `server/anniversary.json` only into the content function.
3. Set `ANNIVERSARY_CODE` and a new `SESSION_SECRET` in Vercel’s environment settings for each environment you deploy. Leave `PREVIEW_ANNIVERSARY` unset. Do not enable analytics or visitor tracking.
4. Deploy. Use the HTTPS deployment URL to test an incorrect code, the real code, countdown behavior if before release, and direct `/api/media?id=photo-3` access in a fresh unauthenticated browser. It must return 401. Before release, an authenticated media request must return 403.
5. After release, test photos, video playback, letter, final gift, and the song if supplied. If Vercel Deployment Protection is enabled, configure access for Hind before sending the link; the app’s own date entrance still applies.

Vercel supports root `api/` functions in Vite projects: [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite). Private media uses the server function’s `includeFiles` setting: [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json). This project has not been deployed automatically.

`npm run build` creates the public frontend only. **Do not deploy `dist/` alone to a static host**; the authentication and protected media endpoints are required. `npm run preview` serves the production build and API locally for inspection; production Secure cookies are intended for HTTPS hosting. Use `npm run dev:anniversary` for convenient local interaction testing before release.

## Privacy and access behavior

- The password and session secret are absent from the frontend build. Session cookies are HMAC signed, HttpOnly, SameSite=Strict, Secure in production, and expire after seven days. POST and DELETE require a matching Origin.
- Media and personal content check authentication and server release time on every request. The letter, captions, and story are fetched from `/api/content` after unlocking and are absent from the public JavaScript. Responses use `private, no-store`. Video and audio support HEAD and byte ranges. A fixed allowlist prevents filesystem traversal. Dev-server file access to `private/`, `server/`, and environment files is denied. The production build includes an automatic check for leaked secrets, letter content, or media.
- A signed one-minute cooldown cookie limits repeated incorrect submissions in a browser. It is not a distributed brute-force service; for an internet-facing deployment, configure a Vercel Firewall rate limit for POST `/api/auth` to enforce limits independent of cookies.
- A known anniversary date is an intimate entrance code. Anyone with that code can access the released experience. Sharing the code grants access.
- Search engines are excluded using metadata, robots.txt, and `X-Robots-Tag`. Fonts are self-hosted. No analytics, external embeds, third-party font requests, or visitor database are used. Discovered-note count and music preferences use only browser session storage. The interface and personal letter are English-only; old saved language preferences are ignored.
- No web page can prevent an authenticated viewer from saving displayed media. Logging out removes the cookie and unmounts the experience; already viewed files cannot be revoked from someone’s device.

## Verification

```sh
npm test
npm run build
npm run test:browser
```

The browser suite uses installed Chrome on this Windows computer, or Playwright Chromium elsewhere (`npx playwright install chromium`). It starts its own local server with the local preview enabled; stop any existing server first. Tests cover wrong and correct codes, countdown transition, media protection, photo lightbox navigation, English letter, reason reveals, secret-note persistence, video decoding, final gift, music fallback and playback of the supplied MP3, plus layouts at widths from 320 to 1440 pixels and reduced motion. English-only behavior is checked even with an old Arabic language preference saved in the browser. The missing-song fallback is tested separately by simulating an unavailable file. Screenshots and traces are saved to ignored `artifacts/` and `test-results/` directories.

Server tests cover signed-cookie validation and expiration, cross-site rejection, cooldown, private media requests and ranges, exact Casablanca release boundaries, production preview isolation, leap years, and Ramadan offsets.

## Project structure

```text
api/                 Vercel authentication and media handlers
server/              Private content configuration, session logic, media allowlist
private/             Personal media, outside the public frontend
src/components/      Entrance, dialogs, player, and reusable details
src/sections/        Hero, counter, story, gallery, love letter, and future
src/config/          Typed client for the protected anniversary content
src/lib/             Calendar calculations and session preferences
scripts/             Local server, environment setup, original media import
tests/               Server/calendar tests and browser interaction tests
public/              Non-private favicon and robots.txt only
```
#   o u r - d e c e m b e r 7  
 