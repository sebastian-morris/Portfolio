import { marked } from 'marked'

export interface Media {
  src: string
  caption?: string
  kind: 'image' | 'video'
}

export interface Link {
  label: string
  url: string
}

export interface Entry {
  slug: string
  section: 'projects' | 'experiences' | 'education'
  /** Kept out of the shop + lists (frontmatter `hidden: true`). */
  hidden?: boolean
  title: string
  subtitle?: string
  date?: string
  role?: string
  summary?: string
  tags: string[]
  media: Media[]
  links: Link[]
  html: string
}

/**
 * Every Markdown file in src/content/<section>/<slug>.md becomes an entry.
 * Frontmatter supports `key: value` scalars and `- item` lists.
 * Media lines: `- /media/foo.webp | Optional caption`
 * Link lines:  `- Label | https://…`
 */
const files = import.meta.glob('./content/**/*.md', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>

function parseFrontmatter(raw: string): { data: Record<string, string | string[]>; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!m) return { data: {}, body: raw }
  const data: Record<string, string | string[]> = {}
  let listKey: string | null = null
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const item = /^\s*-\s+(.*)$/.exec(line)
    if (item && listKey) {
      ;(data[listKey] as string[]).push(unquote(item[1]))
      continue
    }
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line)
    if (kv) {
      const [, key, value] = kv
      if (value === '') {
        data[key] = []
        listKey = key
      } else if (value.startsWith('[') && value.endsWith(']')) {
        data[key] = value
          .slice(1, -1)
          .split(',')
          .map((s) => unquote(s.trim()))
          .filter(Boolean)
        listKey = null
      } else {
        data[key] = unquote(value)
        listKey = null
      }
    }
  }
  return { data, body: m[2] }
}

function unquote(s: string) {
  return s.replace(/^["'](.*)["']$/, '$1')
}

const str = (v: unknown) => (typeof v === 'string' ? v : undefined)
const list = (v: unknown) => (Array.isArray(v) ? v : typeof v === 'string' ? [v] : [])

function pipe(s: string): [string, string | undefined] {
  const i = s.indexOf('|')
  return i < 0 ? [s.trim(), undefined] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]
}

export const entries: Record<string, Entry> = {}

for (const [path, raw] of Object.entries(files)) {
  const parts = path.split('/')
  const slug = parts[parts.length - 1].replace(/\.md$/, '')
  const dir = parts[parts.length - 2]
  const section: Entry['section'] = dir === 'experiences' || dir === 'education' ? dir : 'projects'
  const { data, body } = parseFrontmatter(raw)
  entries[slug] = {
    slug,
    section,
    title: str(data.title) ?? slug,
    subtitle: str(data.subtitle),
    date: str(data.date),
    role: str(data.role),
    summary: str(data.summary),
    tags: list(data.tags),
    media: list(data.media).map((m) => {
      const [src, caption] = pipe(m)
      return { src, caption, kind: /\.(mp4|webm|mov)$/i.test(src) ? 'video' : 'image' }
    }),
    links: list(data.links).map((l) => {
      const [label, url] = pipe(l)
      return { label, url: url ?? label }
    }),
    html: marked.parse(body, { async: false }) as string,
    hidden: str(data.hidden) === 'true',
  }
}

export const entryList = (section: Entry['section']) =>
  Object.values(entries)
    .filter((e) => e.section === section && !e.hidden)
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
