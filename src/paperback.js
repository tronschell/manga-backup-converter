import { readZip } from './zip.js'

const TABLES = [
  ['__CHAPTER_PROGRESS_MARKER', 'markers'],
  ['__CHAPTER', 'chapters'],
  ['__LIBRARY_MANGA', 'library'],
  ['__SOURCE_MANGA', 'sources'],
  ['__MANGA_INFO', 'info']
]
const APPLE_EPOCH = 978_307_200
const reference = (v) => (typeof v?.id === 'string' ? v.id : null)
const date = (seconds) => (typeof seconds === 'number' && seconds > -APPLE_EPOCH && seconds < 4e9 ? new Date((seconds + APPLE_EPOCH) * 1000).toISOString() : null)

export const isPaperback = (data) => data[0] === 0x50 && data[1] === 0x4b

export function readPaperback(data) {
  const tables = { markers: {}, chapters: {}, library: {}, sources: {}, info: {} }
  let found = false
  for (const entry of readZip(data)) {
    const file = entry.name.split('/').pop().toUpperCase()
    const table = TABLES.find(([prefix]) => file.startsWith(prefix))?.[1]
    if (!table) continue
    Object.assign(tables[table], JSON.parse(entry.read().toString('utf8')))
    found = true
  }
  if (!found) throw new Error('Not a Paperback backup')

  const saved = new Map(Object.values(tables.library).map((entry) => [reference(entry.primarySource), entry]))
  const chaptersOf = new Map()
  for (const [id, chapter] of Object.entries(tables.chapters)) {
    const owner = reference(chapter.sourceManga)
    if (!chaptersOf.has(owner)) chaptersOf.set(owner, [])
    chaptersOf.get(owner).push([id, chapter])
  }
  const markerOf = new Map(Object.values(tables.markers).map((marker) => [reference(marker.chapter), marker]))

  const manga = Object.entries(tables.sources).filter(([, source]) => source.sourceId !== 'Paperback').map(([id, source]) => {
    const info = tables.info[reference(source.mangaInfo)] ?? {}
    const entry = saved.get(id)
    const tags = (info.tags ?? []).flatMap((group) => group.tags ?? []).map((tag) => tag.label).filter(Boolean)
    return {
      title: info.titles?.[0] ?? source.mangaId ?? 'Untitled',
      author: info.author || null,
      artist: info.artist || null,
      description: info.desc || null,
      genres: tags,
      status: typeof info.status === 'string' ? info.status.toLowerCase() : null,
      cover: info.image || null,
      url: source.mangaId ?? null,
      source: { id: source.sourceId ?? null, name: source.sourceId ?? null },
      categories: (entry?.libraryTabs ?? []).map((tab) => tab.name).filter(Boolean),
      inLibrary: Boolean(entry),
      addedAt: date(entry?.dateBookmarked),
      lastReadAt: date(entry?.lastRead),
      chapters: (chaptersOf.get(id) ?? []).map(([key, chapter]) => {
        const marker = markerOf.get(key)
        return {
          title: chapter.name || null,
          number: typeof chapter.chapNum === 'number' ? chapter.chapNum : null,
          url: chapter.chapterId ?? null,
          read: marker?.completed === true,
          page: marker ? (marker.lastPage ?? 0) + 1 : 0,
          pages: marker?.totalPages || null,
          readAt: date(marker?.time)
        }
      })
    }
  })
  return { app: 'Paperback', manga }
}
