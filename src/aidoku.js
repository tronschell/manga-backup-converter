import { readPlist } from './plist.js'

const STATUS = { 1: 'ongoing', 2: 'completed', 3: 'cancelled', 4: 'on hiatus' }
const key = (...parts) => parts.join('\n')
const date = (v) => {
  const value = v instanceof Date ? v : typeof v === 'number' ? new Date(v * 1000) : null
  return value && value.getTime() > 0 ? value.toISOString() : null
}

export const isAidoku = (data) => data.toString('latin1', 0, 8) === 'bplist00' || data[0] === 0x7b

export function readAidoku(data) {
  const backup = readPlist(data) ?? JSON.parse(data.toString('utf8'))
  if (!Array.isArray(backup.manga) && !Array.isArray(backup.library)) throw new Error('Not an Aidoku backup')
  const library = new Map((backup.library ?? []).map((entry) => [key(entry.sourceId, entry.mangaId), entry]))
  const history = new Map((backup.history ?? []).map((h) => [key(h.sourceId, h.mangaId, h.chapterId), h]))
  const chapters = new Map()
  for (const chapter of backup.chapters ?? []) {
    const owner = key(chapter.sourceId, chapter.mangaId)
    if (!chapters.has(owner)) chapters.set(owner, [])
    chapters.get(owner).push(chapter)
  }
  const manga = (backup.manga ?? []).map((m) => {
    const id = key(m.sourceId, m.id)
    const entry = library.get(id)
    return {
      title: m.title ?? m.id,
      author: m.author || null,
      artist: m.artist || null,
      description: m.desc || null,
      genres: m.tags ?? [],
      status: STATUS[m.status] ?? null,
      cover: m.cover || null,
      url: m.url || m.id,
      source: { id: m.sourceId, name: m.sourceId },
      categories: entry?.categories ?? [],
      inLibrary: Boolean(entry),
      addedAt: date(entry?.dateAdded),
      lastReadAt: date(entry?.lastRead),
      chapters: (chapters.get(id) ?? []).map((c) => {
        const h = history.get(key(c.sourceId, c.mangaId, c.id))
        return {
          title: c.title || null,
          number: typeof c.chapter === 'number' ? Number(c.chapter.toPrecision(7)) : null,
          url: c.url || c.id,
          read: h?.completed === true,
          page: Math.max(h?.progress ?? 0, 0),
          pages: h?.total || null,
          readAt: date(h?.dateRead)
        }
      })
    }
  })
  return { app: 'Aidoku', manga }
}
