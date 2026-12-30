import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { read } from '../tools/next/catalog'
import { verifyLibrary, remote } from '../tools/next/supply'
import { diagramIndex, embedDiagram } from '../tools/next/diagram'
import { samplesFor, parts, groups } from '../studio/src/inventory'
import { scoped } from '../tools/next/scoped'
import { promptFor, readBrief } from '../tools/yard/proposal'
import { acquire } from '../tools/yard/library'
import { fileKey } from '../tools/next/browser'
import { home } from '../studio/paths'
import { auditLinks } from '../tools/next/links'
import { demoIds } from '../studio/src/demoIds'

describe('versioned Next.js library', () => {
  it('verifies the manifest before touching listed files', async () => {
    let calls = 0
    await expect(
      verifyLibrary(async () => {
        calls++
        return '{"files":{"../missing":"0"}}'
      }),
    ).rejects.toThrow(/台帳/)
    expect(calls).toBe(1)
    await expect(remote('../bad.tsx')).rejects.toThrow(/ファイル名/)
  })
  it('fails the build if even one reviewed component changed', async () => {
    await expect(
      verifyLibrary(async (key) => (key === 'select/TimeSlot.tsx' ? 'broken' : read(key))),
    ).rejects.toThrow(/TimeSlot/)
    expect(await verifyLibrary()).toMatchObject({ files: 48, components: 43, categories: 10 })
  })
  it('keeps the self-contained diagram and sample list synchronized', () => {
    const html = readFileSync('studio/docs/architecture.html', 'utf8')
    expect(embedDiagram(html)).toEqual(html)
    expect(embedDiagram(html.replace(diagramIndex(), '{}'))).toEqual(html)
    expect(groups.map((c) => c.count).reduce((a, b) => a + b)).toBe(parts.length)
    const files = parts.flatMap((p) => samplesFor(p.id).map((s) => s.file))
    expect(new Set(files).size).toBe(59)
    expect(parts.filter((p) => !p.usesContext)).toHaveLength(28)
    for (const file of files)
      expect(readFileSync('studio/specimens/' + file.split('/').at(-1)).length).toBeGreaterThan(300)
  })
  it('sends reviewed contracts for all categories without source or arbitrary executable code', async () => {
    const { index } = await acquire('local')
    const prompt = promptFor(readBrief(), index, true)
    const model = JSON.parse(prompt.split('\n').at(-1)!)
    expect(model.registry.parts).toHaveLength(43)
    expect(Object.keys(model.registry.categories)).toHaveLength(10)
    expect(model.registry.parts.find((p: { id: string }) => p.id === 'VisitCard').components).toContain(
      'TimeSlot',
    )
    const choices = model.registry.parts.find((p: { id: string }) => p.id === 'ChoiceGroup')
    expect(choices.host).toContain('44px')
    expect(choices.parents.length).toBeGreaterThan(0)
    expect(choices.role).toBe('選択')
    expect(prompt).toContain('Next.js')
    expect(prompt).not.toContain('import {')
    expect(prompt.length).toBeLessThan(60000)
  })
  it('isolates sample styles inside responsive queries', () => {
    const css = scoped(':root{--ink:black}@media(max-width:500px){button,a{color:red}}')
    expect(css).toContain('.oy-example{--ink:black}')
    expect(css).toContain('.oy-example button,.oy-example a')
  })
  it('offers examples only for registered parts, with no duplicate entries', () => {
    expect(new Set(demoIds).size).toBe(demoIds.length)
    for (const id of demoIds) expect(parts.some((p) => p.id === id)).toBe(true)
  })
  it('checks assets, fragment links and self-contained diagram entries in exported HTML', async () => {
    const files = { 'index.html': '', 'architecture.html': '', 'x.jpg': '' }
    const run = (body: string) =>
      auditLinks('.', files, async (name) => (name === 'index.html' ? body : ''))
    await expect(
      run(
        '<img src="x.jpg"><a href="architecture.html#parts/TimeSlot">map</a><a href="https://example.org/">ref</a>',
      ),
    ).resolves.toEqual({ html: 2, localReferences: 2, externalLinks: 1 })
    await expect(run('<img src="no-file.jpg">')).rejects.toThrow(/未配信/)
    await expect(run('<a href="architecture.html#parts/Missing">map</a>')).rejects.toThrow(/ID/)
    await expect(run('<img src="https://example.org/x.jpg">')).rejects.toThrow(/範囲外/)
  })
  it('only maps routes under the configured base path', () => {
    expect(fileKey('/library/')).toBeNull()
    expect(fileKey(home + 'library/TimeSlot/')).toBe('library/TimeSlot/index.html')
    expect(fileKey(home + '__next.%24job.txt')).toBe('__next.$job.txt')
  })
})
