# HandoverProof

Neutral, tamper-evident car rental handover inspector (pickup vs. return) built for renters protecting deposits and small rental agencies.

**Live preview (EN for judging):** https://handover-proof-flax.vercel.app/en (PL: /pl)

Stack: **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **sharp** (AVIF + SHA-256), browser **IndexedDB** + **Web Crypto**, **Playwright**, and an OpenAI-compatible **Nebius Token Factory** vision client targeting **NVIDIA Nemotron 3.5 Super VL**.

## Current status

### Working now (verified in production & CI)
- **Real AVIF normalization (`POST /api/convert-avif`)**: validates uploaded image bytes (JPEG, PNG, WebP, HEIC/HEIF, AVIF; 15 MB route limit, ~4.5 MB on Vercel serverless), EXIF auto-rotate, resize inside `1600px`, in-memory AVIF conversion via `sharp`, preserves already-compact AVIF bytes, and returns real `X-SHA256`, dimensions, and size headers (verified working on Vercel serverless).
- **Privacy-first local session persistence (`lib/session-store.ts`)**: converted `.avif` `Blob` files, their real `SHA-256` hashes, completed VL zone `analyses`, and walkaround `video` metadata persist in browser **IndexedDB** (v2) across reloads/tab restarts until cleared. Users can download each `.avif` file individually or export a `handoverproof.session/v1` **JSON manifest** (including local image `quality` metrics when available).
- **Client-side SHA-256 integrity verifier (`components/report/integrity-verifier.tsx`)**: on `/report`, select one or multiple saved `.avif` photos to compute their `SHA-256` digests via Web Crypto locally in the browser and compare against the active report, the saved **IndexedDB** session, a loaded manifest JSON (showing matched record labels), or a pasted 64-char hash — instantly flagging even a 1-byte modification.
- **Local image quality gate (`lib/image-quality.ts`)**: non-blocking browser `<canvas>` check computes real luminance (`0-255`) and Laplacian-variance sharpness on uploaded photos, warning about dark, overexposed, or blurry frames before analysis (with normalized AVIF fallback for HEIC/HEIF; persisted in IndexedDB).
- **Pickup ghost overlay camera (`components/inspect/camera-capture.tsx`)**: optional rear-camera capture (`facingMode: 'environment'`, `Permissions-Policy: camera=(self)`) displaying the `pickup` shot as a faint alignment guide while capturing `return`, with stepped Tailwind opacity controls (`0% / 25% / 40% / 60%`, zero inline styles) and file-upload fallback.
- **Interactive before/after inspector (`components/inspect/zone-compare-slider.tsx`)**: SVG clip-path **Before / After** slider and **Side by side** mode with optional finding overlays mapped into the contained image rect (`lib/stage.ts`) for non-4:3 photos, zero inline styles, and responsive layout down to `360px`.
- **Deterministic pixel-diff baseline (`lib/pixel-diff.ts` + `scripts/run-benchmark.ts`)**: measures exact RGBA change %, connected regions (iterative BFS), and runtime latency on the 3 bundled aligned `1152x864` demo pairs into `lib/generated/sample-baseline.ts`.
- **Verified sample report digests (`lib/report.ts`)**: reports attach real 64-char `SHA-256` digests computed from `public/samples/*.avif` bytes (findings remain labeled preview data until live VL inference runs).
- **Nebius Token Factory vision client (`lib/nebius-client.ts`, `POST /api/analyze`, `GET /api/status`)**: fail-closed server routes requiring `NEBIUS_API_KEY`, configurable regional `NEBIUS_BASE_URL` / `NEBIUS_MODEL_ID`, strict base64 data-URL validation (`2 MB` base64 cap / ~1.5 MB raw per image with HTTP `413`), `sharp` decoding and format verification on decoded bytes, server-side SHA-256 verification against decoded bytes, 30s timeout, strict `verdict` and JSON parsing with `STAGE` bounding-box clamping, token-based cost calculation, and an honest pair-level `inconclusive` verdict (`retakeReason`, `findings: []`; recorded in `scripts/run-vl-benchmark.ts`) when angles, framing, wrong zone, darkness, or blur prevent reliable comparison.
- **Production hardening & SEO**: 6/6 Open Graph + Twitter Card metadata with `1200x630` `og-image.png`, brand-matched adaptive favicon suite (`icon.svg`, multi-size `favicon.ico`, `apple-icon.png`, `icon-192/512`, `manifest.webmanifest`), localized `robots.txt` + `sitemap.xml` (`hreflang` EN/PL), security headers (`nosniff`, `DENY`, `strict-origin-when-cross-origin`, `COOP`, `HSTS`), zero inline `style` attributes in app UI, Polish orphan typography, and GitHub Actions CI.
- **Automated verification**: **38 unit tests** (`node --test tests/*.test.ts`), **14 Playwright E2E tests** (`pnpm test:e2e`, incl. 360px mobile nav, `camera=(self)` dialog, and batch/session SHA-256 verification), and mobile PageSpeed Insights **100 / 100 / 100 / 100 + 2/2** (verified with `CLS 0`, `1.4s` FCP/LCP after SSR header fix and static `720x540` AVIF card thumbs; raw `public/samples/*.avif` SHA-256 digests untouched).

