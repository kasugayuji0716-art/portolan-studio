import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import type { Brief } from '../src/core/model'
import { recordingSchema, engineName } from '../src/core/proposal'

const executable = fileURLToPath(new URL('../.artifacts/portolan-on-device', import.meta.url))

// The executable path and arguments are fixed. A brief is always stdin, never a command.
export function runOnDevice(brief: Brief, signal: AbortSignal): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const process = execFile(
      executable,
      [],
      { signal, encoding: 'utf8', maxBuffer: 65536 },
      (error, stdout) => {
        if (error) return reject(error)
        try {
          resolve(JSON.parse(stdout))
        } catch {
          reject(new SyntaxError('Invalid model JSON'))
        }
      },
    )
    process.stdin?.on('error', reject)
    process.stdin?.end(JSON.stringify(brief))
  })
}

export async function recordProposal(brief: Brief, signal: AbortSignal, run = runOnDevice) {
  const start = performance.now()
  const proposal = await run(brief, signal)
  signal.throwIfAborted()
  return recordingSchema.parse({
    engine: engineName,
    brief,
    proposal,
    capturedAt: new Date().toISOString(),
    elapsedMs: Math.round(performance.now() - start),
  })
}
