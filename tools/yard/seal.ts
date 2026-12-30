import { readFile, readdir } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { sha } from '../edition/astra'
import { inputsHash, json } from './stock'
import { revision, digest } from './library'
import { supplementRevision, supplementDigest } from './edition'

export async function tree(folder: string) {
  const files: Record<string, string> = {}
  async function visit(dir: string) {
    const entries = await readdir(dir, { withFileTypes: true })
    for (const item of entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
      const file = join(dir, item.name)
      if (item.isDirectory()) await visit(file)
      else if (item.isFile()) {
        files[relative(folder, file).split(sep).join('/')] = sha(await readFile(file))
      } else throw Error('通常ファイル以外の配布はできません')
    }
  }
  await visit(folder)
  return files
}

export async function seal(folder: string) {
  const files = await tree(folder)
  const brief = sha(await readFile('works/afternoon/request.json'))
  const proposal = sha(await readFile('works/afternoon/answer.json'))
  return {
    workSha256: inputsHash(),
    brief,
    proposal,
    revision,
    digest,
    supplementRevision,
    supplementDigest,
    files,
  }
}
export function attest(expected: unknown, actual: unknown) {
  if (json(expected) !== json(actual))
    throw Error('入力・部品・審査済み出力のいずれかが変更されています。再検査と承認が必要です。')
}
export async function verifyRelease(folder: string) {
  const record = JSON.parse(await readFile('works/approved.json', 'utf8'))
  const run = await readFile('works/trace.json', 'utf8')
  if (
    record.action !== 'approve' ||
    record.trace !== sha(run) ||
    !JSON.parse(run).jobs.every((r: { state: string }) => r.state === 'passed')
  )
    throw Error('承認記録と検査記録が一致しません。')
  attest(record.output, await seal(folder))
}
