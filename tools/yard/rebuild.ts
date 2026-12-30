import { produce, data } from './compile'
import { versionRoot } from './stock'

export async function rebuild(out: string, site = data(), folder = versionRoot) {
  const [{ Site }, { Guide }] = await Promise.all([
    import('../../registry/v3/Site'),
    import('../../registry/v3/Guide'),
  ])
  return produce(out, folder, site, { Site, Guide })
}
