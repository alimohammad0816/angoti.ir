import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { appName, type AppId } from './AppIcons'
import { availability, findCase, jobs, projects, sections, site, skills, type Section } from './content'
import { at, bytes, home, resolve, type FsNode } from './fs'
import { Folder } from './icons'
import { byTouch, textAt, textItems, useMenu } from './Menu'

type Line = { kind: 'cmd' | 'out' | 'accent' | 'err'; text: string; dir?: string }
const HELP: [group: string, [string, string][]][] = [
  ['Me', [['whoami', 'who am I'], ['about', 'short bio'], ['skills', 'tech I work with'], ['experience [name]', 'jobs, or one job in full'], ['projects [name]', 'work, or one project in full'], ['hire', 'availability and contact'], ['email', 'print my email'], ['resume', 'download the resume']]],
  ['Files', [['ls [-l] [path]', 'list a folder'], ['cd [path]', 'change folder'], ['pwd', 'where am I'], ['cat <file>', 'print a file'], ['tree [path]', 'the folder as a tree'], ['find <text>', 'search file names'], ['grep <text> [path]', 'search inside files']]],
  ['Apps', [['open <name>', 'an app, file, folder, tab or project'], ['code <file>', 'open a file in VS Code'], ['safari <address>', 'open a page in Safari'], ['finder [path]', 'open a folder in Finder']]],
  ['System', [['neofetch', 'system info'], ['date · cal', 'today, and this month'], ['ping', 'time a trip to this site'], ['battery', 'your battery level'], ['say <text>', 'speak out loud'], ['theme [light|dark]', 'switch the appearance'], ['history', 'what you typed'], ['echo <text>', 'print text'], ['clear · exit', 'clean up, or close']]],
]
const NAMES = ['help', 'man', 'which', 'uname', 'uptime', 'fastfetch', 'head', 'tail', 'wc', 'sort', ...HELP.flatMap(([, c]) => c.flatMap(([n]) => n.split(' · ').map((x) => x.split(' ')[0])))]
const TAKES_FILES = ['ls', 'cd', 'cat', 'tree', 'open', 'code', 'finder', 'grep', 'head', 'tail', 'wc']

/** Split on spaces, keeping quoted parts and `\ ` together. */
const words = (s: string) => [...s.matchAll(/"([^"]*)"|'([^']*)'|((?:\\.|[^\s"'])+)/g)].map((m) => m[1] ?? m[2] ?? m[3].replace(/\\(.)/g, '$1'))
const pipes = (s: string) => (s.match(/(?:"[^"]*"|'[^']*'|[^|"'])+|["']/g) ?? []).map((x) => x.trim())
const month = (now: Date) => {
  const first = new Date(now.getFullYear(), now.getMonth(), 1).getDay(), days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const cells = [...Array(first).fill('  '), ...Array.from({ length: days }, (_, i) => String(i + 1).padStart(2))]
  return [now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), 'Su Mo Tu We Th Fr Sa', ...Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) => cells.slice(i * 7, i * 7 + 7).join(' '))].join('\n')
}
const tree = (n: FsNode, pad = ''): string[] => (n.items ?? []).flatMap((x, i, all) => {
  const last = i === all.length - 1
  return [`${pad}${last ? '└── ' : '├── '}${x.name}`, ...tree(x, `${pad}${last ? '    ' : '│   '}`)]
})
const every = (n: FsNode, path: string[]): [FsNode, string][] => (n.items ?? []).flatMap((x): [FsNode, string][] => [[x, [...path, x.name].join('/')], ...every(x, [...path, x.name])])

