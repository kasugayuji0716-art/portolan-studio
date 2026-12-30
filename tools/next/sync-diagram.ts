import { readFile, writeFile } from 'node:fs/promises'
import { embedDiagram } from './diagram'
const file = 'studio/docs/architecture.html'
await writeFile(file, embedDiagram(await readFile(file, 'utf8')))
