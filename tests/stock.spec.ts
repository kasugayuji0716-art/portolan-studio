import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { closure, extract, separate, versionRoot } from '../tools/yard/stock'
import { input } from '../tools/yard/intake'

describe('reviewed site to library', () => {
  it('matches the stored implementation and recomputes transitive usage', async () => {
    const { index, modules } = await extract()
    for (const [file, text] of Object.entries(modules)) {
      expect(readFileSync(join(versionRoot, file), 'utf8')).toBe(text)
    }
    expect(index.parts).toHaveLength(10)
    expect(index.parts.filter((p) => p.usedBy.length === 2).map((p) => p.id)).toEqual([
      'VisitDetails',
      'PlanSheet',
      'FieldGuide',
      'YardHeader',
      'YardFooter',
    ])
    expect(index.entries.Site).toContain('VisitCard')
    expect(index.entries.Guide).not.toContain('VisitCard')
    expect(index.entries.Guide).toContain('plan')
    expect(index.sourceCommit).toBe((input('division') as { sourceCommit: string }).sourceCommit)
  })
  it('keeps ideographic spaces in JSX next to expressions', async () => {
    const result = await separate({ 'Input.tsx': 'function Note(){return <p>　/　{123}</p>}' }, [
      { id: 'Note', inside: [] },
    ])
    expect(result.modules['Note.tsx']).toContain('　/　{123}')
  })
  it('rejects missing, repeated and unassigned declarations', async () => {
    const group = { id: 'Note', inside: [] }
    const source = { 'Input.tsx': 'function Note(){return null}' }
    await expect(separate(source, [])).rejects.toThrow(/未登録/)
    await expect(separate(source, [group, group])).rejects.toThrow(/重複/)
    await expect(separate(source, [{ ...group, inside: ['Missing'] }])).rejects.toThrow(/宣言なし/)
    await expect(separate({ 'Input.tsx': 'const z=1' }, [group])).rejects.toThrow(/対象外/)
    await expect(separate({ 'Input.tsx': "import {Note} from 'elsewhere'" }, [group])).rejects.toThrow(
      /未対応/,
    )
  })
  it('rejects missing dependencies, inaccessible functions and cycles', async () => {
    expect(() => closure({ A: ['B'] }, 'A')).toThrow(/依存先/)
    expect(() => closure({ A: ['B'], B: ['A'] }, 'A')).toThrow(/循環/)
    await expect(
      separate(
        {
          'Input.tsx':
            'function One(){return null} function Inner(){return null} function Two(){return <Inner/>}',
        },
        [
          { id: 'One', inside: ['Inner'] },
          { id: 'Two', inside: [] },
        ],
      ),
    ).rejects.toThrow(/非公開/)
  })
})
