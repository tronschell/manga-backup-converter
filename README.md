<p align="center"><a href="https://projectexia.com/?utm_source=github&utm_medium=listing&utm_campaign=home&utm_content=manga-backup-converter"><img src="assets/header.png" alt="Manga Backup Converter"></a></p>

<p align="center">Convert Mihon, Tachiyomi, Suwayomi, Paperback and Aidoku backups to CSV, JSON or Markdown</p>

<p align="center">
  <a href="https://projectexia.com/?utm_source=github&utm_medium=listing&utm_campaign=home&utm_content=manga-backup-converter#download"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/get-exia-dark.svg"><img src="assets/get-exia-light.svg" height="56" alt="Get Exia"></picture></a>
  <a href="https://projectexia.com/?utm_source=github&utm_medium=listing&utm_campaign=home&utm_content=manga-backup-converter"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/website-dark.svg"><img src="assets/website-light.svg" height="56" alt="Website"></picture></a>
  <a href="https://discord.gg/6d5DN9DvUU"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/discord-dark.svg"><img src="assets/discord-light.svg" height="56" alt="Discord"></picture></a>
</p>

<p align="center"><a href="https://projectexia.com/guides/import-from-apps/?utm_source=github&utm_medium=listing&utm_campaign=import-from-apps&utm_content=manga-backup-converter"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/in-exia-dark.svg"><img src="assets/in-exia-light.svg" width="846" alt="Import your library into Exia"></picture></a></p>

<p align="center"><img src="assets/formats.png" alt="Mihon, Tachiyomi, Suwayomi, Paperback and Aidoku to CSV, JSON and Markdown"></p>

## Supported backups

| App | Backup |
| :-- | :-- |
| Mihon | `.tachibk` |
| Tachiyomi | `.tachibk` `.proto.gz` |
| Suwayomi | `.tachibk` `.proto.gz` |
| Paperback | `.pas4` |
| Aidoku | `.aib` `.json` |

## Output

| File | Opens in |
| :-- | :-- |
| `.csv` | Google Sheets, Excel, Numbers |
| `.json` | Scripts and apps |
| `.md` | Notion, Obsidian, GitHub |

## Usage

```sh
npx github:tronschell/manga-backup-converter backup.tachibk library.csv
```

```
Mihon or Tachiyomi · 214 titles · 18,392 chapters
```

## Use in code

```js
import { readFileSync } from 'node:fs'
import { readBackup } from 'manga-backup-converter'

const { app, manga } = readBackup(readFileSync('backup.tachibk'))

for (const { title, source, chapters } of manga) {
  console.log(title, source.name, chapters.filter((c) => c.read).length)
}
```

## Get Exia

<a href="https://projectexia.com/?utm_source=github&utm_medium=listing&utm_campaign=home&utm_content=manga-backup-converter#download"><img src="assets/exia.jpg" alt="Project Exia on a Mac, iPhone, iPad and Apple TV"></a>

<a href="https://projectexia.com/?utm_source=github&utm_medium=listing&utm_campaign=home&utm_content=manga-backup-converter#download"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/try-exia-dark.svg"><img src="assets/try-exia-light.svg" width="846" alt="Try Exia free"></picture></a>

## License

[MIT](LICENSE)
