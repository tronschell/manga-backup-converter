import { gunzipSync, inflateSync } from 'node:zlib'

const LARGEST = 512 << 20

function fields(data) {
  const out = []
  let i = 0
  const varint = () => {
    let value = 0n
    for (let shift = 0n; shift < 64n; shift += 7n) {
      if (i >= data.length) throw new Error('Truncated backup')
      const byte = data[i++]
      value |= BigInt(byte & 0x7f) << shift
      if (byte < 0x80) return value
    }
    throw new Error('Damaged backup')
  }
  const take = (count) => {
    if (count > data.length - i) throw new Error('Truncated backup')
    return data.subarray(i, (i += count))
  }
  while (i < data.length) {
    const key = varint()
    const number = Number(key >> 3n)
    const type = Number(key & 7n)
    if (type === 0) out.push({ number, value: varint() })
    else if (type === 1) out.push({ number, bytes: take(8) })
    else if (type === 2) out.push({ number, bytes: take(Number(varint())) })
    else if (type === 5) out.push({ number, bytes: take(4) })
    else throw new Error('Damaged backup')
  }
  return out
}

class Message {
  constructor(bytes) { this.fields = fields(bytes) }
  first(n) { return this.fields.find((f) => f.number === n) }
  text(n) { return this.first(n)?.bytes?.toString('utf8') || null }
  texts(n) { return this.fields.filter((f) => f.number === n && f.bytes).map((f) => f.bytes.toString('utf8')) }
  integer(n) { const v = this.first(n)?.value; return v === undefined ? null : BigInt.asIntN(64, v) }
  number(n) { const v = this.integer(n); return v === null ? null : Number(v) }
  integers(n) {
    return this.fields.filter((f) => f.number === n).flatMap((f) => {
      if (f.value !== undefined) return [Number(BigInt.asIntN(64, f.value))]
      const values = []
      let value = 0
      let scale = 1
      for (const byte of f.bytes) {
        value += (byte & 0x7f) * scale
        scale *= 128
        if (byte < 0x80) { values.push(value); value = 0; scale = 1 }
      }
      return values
    })
  }
  flag(n) { const v = this.first(n)?.value; return v === undefined ? null : v !== 0n }
  float(n) { const b = this.first(n)?.bytes; return b?.length === 4 ? Number(b.readFloatLE(0).toPrecision(7)) : null }
  messages(n) { return this.fields.filter((f) => f.number === n && f.bytes).map((f) => new Message(f.bytes)) }
}

const STATUS = { 1: 'ongoing', 2: 'completed', 3: 'licensed', 4: 'publishing finished', 5: 'cancelled', 6: 'on hiatus' }
const date = (ms) => (ms > 0 ? new Date(ms).toISOString() : null)

export const isTachiyomi = (data) =>
  (data[0] === 0x1f && data[1] === 0x8b) || (data[0] === 0x78 && [0x01, 0x5e, 0x9c, 0xda].includes(data[1])) || data[0] === 0x0a

export function readTachiyomi(data) {
  const raw = data[0] === 0x1f ? gunzipSync(data, { maxOutputLength: LARGEST }) : data[0] === 0x78 ? inflateSync(data, { maxOutputLength: LARGEST }) : data
  const backup = new Message(raw)
  const sources = new Map(backup.messages(101).map((s) => [String(s.integer(2) ?? 0n), s.text(1)]))
  const categories = new Map(backup.messages(2).map((c) => [c.number(2) ?? 0, c.text(1)]))
  const manga = backup.messages(1).map((m) => {
    const id = String(m.integer(1) ?? 0n)
    const history = new Map(m.messages(104).map((h) => [h.text(1), h.number(2)]))
    return {
      title: m.text(3) ?? m.text(2) ?? 'Untitled',
      author: m.text(5),
      artist: m.text(4),
      description: m.text(6),
      genres: m.texts(7),
      status: STATUS[m.number(8)] ?? null,
      cover: m.text(9),
      url: m.text(2),
      source: { id, name: sources.get(id) ?? null },
      categories: m.integers(17).map((order) => categories.get(order)).filter(Boolean),
      inLibrary: m.flag(100) ?? true,
      addedAt: date(m.number(13)),
      lastReadAt: date(Math.max(0, ...history.values())),
      chapters: m.messages(16).map((c) => ({
        title: c.text(2),
        number: c.float(9),
        url: c.text(1),
        read: c.flag(4) ?? false,
        page: c.number(6) ?? 0,
        pages: null,
        readAt: date(history.get(c.text(1)) ?? 0)
      }))
    }
  })
  return { app: backup.first(9001) ? 'Suwayomi' : 'Mihon or Tachiyomi', manga }
}
