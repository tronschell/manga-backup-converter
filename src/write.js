const cell = (value) => {
  let text = value === null || value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}
const read = (m) => m.chapters.filter((c) => c.read).length
const latest = (m) => m.chapters.filter((c) => c.read && c.number !== null && c.number >= 0).reduce((most, c) => Math.max(most ?? 0, c.number), null)
const plain = (text) => String(text ?? '').replace(/[\\`*_[\]<>|]/g, '\\$&').replace(/\s+/g, ' ')

export const writers = {
  json: (backup) => JSON.stringify(backup, null, 2) + '\n',
  csv: (backup) => [
    ['Title', 'Author', 'Status', 'Source', 'Categories', 'Chapters', 'Read', 'Latest Read', 'Last Read', 'Added', 'URL'],
    ...backup.manga.map((m) => [m.title, m.author, m.status, m.source.name ?? m.source.id, m.categories.join('; '), m.chapters.length, read(m), latest(m), m.lastReadAt, m.addedAt, m.url])
  ].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n',
  md: (backup) => [
    '| Title | Source | Read | Last read |',
    '| --- | --- | --- | --- |',
    ...backup.manga.map((m) => `| ${plain(m.title)} | ${plain(m.source.name ?? m.source.id)} | ${read(m)} / ${m.chapters.length} | ${m.lastReadAt?.slice(0, 10) ?? ''} |`)
  ].join('\n') + '\n'
}
