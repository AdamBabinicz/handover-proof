import assert from 'node:assert/strict'
import test from 'node:test'
import en from '../lib/i18n/en.ts'
import pl from '../lib/i18n/pl.ts'

function leaves(val: unknown, prefix = ''): Map<string, string> {
  const out = new Map<string, string>()
  if (typeof val === 'string') { out.set(prefix, val); return out }
  if (Array.isArray(val)) {
    val.forEach((v, i) => leaves(v, `${prefix}[${i}]`).forEach((s, k) => out.set(k, s)))
    return out
  }
  if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      leaves(v, prefix ? `${prefix}.${k}` : k).forEach((s, lk) => out.set(lk, s))
    }
  }
  return out
}

test('EN and PL dictionaries share 1:1 keys and non-empty strings', () => {
  const a = leaves(en), b = leaves(pl)
  assert.deepEqual([...a.keys()].filter((k) => !b.has(k)), [])
  assert.deepEqual([...b.keys()].filter((k) => !a.has(k)), [])
  for (const [k, v] of a) assert.ok(v.trim().length > 0, `empty en.${k}`)
  for (const [k, v] of b) assert.ok(v.trim().length > 0, `empty pl.${k}`)
})

test('source dictionaries contain no raw NBSP', () => {
  for (const [name, dict] of [['en', en], ['pl', pl]] as const) {
    for (const [k, v] of leaves(dict)) assert.equal(v.includes('\u00A0'), false, `NBSP in ${name}.${k}`)
  }
})
