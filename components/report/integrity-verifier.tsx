'use client'

import { CheckCircle2, FileCheck2, ShieldAlert, Upload } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { LocaleDictionary } from '@/lib/i18n/types'
import {
  extractHashesFromJson,
  matchesExpectedHash,
  normalizeHashInput,
  sha256HexBrowser,
} from '@/lib/sha256-client'
import type { HandoverReport } from '@/lib/types'
import { cn } from '@/lib/utils'

interface VerificationResult {
  fileName: string
  computedHash: string
  matched: boolean
}

export function IntegrityVerifier({
  report,
  dictionary,
}: {
  report: HandoverReport
  dictionary: LocaleDictionary
}) {
  const reportHashes = useMemo(() => {
    const out: string[] = []
    for (const rec of [report.pickup, report.return]) {
      for (const h of rec.hashes) {
        if (h.value) {
          const norm = normalizeHashInput(h.value)
          if (norm) out.push(norm)
        }
      }
    }
    return out
  }, [report])

  const [manualHash, setManualHash] = useState('')
  const [manifestHashes, setManifestHashes] = useState<string[]>([])
  const [manifestName, setManifestName] = useState<string | null>(null)
  const [result, setResult] = useState<VerificationResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const expectedHashes = useMemo(() => {
    const manual = normalizeHashInput(manualHash)
    if (manual) return [manual]
    if (manifestHashes.length > 0) return manifestHashes
    return reportHashes
  }, [manualHash, manifestHashes, reportHashes])

  async function handleManifestFile(file: File) {
    setError(null)
    setResult(null)
    try {
      const text = await file.text()
      const hashes = extractHashesFromJson(text)
      if (hashes.length === 0) {
        setManifestHashes([])
        setManifestName(null)
        setError(dictionary.report.verifyInvalidManifest)
        return
      }
      setManifestHashes(hashes)
      setManifestName(file.name)
      setManualHash('')
    } catch {
      setError(dictionary.report.verifyInvalidManifest)
    }
  }

  async function handleCheckFile(file: File) {
    setError(null)
    setResult(null)
    if (expectedHashes.length === 0) {
      setError(dictionary.report.verifyNoExpected)
      return
    }
    const buffer = await file.arrayBuffer()
    const computedHash = await sha256HexBrowser(buffer)
    setResult({
      fileName: file.name,
      computedHash,
      matched: matchesExpectedHash(computedHash, expectedHashes),
    })
  }

  return (
    <section
      aria-labelledby="integrity-verifier-title"
      className="mt-8 rounded-lg border border-border bg-card p-5 print:hidden sm:p-6"
    >
      <div className="flex items-start gap-3">
        <FileCheck2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-foreground" />
        <div>
          <h2 id="integrity-verifier-title" className="text-base font-semibold tracking-tight">
            {dictionary.report.verifyTitle}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {dictionary.report.verifyLead}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="verify-expected-hash"
            className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
          >
            {dictionary.report.verifyHashLabel}
          </label>
          <input
            id="verify-expected-hash"
            type="text"
            value={manualHash}
            onChange={(e) => {
              setManualHash(e.target.value)
              setResult(null)
            }}
            placeholder={dictionary.report.verifyHashPlaceholder}
            className="min-h-11 rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="verify-manifest-file"
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
            >
              <Upload aria-hidden="true" className="size-3.5" />
              {dictionary.report.verifyLoadManifest}
              <input
                id="verify-manifest-file"
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) void handleManifestFile(f)
                  e.currentTarget.value = ''
                }}
              />
            </label>
            <span className="font-mono text-[11px] text-muted-foreground">
              {manualHash.trim()
                ? normalizeHashInput(manualHash)
                  ? dictionary.report.verifySourceManual
                  : dictionary.report.verifyHashInvalid
                : manifestName
                  ? `${manifestName} (${manifestHashes.length})`
                  : `${dictionary.report.verifySourceReport} (${reportHashes.length})`}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {dictionary.report.verifyFileLabel}
          </p>
          <label
            htmlFor="verify-target-file"
            className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-border bg-background px-4 py-4 text-center transition-colors hover:bg-muted/60 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
          >
            <Upload aria-hidden="true" className="size-4 text-muted-foreground" />
            <span className="text-sm font-medium">{dictionary.report.verifyFilePrompt}</span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {dictionary.report.verifyLocalOnly}
            </span>
            <input
              id="verify-target-file"
              type="file"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void handleCheckFile(f)
                e.currentTarget.value = ''
              }}
            />
          </label>
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {result ? (
        <div
          role={result.matched ? 'status' : 'alert'}
          className={cn(
            'mt-4 rounded-md border p-4 text-sm',
            result.matched
              ? 'border-foreground/30 bg-muted/60 text-foreground'
              : 'border-damage/50 bg-damage/10 text-foreground',
          )}
        >
          <div className="flex items-center gap-2 font-semibold">
            {result.matched ? (
              <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            ) : (
              <ShieldAlert aria-hidden="true" className="size-4 shrink-0 text-damage" />
            )}
            <span>
              {result.matched
                ? dictionary.report.verifyMatch
                : dictionary.report.verifyMismatch}
            </span>
          </div>
          <p className="mt-2 font-mono text-xs text-muted-foreground break-all">
            {result.fileName}: {result.computedHash}
          </p>
        </div>
      ) : null}
    </section>
  )
}
