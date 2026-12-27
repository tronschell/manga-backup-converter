#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'
import { parseArgs } from 'node:util'
import { formats, readBackup, writeBackup } from '../src/index.js'

const { positionals, values } = parseArgs({ allowPositionals: true, options: { to: { type: 'string' }, help: { type: 'boolean', short: 'h' } } })
const [input, output] = positionals

if (!input || values.help) {
  console.log(`manga-backup <backup> [output] [--to ${formats.join('|')}]`)
  process.exit(values.help ? 0 : 1)
}

const count = (n, word) => `${n.toLocaleString('en')} ${word}${n === 1 ? '' : 's'}`

try {
  const backup = readBackup(readFileSync(input))
  const chapters = backup.manga.reduce((sum, m) => sum + m.chapters.length, 0)
  const format = values.to ?? (output ? extname(output).slice(1) : null)
  const text = format ? writeBackup(backup, format) : null
  if (output) writeFileSync(output, text)
  else if (text) process.stdout.write(text)
  console.error(`${backup.app} · ${count(backup.manga.length, 'title')} · ${count(chapters, 'chapter')}`)
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
