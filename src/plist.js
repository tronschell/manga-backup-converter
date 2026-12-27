const APPLE_EPOCH = 978_307_200_000

export function readPlist(data) {
  if (data.toString('latin1', 0, 8) !== 'bplist00') return null
  const trailer = data.length - 32
  const offsetSize = data[trailer + 6]
  const refSize = data[trailer + 7]
  const count = Number(data.readBigUInt64BE(trailer + 8))
  const top = Number(data.readBigUInt64BE(trailer + 16))
  const table = Number(data.readBigUInt64BE(trailer + 24))
  const unsigned = (at, size) => {
    let value = 0
    for (let i = 0; i < size; i++) value = value * 256 + data[at + i]
    return value
  }
  const read = (index, depth) => {
    if (depth > 64 || index >= count) throw new Error('Damaged backup')
    const at = unsigned(table + index * offsetSize, offsetSize)
    const kind = data[at] >> 4
    const info = data[at] & 15
    let length = info
    let start = at + 1
    if (info === 15 && kind >= 4) {
      const size = 1 << (data[at + 1] & 15)
      length = unsigned(at + 2, size)
      start = at + 2 + size
    }
    const child = (i) => read(unsigned(start + i * refSize, refSize), depth + 1)
    if (kind === 0) return info === 9 ? true : info === 8 ? false : null
    if (kind === 1) return info === 3 ? Number(data.readBigInt64BE(at + 1)) : unsigned(at + 1, 1 << info)
    if (kind === 2) return info === 2 ? data.readFloatBE(at + 1) : data.readDoubleBE(at + 1)
    if (kind === 3) return new Date(APPLE_EPOCH + data.readDoubleBE(at + 1) * 1000)
    if (kind === 4) return data.subarray(start, start + length)
    if (kind === 5) return data.toString('latin1', start, start + length)
    if (kind === 6) return Buffer.from(data.subarray(start, start + length * 2)).swap16().toString('utf16le')
    if (kind === 10) return Array.from({ length }, (_, i) => child(i))
    if (kind === 13) return Object.fromEntries(Array.from({ length }, (_, i) => [child(i), child(length + i)]))
    throw new Error('Damaged backup')
  }
  return read(top, 0)
}
