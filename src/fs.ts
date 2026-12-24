import { availability, jobs, projects, repos, site, skills, type CaseStudy, type Job } from './content'

/* A read-only home folder for Finder and the terminal, generated from content.ts. */
export type App = 'resume' | 'terminal' | 'finder' | 'safari' | 'code' | 'claude' | 'telegram' | 'spotify' | 'postman'
export type FsNode = {
  name: string
  kind: 'folder' | 'text' | 'image' | 'link' | 'pdf' | 'app'
  items?: FsNode[]
  text?: string
  src?: string // image or PDF address
  caption?: string
  url?: string
  slug?: string // the case study a folder or file is about
  app?: App | 'mail'
}
const folder = (name: string, items: FsNode[], slug?: string): FsNode => ({ name, kind: 'folder', items, slug })
const text = (name: string, lines: (string | undefined | false)[], slug?: string): FsNode => ({ name, kind: 'text', text: lines.filter((l) => l !== undefined && l !== false).join('\n'), slug })
const pdf = (): FsNode => ({ name: 'resume.pdf', kind: 'pdf', src: site.resume })

const story = (c: CaseStudy) => [
  `# ${c.name}`, '', c.tagline, '', `Role: ${c.role}`, `When: ${c.year}`, `Tech: ${c.tech.join(', ')}`,
  ...c.metrics.map((m) => `${m.label}: ${m.value}`),
  c.story.context && `\n## Context\n${c.story.context}`, `\n## ${c.year.endsWith('— now') ? 'What I do' : 'What I built'}\n${c.story.built}`, c.story.result && `\n## Result\n${c.story.result}`,
]
const project = (c: CaseStudy) => folder(c.name, [
  text('README.md', story(c), c.slug),
  ...(c.gallery ?? []).map(([src, caption], i): FsNode => ({ name: `${c.slug}-${i + 1}.webp`, kind: 'image', src, caption })),
  ...(c.links?.live ? [{ name: 'Website.webloc', kind: 'link', url: c.links.live } as FsNode] : []),
  ...(c.links?.github ? [{ name: 'Source code.webloc', kind: 'link', url: c.links.github } as FsNode] : []),
], c.slug)
const job = (j: Job) => text(`${j.name}.md`, [...story(j), '\n## Highlights', ...j.bullets.map((b) => `- ${b}`)], j.slug)

export const home: FsNode = folder('~', [
  folder('Applications', [
    ...([['Finder', 'finder'], ['Safari', 'safari'], ['Resume', 'resume'], ['Terminal', 'terminal'], ['VS Code', 'code'], ['Claude', 'claude'], ['Telegram', 'telegram'], ['Spotify', 'spotify'], ['Postman', 'postman'], ['Mail', 'mail']] as const).map(([n, app]): FsNode => ({ name: `${n}.app`, kind: 'app', app })),
  ]),
  folder('Documents', [
    text('about.md', [`# ${site.name}`, site.title, '', site.bio, '', ...site.focus.map((f) => `${f.area}: ${f.tools.join(', ')}`), '', ...site.highlights.map((h) => `- ${h}`)]),
    text('skills.md', ['# Skills', '', ...skills.map((s) => `${s.group}: ${s.items.join(', ')}`)]),
    text('contact.md', ['# Contact', '', availability.open && availability.headline, `Email: ${site.email}`, `GitHub: ${site.github}`, site.linkedin && `LinkedIn: ${site.linkedin}`]),
    text('repositories.md', ['# Smaller repositories', '', ...repos.map((r) => `${r.name} (${r.tech}): ${r.text}`)]),
    pdf(),
  ]),
  folder('Experience', jobs.map(job)),
  folder('Projects', projects.map(project)),
  folder('Pictures', [
    { name: 'wallpaper.webp', kind: 'image', src: '/wallpaper.webp', caption: 'The desktop wallpaper' },
    { name: 'avatar.webp', kind: 'image', src: site.avatar, caption: site.name },
  ]),
])

/** Follow a path like a shell does. Names ignore case, as on a Mac. */
export function resolve(cwd: string[], path: string): { node: FsNode; path: string[] } | null {
  const parts = path.split('/').filter((x) => x && x !== '.')
  let out = path.startsWith('~') || path.startsWith('/') ? [] : [...cwd]
  if (parts[0] === '~') parts.shift()
  for (const part of parts) {
    if (part === '..') { out = out.slice(0, -1); continue }
    const hit = at(out)?.items?.find((n) => n.name.toLowerCase() === part.toLowerCase() || (n.kind === 'folder' && n.slug === part.toLowerCase()))
    if (!hit) return null
    out = [...out, hit.name]
  }
  return { node: at(out)!, path: out }
}
export function at(path: string[]): FsNode | undefined {
  return path.reduce<FsNode | undefined>((n, name) => n?.items?.find((x) => x.name === name), home)
}
export const kindLabel: Record<FsNode['kind'], string> = { folder: 'Folder', text: 'Markdown', image: 'WebP image', link: 'Web link', pdf: 'PDF document', app: 'Application' }
export const bytes = (n: FsNode) => (n.text === undefined ? null : new TextEncoder().encode(n.text).length)
