import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { site, jobs, projects, skills, availability } from './src/content.ts'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

/** Fills index.html from src/content.ts: meta tags, JSON-LD and the plain resume. */
function contentPlugin(): Plugin {
  const title = `${site.name} — ${site.title}`
  const desc = `${title}. ${site.bio}`.slice(0, 300)
  const resume = `
    <h1>${esc(site.name)}</h1><p>${esc(site.title)}</p><ul>${site.focus.map((f) => `<li>${esc(f.area)}: ${esc(f.tools.join(', '))}</li>`).join('')}</ul><p>${esc(site.bio)}</p>
    <h2>Experience</h2><ul>${jobs.map((j) => `<li><strong>${esc(j.role)}, ${esc(j.name)}</strong> (${esc(j.year)}) — ${esc(j.summary)}</li>`).join('')}</ul>
    <h2>Projects</h2><ul>${projects.map((p) => `<li><strong>${esc(p.name)}</strong> — ${esc(p.tagline)}</li>`).join('')}</ul>
    <h2>Skills</h2><p>${esc(skills.flatMap((s) => s.items).join(', '))}</p>
    <h2>Contact</h2><p>${availability.open ? esc(availability.headline) + '. ' : ''}<a href="mailto:${esc(site.email)}">${esc(site.email)}</a> · <a href="${esc(site.github)}">GitHub</a>${site.linkedin ? ` · <a href="${esc(site.linkedin)}">LinkedIn</a>` : ''}${site.x ? ` · <a href="${esc(site.x)}">X</a>` : ''}</p>`
  const ld = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Person', name: site.name, url: site.url,
    jobTitle: site.title, sameAs: [site.github, site.linkedin, site.x].filter(Boolean),
  }).replace(/</g, '\\u003c')
  const vars: Record<string, string> = { title: esc(title), desc: esc(desc), url: esc(site.url), name: esc(site.name), resume, ld }
  return {
    name: 'content',
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/%(\w+)%/g, (m, k) => vars[k] ?? m) },
  }
}

/** Fetches the 3D scene alongside the main script instead of after it has run. */
const preloadScene = (): Plugin => ({
  name: 'preload-scene',
  transformIndexHtml: {
    order: 'post',
    handler: (_, { bundle }) => Object.values(bundle ?? {}).flatMap((c) => c.type === 'chunk' && c.facadeModuleId?.endsWith('/src/Scene.tsx')
      ? [{ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: `/${c.fileName}` }, injectTo: 'head' as const }] : []),
  },
})

export default defineConfig({ plugins: [react(), contentPlugin(), preloadScene()], build: { chunkSizeWarningLimit: 1200 } })
