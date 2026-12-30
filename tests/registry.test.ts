import { afterEach, expect, it, vi } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { digest } from '../registry/src/digest'
import { extract } from '../registry/src/extract'
import {
  catalogRelease,
  libraryDigest,
  readStock,
  registryURL,
  storeParts,
  verifyLibrary,
} from '../src/director/registry'
import { referenceFromHTML, sampleURL } from '../src/director/reference'
import { inspectLibrary, resolveDirective } from '../src/director/contracts'
import { css, lib, raw, record, result } from './helpers'
import { cases } from '../src/director/replay'

afterEach(() => vi.unstubAllGlobals())
it('pins the manifest, style and raw release', async () => {
  expect(catalogRelease).toMatch(/^[a-f0-9]{40}$/)
  expect(registryURL).toContain('/' + catalogRelease + '/registry/v1/')
  expect(await digest(raw)).toBe(libraryDigest)
  expect((await verifyLibrary(raw, css, 'snapshot')).stock).toEqual(lib.stock)
  await expect(verifyLibrary(raw + ' ', css, 'external')).rejects.toThrow('ハッシュ')
  await expect(verifyLibrary(raw, css + ' ', 'local')).rejects.toThrow('スタイル')
  expect(() => inspectLibrary({ ...lib, photos: [...lib.photos, lib.photos[0]] })).toThrow('重複')
})
it('checks every photo in the release and every reference fingerprint', async () => {
  const ids = new Set(
    cases
      .flatMap((c) => c.directive.sections.flatMap((s) => [s.photo, ...s.items.map((r) => r.photo)]))
      .filter(Boolean),
  )
  expect(lib.photos).toHaveLength(15)
  expect(readdirSync('public/photographs').filter((f) => f.endsWith('.jpg'))).toHaveLength(15)
  for (const photo of lib.photos) {
    const file = readFileSync('public/photographs/' + photo.id + '.jpg')
    expect(file.length).toEqual(photo.bytes)
    expect(file[0]).toBe(255)
    expect(await digest(Uint8Array.from(file).buffer)).toEqual(photo.hash)
    expect(ids.has(photo.id)).toBe(true)
  }
  expect(lib.stock.filter((p) => p.basis)).toHaveLength(8)
  expect(lib.sources).toHaveLength(10)
  for (const s of lib.sources)
    expect(await digest(JSON.stringify([s.outline, s.layout]))).toBe(s.signature)
})
it('extracts a selected public structure and drops markup, attributes, links and original content', async () => {
  const out = await extract(
    '<div><section id="sample" class="row-cols-lg-3 hello" onclick="unsafe()"><script>unsafe()</script><img src="https://private.invalid"><strong>Private</strong><custom-name>Hello</custom-name><form><button/></form><svg><text/></svg></section></div>',
    '#sample',
  )
  expect(out.outline).toBe('section(img,strong,group)')
  expect(out.layout).toEqual(['row-cols-lg-3'])
  expect(JSON.stringify(out)).not.toMatch(/hello|unsafe|private|onClick|https|custom-name/i)
  expect(
    (
      await extract(
        '<section class="row-cols-lg-3"><img><strong>Different</strong><custom></custom></section>',
      )
    ).signature,
  ).toBe(out.signature)
})
it('rejects unsafe or oversized reference input', async () => {
  for (const fragment of [
    '<style>body{}</style>',
    '<img>',
    '<div>'.repeat(30),
    '<section>' + '<b></b>'.repeat(305),
    'a'.repeat(400001),
  ]) {
    await expect(extract(fragment)).rejects.toThrow()
  }
  for (const url of [
    'file:///tmp/sample',
    'http://test.invalid',
    'https://name:user@test.invalid/',
    'https://test.invalid/?key=private',
    'https://test.invalid/#fragment',
  ])
    await expect(referenceFromHTML(url, '<div><h2></h2></div>')).rejects.toThrow()
})
it('maps the first-party HTML sample to a novel two-column photo and detail component', async () => {
  const html = readFileSync('public/reference.html', 'utf8')
    .split('<!-- portolan-reference -->')[1]
    .split('<!-- end-reference -->')[0]
  const evidence = await referenceFromHTML(sampleURL, html)
  const plan = record('photo-class')
  expect(() => resolveDirective(plan, lib)).toThrow('参考元')
  expect(() => resolveDirective(record('cape'), lib, [], evidence)).toThrow('採用')
  expect(resolveDirective(plan, lib, [], evidence).created[0].basis).toBe(evidence.id)
})
function local() {
  let data = '[]'
  vi.stubGlobal('localStorage', {
    getItem: () => data,
    setItem: (_: string, next: string) => {
      data = next
    },
  })
  return {
    read: () => data,
    write: (s: string) => {
      data = s
    },
  }
}
it('keeps recipes only, checks fingerprints, and does not overwrite damaged storage', async () => {
  const storage = local()
  const out = await storeParts(result('family'), [], lib)
  expect(out.warning).toBe('')
  expect((await readStock(lib)).items).toEqual(out.items)
  expect(storage.read()).not.toMatch(/1,200|2,400|岬のアトリエ|10:00/)
  const corrupt = storage.read().replace('人数別の合計料金', '変更された名前')
  storage.write(corrupt)
  expect((await readStock(lib)).warning).toBeTruthy()
  expect((await storeParts(result('coffee'), [], lib)).warning).toBeTruthy()
  expect(storage.read()).toBe(corrupt)
})
it('merges non-conflicting new parts across tabs and deduplicates the same part', async () => {
  local()
  await storeParts(result('family'), [], lib)
  const merged = await storeParts(result('coffee'), [], lib)
  expect(merged.items.map((r) => r.recipe.id)).toEqual(['party-fares', 'course-switch'])
  await storeParts(result('family'), [], lib)
  expect((await readStock(lib)).items).toHaveLength(2)
})
it('returns a reusable in-memory part if local storage is denied', async () => {
  vi.stubGlobal('localStorage', {
    getItem() {
      throw Error('denied')
    },
  })
  const saved = await storeParts(result('family'), [], lib)
  expect(saved.warning).toContain('このタブ')
  expect(saved.items).toHaveLength(1)
})