### Pending live credentials & field data
- Live **NVIDIA Nemotron 3.5 Super VL** inference and the VL benchmark column await `NEBIUS_API_KEY` (plus confirming the exact model slug and regional `NEBIUS_BASE_URL` in the Token Factory catalog).
- Run `pnpm benchmark:vl` once credentials are set to populate real latency, token usage, and cost measurements (`scripts/run-vl-benchmark.ts` fails closed without a key).
- Bundled `public/samples/*.avif` assets are **generated aligned `1152x864` demo pairs** (explicitly labeled as preview pairs, not customer vehicles). Next benchmark upgrade: capture real phone-shot pickup/return pairs (sun/shadow, dust, old stone chips) for field evaluation.

## Deterministic pixel-diff baseline

Why a vision-language model is needed at all — measured on the 3 aligned `1152x864` demo pairs (`PIXEL_DIFF_THRESHOLD = 28`, full SHA-256 digests in `lib/generated/sample-baseline.ts`):

| Sample case | Ground truth | Pixel diff % | Flagged regions | Latency |
| --- | --- | ---: | ---: | ---: |
| `front-bumper-scratch` | New scuff (lower-left) + grille dirt | 10.72% | 3 | 16.08 ms |
| `door-panel-shadow-noise` | **Tree shadow only** (pre-existing chip, zero new damage) | **15.54%** | **20** | 13.67 ms |
| `alloy-wheel-curb-mark` | Light rim scuff + tire dust | 4.35% | 9 | 8.61 ms |

Average: **10.2%** changed pixels, **32** total regions, **12.8 ms/pair**, **$0.00** local compute. A raw pixel diff raises its loudest alarm (**15.54%**, **20 regions**) on a harmless moving shadow while flagging far smaller changes on real scuffs.

## Production workflow (3-stage fleet loop)

Target architecture for real rental agencies (MVP keeps 6 core zones without DB/auth; config-driven `InspectionProfile` expands to 10-12 agency zones - 4 corners, 4 wheels, windshield, dashboard/odometer/fuel - without UI changes):

1. **Fleet baseline (agency):** each vehicle stores its latest 6 `.avif` photos, `SHA-256` digests, and known marks. The accepted return state from customer A automatically becomes the baseline for customer B.
2. **Pre-contract pickup check (renter):** the renter opens a one-time browser link (no app install), captures 6 photos, and checks parity against the fleet baseline *before* signing or driving away — catching missed marks from the previous rental.
3. **Return comparison:** 6 return photos are compared against the signed pickup state to separate *new damage*, *pre-existing wear*, and *filtered noise* (shadows, reflections, dust).

## Commands

- `pnpm install` — install dependencies
- `pnpm dev` — start local dev server (`http://localhost:3000`)
- `pnpm exec tsc --noEmit` — type-check
- `pnpm test` — run unit tests (`node --test tests/*.test.ts`, requires Node 24+)
- `pnpm test:e2e` — run Playwright E2E suite against production `next start` (run `pnpm exec playwright install chromium` once)
- `pnpm benchmark:baseline` — recompute `lib/generated/sample-baseline.ts`
- `pnpm benchmark:vl` — run live Nebius VL benchmark (requires `NEBIUS_API_KEY`)
- `pnpm build` — production build

## Environment variables

Copy `.env.example` to `.env.local` (server-side only):
- `NEBIUS_API_KEY` — required for live `POST /api/analyze` and `pnpm benchmark:vl`
- `NEBIUS_BASE_URL` — optional regional endpoint override (default `https://api.tokenfactory.nebius.com/v1/`)
- `NEBIUS_MODEL_ID` — optional model slug override (default `nvidia/nemotron-3.5-super-vl`)

## License

MIT — see `LICENSE`.