export default function Terminal({ titlebar, goSection, openCase, toggleTheme, exit, launch, openUrl, openFolder, openCode }: {
  titlebar: ReactNode; goSection: (s: Section) => void; openCase: (slug: string) => void; toggleTheme: () => void; exit: () => void
  launch: (app: AppId) => void; openUrl: (url: string) => void; openFolder: (path: string[]) => void; openCode: (path: string[]) => void
}) {
  const [lines, setLines] = useState<Line[]>(() => [
    { kind: 'out', text: `Last login: ${new Date().toDateString()} on ttys001` },
    { kind: 'out', text: "Welcome. Type 'help' to see what I can do, or 'ls' to look around." },
  ])
  const [value, setValue] = useState('')
  const menu = useMenu()
  const [cwd, setCwd] = useState<string[]>([])
  const history = useRef<string[]>([])
  const cursor = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const job = useRef(0) // a new number cancels a running ping
  useEffect(() => {
    // Opened from search, the desktop may still be hidden, so try until focus lands.
    let tries = 0
    const id = setInterval(() => {
      input.current?.focus({ preventScroll: true })
      if (document.activeElement === input.current || ++tries > 40) clearInterval(id)
    }, 60)
    return () => { clearInterval(id); job.current++ }
  }, [])
  useEffect(() => { body.current!.scrollTop = body.current!.scrollHeight }, [lines])

  const dir = ['~', ...cwd].join('/')
  const print = (text: string, kind: Line['kind'] = 'out') => setLines((l) => [...l, { kind, text }])

  const ping = async () => {
    const me = ++job.current
    print(`PING ${location.host}`)
    for (let i = 0; i < 4; i++) {
      const t = performance.now()
      const ok = await fetch(`/favicon.ico?${Date.now()}`, { method: 'HEAD', cache: 'no-store' }).then((r) => r.ok, () => false)
      if (job.current !== me) return
      print(ok ? `reply from ${location.host}: seq=${i} time=${Math.round(performance.now() - t)} ms` : `request ${i} failed`, ok ? 'out' : 'err')
      await new Promise((r) => setTimeout(r, 400))
      if (job.current !== me) return
    }
  }
  const battery = async () => {
    const b = await (navigator as { getBattery?: () => Promise<{ level: number; charging: boolean }> }).getBattery?.().catch(() => null)
    print(b ? `${Math.round(b.level * 100)}%${b.charging ? ', charging' : ', on battery'}` : 'This browser does not share the battery level.')
  }

  const run = (raw: string) => {
    let out: Line[] = []
    const say = (text: string, kind: Line['kind'] = 'out') => out.push({ kind, text })
    const [head = '', ...filters] = pipes(raw)
    const [typed = '', ...args] = words(head)
    const cmd = typed.toLowerCase(), arg = args.join(' '), slug = args.join('-').toLowerCase()
    const plain = args.filter((a) => !a.startsWith('-'))
    const find = (path = '') => { const r = resolve(cwd, path); if (!r) say(`${cmd}: ${path}: No such file or directory`, 'err'); return r }
    const show = (s: string) => {
      const c = findCase(s) ?? [...projects, ...jobs].find((x) => x.name.toLowerCase() === arg.toLowerCase())
      if (!c) return false
      say(`opening ${c.name}…`)
      openCase(c.slug)
      return true
    }
    const read = (path: string) => {
      const r = find(path)
      if (!r) return null
      if (r.node.kind === 'folder') return say(`${cmd}: ${path}: Is a directory`, 'err'), null
      if (r.node.kind === 'link') return r.node.url!
      if (r.node.text === undefined) return say(`${cmd}: ${path}: Not a text file. Try 'open'.`, 'err'), null
      return r.node.text
    }
    switch (cmd) {
      case '': break
      case 'help': HELP.forEach(([g, list], i) => { say(`${i ? '\n' : ''}${g}`); list.forEach(([a, b]) => say(`  ${a.padEnd(22)}${b}`, 'accent')) }); say('\nTab completes names, ↑ recalls, Ctrl+C cancels, Ctrl+L clears. Pipes work: cat skills.md | grep data'); break
      case 'man': case 'which': {
        const hit = HELP.flatMap(([, l]) => l).find(([n]) => n.split(' · ').some((x) => x.split(' ')[0] === arg.toLowerCase()))
        if (!arg) say(`usage: ${cmd} <command>`, 'err')
        else if (cmd === 'which') say(NAMES.includes(arg.toLowerCase()) ? `/usr/bin/${arg.toLowerCase()}` : `${arg} not found`)
        else say(hit ? `${hit[0]}\n    ${hit[1]}` : `No manual entry for ${arg}`, hit ? 'out' : 'err')
        break
      }
      case 'whoami': say(`${site.name}, ${site.title}`); break
      case 'about': say(site.bio); break
      case 'skills': skills.forEach((s) => say(`${s.group.padEnd(16)}${s.items.join(', ')}`)); break
      case 'experience': case 'projects':
        if (!arg) (cmd === 'projects' ? projects : jobs).forEach((c) => say(`  ${c.slug.padEnd(18)}${c.name}: ${c.tagline}`))
        else if (!show(slug)) say(`not found: ${arg}`, 'err')
        break
      case 'pwd': say(['/Users', site.handle, ...cwd].join('/')); break
      case 'cd': { const r = find(plain[0]?.length ? plain[0] : '~'); if (r) { if (r.node.kind === 'folder') setCwd(r.path); else say(`cd: not a directory: ${plain[0]}`, 'err') } break }
      case 'ls': case 'll': {
        const r = find(plain[0])
        if (!r) break
        const list = r.node.items ?? [r.node], long = cmd === 'll' || args.some((a) => /^-\w*l/.test(a))
        if (long) list.forEach((n) => say(`${n.items ? 'dr-xr-xr-x' : '-r--r--r--'}  ${site.handle}  ${String(n.items ? n.items.length : bytes(n) ?? '-').padStart(6)}  ${n.name}${n.items ? '/' : ''}`, n.items ? 'accent' : 'out'))
        else say(list.map((n) => (n.items ? `${n.name}/` : n.name)).join(filters.length ? '\n' : '   '))
        break
      }
      case 'tree': { const r = find(plain[0]); if (r) say([r.path.at(-1) ?? '~', ...tree(r.node)].join('\n')); break }
      case 'cat': case 'less': case 'more': if (!plain.length) say(`usage: ${cmd} <file>`, 'err'); plain.forEach((x) => { const t = read(x); if (t !== null) say(t) }); break
      case 'find': { if (!arg) { say('usage: find <text>', 'err'); break } const hits = every(home, ['~']).filter(([n]) => n.name.toLowerCase().includes(arg.toLowerCase())); say(hits.map(([, x]) => x).join('\n') || `nothing matches ${arg}`); break }
      case 'grep': {
        if (!plain[0]) { say('usage: grep <text> [path]', 'err'); break }
        const r = find(plain[1])
        if (!r) break
        const files = r.node.items ? every(r.node, []) : [[r.node, r.node.name] as [FsNode, string]]
        const hits = files.flatMap(([n, p]) => (n.text ?? '').split('\n').filter((l) => l.toLowerCase().includes(plain[0].toLowerCase())).map((l) => `${p}: ${l}`))
        say(hits.join('\n') || 'no matches')
        break
      }
      case 'open': {
        if (!arg) { say('usage: open <name>', 'err'); break }
        if (/^https?:\/\//i.test(arg)) { say('opening Safari…'); openUrl(arg); break }
        const s = sections.find((x) => x === slug || (x === 'hire' && slug === 'hire-me'))
        const app = (Object.keys(appName) as AppId[]).find((a) => a === slug || appName[a].toLowerCase() === arg.toLowerCase())
        const r = resolve(cwd, arg)
        if (r && (r.path.length || arg === '.' || arg === '~')) {
          say(`opening ${r.path.at(-1) ?? 'Home'}…`)
          const n = r.node
          if (n.items) openFolder(r.path)
          else if (n.url) openUrl(n.url)
          else if (n.app) launch(n.app)
          else if (n.src) window.open(n.src, '_blank', 'noopener')
          else openCode(r.path)
        } else if (s) { say(`opening ${s}…`); goSection(s) } else if (app) { say(`opening ${appName[app]}…`); launch(app) } else if (!show(slug)) say(`not found: ${arg}`, 'err')
        break
      }
      case 'code': { if (!arg) { launch('code'); break } const r = find(arg); if (r) { if (r.node.text === undefined) say(`code: ${arg}: Not a text file`, 'err'); else openCode(r.path) } break }
      case 'safari': openUrl(!arg ? '' : /^https?:\/\//i.test(arg) ? arg : `https://${arg}`); break
      case 'finder': { const r = find(arg); if (r) { if (r.node.items) openFolder(r.path); else say(`finder: ${arg}: Not a folder`, 'err') } break }
      case 'neofetch': case 'fastfetch':
        say(`${site.handle}@portfolio`, 'accent')
        say(`OS        Portfolio OS\nHost      three.js ${innerWidth <= 820 ? 'iPhone' : 'laptop'}\nShell     zsh (pretend)\nUptime    ${Math.floor(performance.now() / 60000)} min\nStack     ${site.focus.map((f) => f.area).join(', ')}\nProjects  ${projects.length}\nTheme     ${document.documentElement.dataset.theme}\nViewport  ${innerWidth}×${innerHeight}`)
        break
      case 'uname': say(args.includes('-a') ? 'PortfolioOS angoti.ir 1.0 three.js React' : 'PortfolioOS'); break
      case 'uptime': say(`up ${Math.floor(performance.now() / 60000)} min, 1 user`); break
      case 'date': say(new Date().toString()); break
      case 'cal': say(month(new Date())); break
      case 'echo': say(arg); break
      case 'history': say(history.current.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n')); break
      case 'say': if (!arg) say('usage: say <text>', 'err'); else if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(arg)); else say('This browser cannot speak.', 'err'); break
      case 'hire': say(availability.open ? availability.headline : 'Not taking new projects right now.'); say(availability.meta.join(' · ')); say(site.email, 'accent'); break
      case 'email': say(site.email, 'accent'); break
      case 'resume': { const a = document.createElement('a'); a.href = site.resume; a.download = ''; a.click(); say('downloading…'); break }
      case 'theme': if (arg && !['light', 'dark'].includes(slug)) { say('usage: theme [light|dark]', 'err'); break } if (document.documentElement.dataset.theme !== slug) toggleTheme(); say('done'); break
      case 'ping': case 'battery': break
      case 'clear': job.current++; setLines([]); return
      case 'exit': exit(); return
      case 'sudo': say('Nice try.', 'err'); break
      case 'rm': case 'mv': case 'cp': case 'touch': case 'mkdir': say(`${cmd}: Read-only file system`, 'err'); break
      default: say(`zsh: command not found: ${typed}`, 'err')
    }
    for (const f of filters) {
      const [name = '', ...a] = words(f)
      if (out.some((l) => l.kind === 'err')) break
      let rows = out.flatMap((l) => l.text.split('\n'))
      const n = parseInt(a.join('').replace(/\D/g, ''), 10) || 10
      if (name === 'grep') rows = rows.filter((l) => l.toLowerCase().includes((a[0] ?? '').toLowerCase()))
      else if (name === 'head') rows = rows.slice(0, n)
      else if (name === 'tail') rows = rows.slice(-n)
      else if (name === 'sort') rows = [...rows].sort()
      else if (name === 'wc') rows = [`${rows.length} lines, ${rows.join(' ').split(/\s+/).filter(Boolean).length} words`]
      else { out = [{ kind: 'err', text: `zsh: command not found: ${name}` }]; break }
      out = [{ kind: 'out', text: rows.join('\n') }]
    }
    setLines((l) => [...l, { kind: 'cmd', text: raw, dir }, ...out])
    if (cmd === 'ping') ping()
    if (cmd === 'battery') battery()
  }

  const complete = () => {
    const m = value.match(/^(.*?)((?:\\.|[^\s\\])*)$/)!
    const before = m[1], part = m[2].replace(/\\(.)/g, '$1')
    let options: string[]
    if (!before.trim()) options = NAMES.filter((n) => n.startsWith(part.toLowerCase()))
    else if (['projects', 'experience'].includes(before.trim())) options = (before.trim() === 'projects' ? projects : jobs).map((c) => c.slug).filter((s) => s.startsWith(part.toLowerCase()))
    else if (TAKES_FILES.includes(before.trim().split(/\s+/)[0])) {
      const cut = part.lastIndexOf('/') + 1, base = part.slice(0, cut)
      const node = base ? resolve(cwd, base)?.node : at(cwd)
      options = (node?.items ?? []).filter((n) => n.name.toLowerCase().startsWith(part.slice(cut).toLowerCase())).map((n) => `${base}${n.name}${n.items ? '/' : ''}`)
    } else return
    options = [...new Set(options)]
    if (!options.length) return
    let common = options[0]
    for (const o of options) while (!o.toLowerCase().startsWith(common.toLowerCase())) common = common.slice(0, -1)
    if (options.length > 1 && common.length <= part.length) return setLines((l) => [...l, { kind: 'cmd', text: value, dir }, { kind: 'out', text: options.join('   ') }])
    setValue(before + common.replace(/ /g, '\\ ') + (options.length === 1 && !common.endsWith('/') ? ' ' : ''))
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) return
    e.stopPropagation()
    const h = history.current, key = e.key.toLowerCase()
    if (e.key === 'Enter') {
      e.preventDefault() // or the same key press clicks whatever takes focus next
      if (value.trim()) h.push(value)
      cursor.current = h.length
      job.current++
      run(value)
      setValue('')
    } else if (e.ctrlKey && key === 'l') { e.preventDefault(); setLines([]) }
    else if (e.ctrlKey && key === 'u') { e.preventDefault(); setValue('') }
    else if (e.ctrlKey && key === 'c' && input.current!.selectionStart === input.current!.selectionEnd && !getSelection()?.toString()) {
      e.preventDefault()
      job.current++
      if ('speechSynthesis' in window) speechSynthesis.cancel()
      setLines((l) => [...l, { kind: 'cmd', text: `${value}^C`, dir }])
      setValue('')
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      cursor.current = Math.max(0, Math.min(h.length, cursor.current + (e.key === 'ArrowUp' ? -1 : 1)))
      setValue(h[cursor.current] ?? '')
    } else if (e.key === 'Tab' && value && !e.shiftKey) { e.preventDefault(); complete() }
  }
  const onContextMenu = (e: MouseEvent) => {
    if (byTouch(e)) return
    const text = textAt(e)
    menu.open(e, [
      ...(text ? textItems(text, openUrl) : [{ label: 'Copy' }]),
      { label: 'Paste', run: navigator.clipboard?.readText ? () => { navigator.clipboard.readText().then((t) => setValue((v) => v + t.replace(/\s*\n\s*/g, ' ').trimEnd())).catch(() => {}).finally(() => input.current?.focus()) } : undefined },
      null, { label: 'Clear', run: () => { job.current++; setLines([]); input.current?.focus() } }, { label: 'New Finder Window Here', icon: <Folder />, run: () => openFolder(cwd) },
    ])
  }
  return (
    <>
      {titlebar}
      <div className="term-body" ref={body} data-scroll onContextMenu={onContextMenu} onClick={() => !getSelection()?.toString() && input.current?.focus()}>
        {lines.map((l, i) => <div key={i} className={`term-line t-${l.kind}`}>{l.kind === 'cmd' && <><b>{l.dir}</b> <span>❯ </span></>}{l.text}</div>)}
        <div className="term-inputrow"><b>{dir}</b><span>❯</span>
          <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} aria-label="Terminal input" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
        </div>
      </div>
    </>
  )
}
