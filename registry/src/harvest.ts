import { readFile, writeFile } from 'node:fs/promises'
import { references } from './references'
import { extract } from './extract'
const output = []
const documents = new Map<string, string>()
for (const { file, ...source } of references()) {
  const remote = async () => {
    const response = await fetch(source.document, {
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) throw Error('Reference is not available: ' + source.id)
    return response.text()
  }
  const html =
    documents.get(file) ??
    (await (process.env.REFERENCE_DIR
      ? readFile(process.env.REFERENCE_DIR + '/' + file + '.html', 'utf8')
      : remote()))
  documents.set(file, html)
  const evidence = await extract(html, source.selector)
  console.log(source.id, evidence.signature.slice(0, 10), evidence.outline.slice(0, 94))
  output.push({ ...source, ...evidence })
}
const destination = 'registry/source/references.json'
const contents = JSON.stringify(output, null, 2) + '\n'
if (process.argv.includes('--check')) {
  if ((await readFile(destination, 'utf8')) !== contents)
    throw Error('公開例の構造が変化しました。出典と差分を確認してください。')
} else await writeFile(destination, contents)
