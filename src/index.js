import { isAidoku, readAidoku } from './aidoku.js'
import { isPaperback, readPaperback } from './paperback.js'
import { isTachiyomi, readTachiyomi } from './tachiyomi.js'
import { writers } from './write.js'

export const formats = Object.keys(writers)

export function readBackup(bytes) {
  const data = Buffer.from(bytes.buffer ?? bytes, bytes.byteOffset ?? 0, bytes.byteLength)
  if (isPaperback(data)) return readPaperback(data)
  if (isAidoku(data)) return readAidoku(data)
  if (isTachiyomi(data)) return readTachiyomi(data)
  throw new Error('Not a manga backup')
}

export function writeBackup(backup, format) {
  const write = writers[format]
  if (!write) throw new Error(`Formats: ${formats.join(', ')}`)
  return write(backup)
}
