'use client'

import { CheckCircle2, Database, FileCheck2, ShieldAlert, Upload, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { fmt } from '@/lib/i18n/format'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { avifDownloadName, loadAllStoredSlots } from '@/lib/session-store'
import {
  extractHashEntriesFromJson,
  findMatchingHashEntry,
  type NamedHashEntry,
  normalizeHashInput,
  sha256HexBrowser,
} from '@/lib/sha256-client'
import type { HandoverReport } from '@/lib/types'
import { cn } from '@/lib/utils'

interface VerificationResult {
  fileName: string
  computedHash: string
  matched: boolean
  matchedLabel: string | null
}

type SourceMode = 'report' | 'manifest' | 'session'

export function IntegrityVerifier({
  report,
  dictionary,
}: {
  report: HandoverReport
  dictionary: LocaleDictionary
}) {
  const reportEntries = useMemo<NamedHashEntry[]>(() => {
    const out: NamedHashEntry[] = []
    for (const rec of [report.pickup, report.return]) {
      for (const h of rec.hashes) {
        if (h.value) {
          const norm = normalizeHashInput(h.value)
          if (norm) out.push({ hash: norm, label: h.assetName || null })
        }
      }
    }
    return out
  }, [report])

  const [sessionEntries, setSessionEntries] = useState<NamedHashEntry[]>([])
  const [sourceMode, setSourceMode] = useState<SourceMode>('report')
  const [manualHash, setManualHash] = useState('')
  const [manifestEntries, setManifestEntries] = useState<NamedHashEntry[]>([])
  const [manifestName, setManifestName] = useState<string | null>(null)
  const [results, setResults] = useState<VerificationResult[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void loadAllStoredSlots().then((slots) => {
      if (cancelled) return
      const entries: NamedHashEntry[] = []
      for (const slot of slots) {
        const norm = slot.asset.sha256 ? normalizeHashInput(slot.asset.sha256) : null
        if (!norm) continue
        entries.push({
          hash: norm,
          label: avifDownloadName(slot.asset.zoneId, slot.asset.side, norm),
        })
      }
      setSessionEntries(entries)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const expectedEntries = useMemo<NamedHashEntry[]>(() => {
    const manual = normalizeHashInput(manualHash)
    if (manual) return [{ hash: manual, label: null }]
    if (sourceMode === 'manifest' && manifestEntries.length > 0) return manifestEntries
    if (sourceMode === 'session' && sessionEntries.length > 0) return sessionEntries
    return reportEntries
  }, [manualHash, sourceMode, manifestEntries, sessionEntries, reportEntries])

  function resetToReport() {
    setManualHash('')
    setManifestEntries([])
    setManifestName(null)
    setSourceMode('report')
    setResults([])
    setError(null)
  }

  function handleUseSession() {
    setManualHash('')
    setManifestEntries([])
    setManifestName(null)
    setSourceMode('session')
    setResults([])
    setError(null)
  }

  async function handleManifestFile(file: File) {
    setError(null)
    setResults([])
    try {
      const text = await file.text()
      const entries = extractHashEntriesFromJson(text)
      if (entries.length === 0) {
        setManifestEntries([])
        setManifestName(null)
        setSourceMode('report')
        setError(dictionary.report.verifyInvalidManifest)
        return
      }
      setManifestEntries(entries)
      setManifestName(file.name)
      setSourceMode('manifest')
      setManualHash('')
    } catch {
      setError(dictionary.report.verifyInvalidManifest)
    }
  }

  async function handleCheckFiles(files: File[]) {
    setError(null)
    setResults([])
    if (files.length === 0) return
    if (expectedEntries.length === 0) {
      setError(dictionary.report.verifyNoExpected)
      return
    }
    const computed: VerificationResult[] = []
    for (const file of files) {
      const buffer = await file.arrayBuffer()
      const computedHash = await sha256HexBrowser(buffer)
      const hit = findMatchingHashEntry(computedHash, expectedEntries)
      computed.push({
        fileName: file.name,
        computedHash,
        matched: Boolean(hit),
        matchedLabel: hit?.label ?? null,
      })
    }
    setResults(computed)
  }

  const matchedCount = results.filter((r) => r.matched).length
  const failedCount = results.length - matchedCount
  const allMatched = results.length > 0 && failedCount === 0
  const hasOverrideSource = sourceMode !== 'report' || Boolean(manualHash.trim())

  const sourceSummary = manualHash.trim()
    ? normalizeHashInput(manualHash)
      ? dictionary.report.verifySourceManual
      : dictionary.report.verifyHashInvalid
    : sourceMode === 'manifest' && manifestName
      ? `${manifestName} (${manifestEntries.length})`
      : sourceMode === 'session'
        ? `${dictionary.report.verifySourceSession} (${sessionEntries.length})`
        : `${dictionary.report.verifySourceReport} (${reportEntries.length})`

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
              setResults([])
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
            {sessionEntries.length > 0 && sourceMode !== 'session' ? (
              <button
                type="button"
                onClick={handleUseSession}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Database aria-hidden="true" className="size-3.5" />
                {dictionary.report.verifyUseSession} ({sessionEntries.length})
              </button>
            ) : null}
            {hasOverrideSource ? (
              <button
                type="button"
                onClick={resetToReport}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <X aria-hidden="true" className="size-3.5" />
                {dictionary.report.verifyUseReport}
              </button>
            ) : null}
          </div>
          <p className="font-mono text-[11px] text-muted-foreground">{sourceSummary}</p>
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
              multiple
              className="sr-only"
              onChange={(e) => {
                const files = e.target.files ? Array.from(e.target.files) : []
                if (files.length > 0) void handleCheckFiles(files)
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

      {results.length === 1 ? (
        <div
          role={results[0].matched ? 'status' : 'alert'}
          className={cn(
            'mt-4 rounded-md border p-4 text-sm',
            results[0].matched
              ? 'border-foreground/30 bg-muted/60 text-foreground'
              : 'border-damage/50 bg-damage/10 text-foreground',
          )}
        >
          <div className="flex items-center gap-2 font-semibold">
            {results[0].matched ? (
              <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            ) : (
              <ShieldAlert aria-hidden="true" className="size-4 shrink-0 text-damage" />
            )}
            <span>
              {results[0].matched
                ? dictionary.report.verifyMatch
                : dictionary.report.verifyMismatch}
            </span>
          </div>
          <p className="mt-2 font-mono text-xs text-muted-foreground break-all">
            {results[0].fileName}: {results[0].computedHash}
            {results[0].matchedLabel
              ? ` · ${dictionary.report.verifyMatchedRecord}: ${results[0].matchedLabel}`
              : ''}
          </p>
        </div>
      ) : null}

      {results.length > 1 ? (
        <div
          role={allMatched ? 'status' : 'alert'}
          className={cn(
            'mt-4 rounded-md border p-4 text-sm',
            allMatched
              ? 'border-foreground/30 bg-muted/60 text-foreground'
              : 'border-damage/50 bg-damage/10 text-foreground',
          )}
        >
          <div className="flex items-center gap-2 font-semibold">
            {allMatched ? (
              <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            ) : (
              <ShieldAlert aria-hidden="true" className="size-4 shrink-0 text-damage" />
            )}
            <span>
              {allMatched
                ? fmt(dictionary.report.verifyBatchSummaryOk, { total: String(results.length) })
                : fmt(dictionary.report.verifyBatchSummaryMismatch, {
                    matched: String(matchedCount),
                    total: String(results.length),
                    failed: String(failedCount),
                  })}
            </span>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {results.map((item, idx) => (
              <li
                key={`${item.fileName}-${idx}`}
                className="rounded-sm border border-border bg-background px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2 font-medium">
                  {item.matched ? (
                    <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0" />
                  ) : (
                    <ShieldAlert aria-hidden="true" className="size-3.5 shrink-0 text-damage" />
                  )}
                  <span className="break-all">{item.fileName}</span>
                  {item.matchedLabel ? (
                    <span className="font-mono text-[11px] text-muted-foreground">
                      → {item.matchedLabel}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 font-mono text-[11px] text-muted-foreground break-all">
                  {item.computedHash}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
