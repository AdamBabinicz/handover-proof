# HandoverProof

Neutral, tamper-evident car rental handover inspector (pickup vs. return) built for renters protecting deposits and small rental agencies.

**Live preview:** https://handover-proof-flax.vercel.app

Stack: **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **sharp** (AVIF + SHA-256), browser **IndexedDB** + **Web Crypto**, **Playwright**, and an OpenAI-compatible **Nebius Token Factory** vision client targeting **NVIDIA Nemotron 3.5 Super VL**.

## Current status

### Working now (verified in production & CI)
- **Real AVIF normalization (`POST /api/convert-avif`)**: validates uploaded image bytes (JPEG, PNG, WebP, HEIC/HEIF, AVIF up to 15 MB), EXIF auto-rotate, resize inside `1600px`, in-memory AVIF conversion via `sharp`, preserves already-compact AVIF bytes, and returns real `X-SHA256`, dimensions, and size headers (verified working on Vercel serverless).
- **Privacy-first local session persistence (`lib/session-store.ts`)**: converted `.avif` `Blob` files and their real `SHA-256` hashes persist in browser **IndexedDB** across reloads/tab restarts until cleared. Users can download each `.avif` file individually or export a `handoverproof.session/v1` **JSON manifest**.
- **Client-side SHA-256 integrity verifier (`components/report/integrity-verifier.tsx`)**: on `/report`, drop any saved `.avif` photo to compute its `SHA-256` digest via Web Crypto locally in the browser and compare against the active report, a loaded manifest JSON, or a pasted 64-char hash — instantly flagging even a 1-byte modification.
- **Deterministic pixel-diff baseline (`lib/pixel-diff.ts` + `scripts/run-benchmark.ts`)**: measures exact RGBA change %, connected regions (iterative BFS), and runtime latency on the 3 bundled sample pairs into `lib/generated/sample-baseline.ts`.
- **Verified sample report digests (`lib/report.ts`)**: reports attach real 64-char `SHA-256` digests computed from `public/samples/*.avif` bytes (findings remain labeled preview data until live VL inference runs).
- **Nebius Token Factory vision client (`lib/nebius-client.ts`, `POST /api/analyze`, `GET /api/status`)**: fail-closed server routes requiring `NEBIUS_API_KEY`, configurable regional `NEBIUS_BASE_URL` / `NEBIUS_MODEL_ID`, strict base64 data-URL validation, 30s timeout, JSON parsing with `STAGE` bounding-box clamping, and token-based cost calculation.
- **Production hardening & SEO**: 6/6 Open Graph + Twitter Card metadata with `1200x630` `og-image.png`, brand-matched adaptive favicon suite (`icon.svg`, multi-size `favicon.ico`, `apple-icon.png`, `icon-192/512`, `manifest.webmanifest`), localized `robots.txt` + `sitemap.xml` (`hreflang` EN/PL), security headers (`nosniff`, `DENY`, `strict-origin-when-cross-origin`, `COOP`, `HSTS`), zero inline `style` attributes in app UI, Polish orphan typography, and GitHub Actions CI.
- **Automated verification**: **27 unit tests** (`node --test tests/*.test.ts`), **10 Playwright E2E tests** (`pnpm test:e2e`), and mobile PageSpeed Insights **100 / 100 / 100 / 100 + 2/2**.

### Pending live credentials & field data
- Live **NVIDIA Nemotron 3.5 Super VL** inference and the VL benchmark column await `NEBIUS_API_KEY` (plus confirming the exact model slug and regional `NEBIUS_BASE_URL` in the Token Factory catalog).
- Run `pnpm benchmark:vl` once credentials are set to populate real latency, token usage, and cost measurements (`scripts/run-vl-benchmark.ts` fails closed without a key).
- Replace the illustrative `public/samples/*.avif` placeholders with well-aligned real pickup/return car photos before final demo recording.

## Commands

- `pnpm install` — install dependencies
- `pnpm dev` — start local dev server (`http://localhost:3000`)
- `pnpm exec tsc --noEmit` — type-check
- `pnpm test` — run unit tests (`node --test tests/*.test.ts`)
- `pnpm test:e2e` — run Playwright E2E suite against production `next start`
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
