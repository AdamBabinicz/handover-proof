import assert from 'node:assert/strict'
import test from 'node:test'
import { applyLocaleTypography } from '../lib/i18n/typography.ts'

const NBSP = '\u00A0'

test('binds Polish single- and short-word orphans with NBSP', () => {
  const input = 'Przy zwrocie i przy wydaniu nieobecne na zdj\u0119ciu z wydania, ale nie narusza lakieru i jest w normie.'
  const output = applyLocaleTypography(input, 'pl')

  assert.ok(output.includes(`Przy${NBSP}zwrocie`), output)
  assert.ok(output.includes(`przy${NBSP}wydaniu`), output)
  assert.ok(output.includes(`na${NBSP}zdj\u0119ciu`), output)
  assert.ok(output.includes(`z${NBSP}wydania`), output)
  assert.ok(output.includes(`nie${NBSP}narusza`), output)
  assert.ok(output.includes(`i${NBSP}jest`), output)
  assert.ok(output.includes(`w${NBSP}normie`), output)
})

test('leaves English text completely free of NBSP', () => {
  const input = 'A car handover in a quiet lot to check a scratch on the door.'
  assert.equal(applyLocaleTypography(input, 'en'), input)
  assert.equal(applyLocaleTypography(input, 'en').includes(NBSP), false)
})

test('skips URLs, filenames, paths and uppercase codes', () => {
  const input = 'Zobacz w https://example.com/a/b oraz plik w bumper-before.avif i kod HP-PREVIEW-FRONT-BUMPER-SCRATCH w SHA-256 i /api/convert-avif.'
  const output = applyLocaleTypography(input, 'pl')

  assert.ok(output.includes('https://example.com/a/b'), output)
  assert.ok(output.includes('bumper-before.avif'), output)
  assert.ok(output.includes('HP-PREVIEW-FRONT-BUMPER-SCRATCH'), output)
  assert.ok(output.includes('SHA-256'), output)
  assert.ok(output.includes('/api/convert-avif'), output)
})

test('is idempotent when applied twice', () => {
  const input = 'Stan auta w dniu odbioru i zwrotu bez zmian na lakierze.'
  const once = applyLocaleTypography(input, 'pl')
  const twice = applyLocaleTypography(once, 'pl')
  assert.equal(twice, once)
})
