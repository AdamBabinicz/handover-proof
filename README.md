# HandoverProof

Neutral, tamper-evident car rental handover inspector (pickup vs. return) built for renters protecting deposits and small rental agencies.

Stack: **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **sharp** (AVIF + SHA-256), and an OpenAI-compatible **Nebius Token Factory** vision client targeting **NVIDIA Nemotron 3.5 Super VL**.

## Current status

### Working now
- `POST /api/convert-avif`: validates uploaded images (JPEG, PNG, WebP, HEIC/HEIF, AVIF up to 15 MB), EXIF auto-rotate, resize inside `1600px`, in-memory AVIF conversion (`sharp`), preserves already-compact AVIF bytes, returns real `X-SHA256`, dimensions, and size headers.
- `lib/pixel-diff.ts` + `scripts/run-benchmark.ts`: deterministic RGBA pixel-diff baseline measured on the 3 bundled sample pairs, saved to `lib/generated/sample-baseline.ts`.
- `lib/report.ts`: sample reports attach real 64-char SHA-256 digests computed from `public/samples/*.avif` bytes (findings remain labeled preview data until live inference runs).
- `lib/nebius-client.ts`, `POST /api/analyze`, `GET /api/status`: fail-closed server routes requiring `NEBIUS_API_KEY`, strict base64 data-URL and zone validation, 30s timeout, JSON parsing with `STAGE` bounding-box clamping, and token-based cost calculation.
- Inspect live zone check: sends normalized AVIF bytes to `POST /api/analyze` when both pickup and return photos exist; honestly surfaces HTTP `503 nebius-not-configured` without fabricating findings when no key is set.
- Localized EN/PL routing (`/en/*`, `/pl/*`), system-aware light/dark theme, zero inline `style` attributes, and Polish orphan typography (`lib/i18n/typography.ts`).

### Pending live credentials & field data
- Live Nemotron 3.5 Super VL inference and the VL benchmark column await `NEBIUS_API_KEY` (and confirmation of the exact model slug in the Token Factory catalog).
- Bundled `public/samples/*.avif` pairs are illustrative placeholders; replace them with well-aligned real car photos before final benchmarking.

## Commands

- `pnpm install` — install dependencies
- `pnpm dev` — start local dev server (`http://localhost:3000`)
- `pnpm exec tsc --noEmit` — type-check
- `pnpm test` — run unit tests (`node --test tests/*.test.ts`)
- `pnpm benchmark:baseline` — recompute `lib/generated/sample-baseline.ts`
- `pnpm build` — production build

## Environment variables

Copy `.env.example` to `.env.local` (server-side only):
- `NEBIUS_API_KEY` — required for live `POST /api/analyze`
- `NEBIUS_BASE_URL` — optional (default `https://api.tokenfactory.nebius.com/v1/`)
- `NEBIUS_MODEL_ID` — optional (default `nvidia/nemotron-3.5-super-vl`)

## License

MIT — see `LICENSE`.
