import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { availability, findCase, jobs, projects, sections, site, skills, type Section } from './content'

type Line = { kind: 'cmd' | 'out' | 'accent' | 'err'; text: string }
const HELP: [string, string][] = [
  ['help', 'show this list'], ['whoami', 'who am I'], ['about', 'short bio'], ['skills', 'tech I work with'],
  ['experience', 'jobs · experience <slug> opens a case study'], ['projects', 'my work · projects <slug> opens one'],
  ['open <name>', 'open a tab, a job or a project'], ['neofetch', 'system info'], ['hire', 'availability + contact'],
  ['email', 'print my email'], ['resume', 'download the resume'], ['theme', 'switch light and dark'], ['clear · exit', ''],
]
const NAMES = ['help', 'whoami', 'about', 'skills', 'experience', 'projects', 'open', 'neofetch', 'hire', 'email', 'resume', 'theme', 'clear', 'exit']

export default function Terminal({ titlebar, goSection, openCase, toggleTheme, exit }: {
  titlebar: ReactNode; goSection: (s: Section) => void; openCase: (slug: string) => void; toggleTheme: () => void; exit: () => void
}) {
  const [lines, setLines] = useState<Line[]>(() => [
    { kind: 'out', text: `Last login: ${new Date().toDateString()} on ttys001` },
    { kind: 'out', text: "Welcome — type 'help' to see what I can do." },
  ])
  const [value, setValue] = useState('')
  const history = useRef<string[]>([])
  const cursor = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Opened from search, the desktop may still be hidden, so try until focus lands.
    let tries = 0
    const id = setInterval(() => {
      input.current?.focus({ preventScroll: true })
      if (document.activeElement === input.current || ++tries > 40) clearInterval(id)
    }, 60)
    return () => clearInterval(id)
  }, [])
  useEffect(() => { body.current!.scrollTop = body.current!.scrollHeight }, [lines])

  const run = (raw: string) => {
    const out: Line[] = [{ kind: 'cmd', text: raw }]
    const say = (text: string, kind: Line['kind'] = 'out') => out.push({ kind, text })
    const [cmd = '', ...rest] = raw.trim().toLowerCase().split(/\s+/)
    const arg = rest.join('-')
    const open = (slug: string) => {
      const c = findCase(slug)
      if (!c) return say(`not found: ${slug}`, 'err')
      say(`opening ${c.name}…`)
      openCase(c.slug)
    }
    switch (cmd) {
      case '': break
      case 'help': say('available commands:'); HELP.forEach(([a, b]) => say(`  ${a.padEnd(14)}${b}`, 'accent')); break
      case 'whoami': say(`${site.name} — ${site.title}`); break
      case 'about': say(site.bio); break
      case 'skills': skills.forEach((s) => say(`${s.group.padEnd(16)}${s.items.join(', ')}`)); break
      case 'experience': case 'projects':
        if (arg) open(arg)
        else (cmd === 'projects' ? projects : jobs).forEach((c) => say(`  ${c.slug.padEnd(18)}${c.name} — ${c.tagline}`))
        break
      case 'open': {
        const s = sections.find((x) => x === arg || (x === 'hire' && arg === 'hire-me'))
        if (s) { say(`opening ${s}…`); goSection(s) } else if (arg) open(arg)
        else say('usage: open <name>', 'err')
        break
      }
      case 'neofetch':
        say(`${site.handle}@portfolio`, 'accent')
        say(`OS        Portfolio OS\nHost      three.js laptop\nShell     zsh (pretend)\nStack     ${site.stack.join(', ')}\nProjects  ${projects.length}\nViewport  ${innerWidth}×${innerHeight}`)
        break
      case 'hire': say(availability.open ? availability.headline : 'Not taking new projects right now.'); say(availability.meta.join(' · ')); say(site.email, 'accent'); break
      case 'email': say(site.email, 'accent'); break
      case 'resume': { const a = document.createElement('a'); a.href = site.resume; a.download = ''; a.click(); say('downloading…'); break }
      case 'theme': toggleTheme(); say('done'); break
      case 'clear': setLines([]); return
      case 'exit': exit(); return
      case 'sudo': say('Nice try.', 'err'); break
      default: say(`zsh: command not found: ${cmd}`, 'err')
    }
    setLines((l) => [...l, ...out])
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) return
    e.stopPropagation()
    const h = history.current
    if (e.key === 'Enter') {
      e.preventDefault() // or the same key press clicks whatever takes focus next
      if (value.trim()) h.push(value)
      cursor.current = h.length
      run(value)
      setValue('')
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      cursor.current = Math.max(0, Math.min(h.length, cursor.current + (e.key === 'ArrowUp' ? -1 : 1)))
      setValue(h[cursor.current] ?? '')
    } else if (e.key === 'Tab' && value) {
      const m = NAMES.filter((n) => n.startsWith(value))
      if (m.length === 1) { e.preventDefault(); setValue(m[0]) }
    }
  }
  return (
    <>
      {titlebar}
      <div className="term-body" ref={body} data-scroll onClick={() => !getSelection()?.toString() && input.current?.focus()}>
        {lines.map((l, i) => <div key={i} className={`term-line t-${l.kind}`}>{l.text}</div>)}
        <div className="term-inputrow"><span>❯</span>
          <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} aria-label="Terminal input" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
        </div>
      </div>
    </>
  )
}
