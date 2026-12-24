import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { availability, jobs, playlist, projects, site, skills } from './content'
import { at, home, type FsNode } from './fs'
import { Check, Chevron, Close, Copy, Out, Pause, Play, Skip } from './icons'
import { copy, useMenu, visitTab } from './Menu'
import { songLists } from './music'
import { appName, claudeMark, type AppId } from './AppIcons'

type Frame = { bar: object; traffic: ReactNode }
const keepKeys = (e: React.KeyboardEvent) => { if (e.key !== 'Escape' && !((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) e.stopPropagation() }

/* ── VS Code: this site's own source, and the home folder ── */
const source = import.meta.glob<string>('./*.{ts,tsx,css}', { query: '?raw', import: 'default' })
const JS = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\b(import|export|from|default|const|let|function|return|if|else|for|of|in|new|await|async|type|try|catch|switch|case|break|continue|typeof|null|undefined|true|false|void|as|satisfies)\b|(\b\d[\w.]*|#[\da-f]{3,8}\b)|\b([A-Z]\w*)\b/g
const CSS = /(\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*')|(@[\w-]+|--[\w-]+)|(#[\da-f]{3,8}\b|\b\d[\w.%]*)|(\.[a-z][\w-]*)/gi
const MD = /(^- )|(`[^`]+`)|(^#+ .*$)|(https?:\/\/\S+)|(^[A-Z][\w &]+:)/gm
function paint(code: string, name: string) {
  const out: ReactNode[] = []
  let last = 0
  for (const m of code.matchAll(name.endsWith('.css') ? CSS : name.endsWith('.md') ? MD : JS)) {
    const k = m.slice(1).findIndex((g) => g !== undefined)
    out.push(code.slice(last, m.index), <span key={m.index} className={`c${k}`}>{m[0]}</span>)
    last = m.index + m[0].length
  }
  out.push(code.slice(last))
  return out
}
const texts = (n: FsNode, path: string[]): [string, string[]][] => (n.items ?? []).flatMap((x): [string, string[]][] => x.kind === 'text' ? [[[...path, x.name].join('/'), [...path, x.name]]] : texts(x, [...path, x.name]))

export function VSCode({ frame, go }: { frame: Frame; go: { path: string[]; n: number } }) {
  const wanted = go.path.length ? go.path.join('/') : 'src/content.ts'
  const [open, setOpen] = useState<string[]>([wanted])
  const [file, setFile] = useState(wanted)
  const [code, setCode] = useState<Record<string, string>>({})
  const [folded, setFolded] = useState<Record<string, boolean>>({ home: false })
  const pane = useRef<HTMLDivElement>(null)
  const docs = useMemo(() => texts(home, []), [])
  const show = (f: string) => { setOpen((o) => (o.includes(f) ? o : [...o, f])); setFile(f) }
  const first = useRef(go.n)
  useEffect(() => { if (go.n !== first.current) { first.current = go.n; if (go.path.length) show(go.path.join('/')) } }, [go])
  useEffect(() => {
    pane.current?.scrollTo(0, 0)
    if (!file || code[file] !== undefined) return
    const save = (t: string) => setCode((c) => ({ ...c, [file]: t }))
    const src = source[`./${file.slice(4)}`]
    if (file.startsWith('src/') && src) src().then(save, () => save('// Could not load this file.'))
    else save(at(file.split('/'))?.text ?? '')
  }, [file])
  const drop = (f: string) => { const rest = open.filter((x) => x !== f); setOpen(rest); if (f === file) setFile(rest.at(-1) ?? '') }
  const body = code[file]
  const painted = useMemo(() => (body === undefined ? null : paint(body, file)), [body, file])
  const count = body?.split('\n').length ?? 0
  const base = (f: string) => f.split('/').at(-1)!
  const Group = ({ id, label, files }: { id: string; label: string; files: string[] }) => <>
    <button className="v-group" aria-expanded={!folded[id]} onClick={() => setFolded((f) => ({ ...f, [id]: !f[id] }))}><Chevron size={11} />{label}</button>
    {!folded[id] && files.map((f) => <button key={f} title={f} className={`v-file${f === file ? ' active' : ''}`} onClick={() => show(f)}><i className={`v-${f.split('.').at(-1)}`} />{base(f) === 'README.md' ? f.split('/').slice(-2).join('/') : base(f)}</button>)}
  </>
  return (
    <div className="vscode" onKeyDown={keepKeys}>
      <div className="v-title" {...frame.bar}>{frame.traffic}<span>{file ? `${base(file)} — angoti.ir` : 'angoti.ir'}</span></div>
      <div className="v-main">
        <nav className="v-side" aria-label="Explorer" data-scroll>
          <strong>Explorer</strong>
          <Group id="src" label="angoti.ir/src" files={Object.keys(source).map((f) => `src/${f.slice(2)}`)} />
          <Group id="home" label="Home folder" files={docs.map(([f]) => f)} />
        </nav>
        <div className="v-edit">
          <div className="v-tabs">{open.map((f) => <span key={f} className={f === file ? 'active' : ''}><button onClick={() => setFile(f)}>{base(f)}</button><button aria-label={`Close ${base(f)}`} onClick={() => drop(f)}><Close size={11} /></button></span>)}</div>
          <div className="v-code" ref={pane} tabIndex={0} aria-label="Editor, read only" data-scroll>
            {file ? <><pre className="v-lines" aria-hidden>{Array.from({ length: count }, (_, i) => i + 1).join('\n')}</pre><pre>{painted ?? 'Loading…'}</pre></> : <p>Pick a file to read.</p>}
          </div>
        </div>
      </div>
      <div className="v-status"><a href={`${site.github}/angoti.ir`} target="_blank" rel="noreferrer">main · on GitHub</a><span>{file && `${count} lines · `}Read only</span></div>
    </div>
  )
}

/* ── Claude: a scripted demo. It "works" through real files, answers from the resume and can drive the desktop ── */
type Turn = { q: string; steps: string[]; done: number; text: string; shown: number }
export type Hands = { launch: (app: AppId) => void; openCase: (slug: string) => void; toggleTheme: () => void }
const me = site.name.split(' ')[0]
const ASKS = [`Is ${me} a good fit for a geospatial backend role?`, 'Which projects use Rust?', 'Write interview questions for me', 'Open Spotify and switch the theme']
const every = [...projects, ...jobs]
function plan(q: string, hands: Hands): { steps: string[]; text: string; act?: () => void } {
  const t = q.toLowerCase(), has = (w: string) => new RegExp(`(^|[^a-z0-9])${w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9+#])`).test(t)
  const list = (c: typeof every) => c.map((x) => `• ${x.name}: ${x.tagline}`).join('\n')
  const apps = (Object.keys(appName) as AppId[]).filter((a) => a !== 'claude' && has(appName[a]))
  const theme = /theme|dark|light|تیره|روشن/.test(t), wants = /open|launch|start|play|show|باز|پخش/.test(t)
  if ((wants && apps.length) || theme || /music|موزیک|آهنگ/.test(t)) {
    const todo = wants && apps.length ? apps : theme ? [] : ['spotify' as AppId]
    return {
      steps: ['Looking at the desktop', ...todo.map((a) => `Clicking ${appName[a]} in the Dock`), ...(theme ? ['Switching the appearance'] : [])],
      text: `Done. ${[todo.length && `I opened ${todo.map((a) => appName[a]).join(' and ')}`, theme && 'I switched the theme'].filter(Boolean).join(', and ')}. Anything else?`,
      act: () => { if (theme) hands.toggleTheme(); todo.forEach(hands.launch) },
    }
  }
  const one = every.find((c) => has(c.name) || has(c.slug))
  if (one) return { steps: ['Searching ~/Projects and ~/Experience', `Reading ${one.name}`], text: `${one.name}: ${one.tagline}.\n\n${one.story.built}${wants ? '\n\nI opened it in the Resume window.' : ''}`, act: wants ? () => hands.openCase(one.slug) : undefined }
  if (/fit|suit|hire|geo|مناسب|همکاری/.test(t)) return {
    steps: ['Reading ~/Documents/about.md', 'Reading ~/Experience/Geodad.md', 'Reading ~/Experience/MapIR.md', 'Weighing it up'],
    text: `For geospatial backend work, the resume is a strong match:\n\n• Now: ${jobs[0].role} at ${jobs[0].name}, with ${jobs[0].tech.slice(0, 2).join(', ')} and PostGIS\n• Before: ${jobs.find((x) => x.slug === 'mapir')?.role} at MapIR, on national-scale mapping projects\n• Tools: ${skills.find((s) => s.group === 'Geospatial')?.items.join(', ')}\n\nI'm part of ${me}'s website, so I may be a little biased. ${availability.open ? availability.headline + ': try the Mail icon.' : ''}`,
  }
  if (/interview|question|سؤال|سوال|مصاحبه/.test(t)) return {
    steps: ['Reading ~/Experience', 'Reading ~/Projects/Portal/README.md', 'Drafting questions'],
    text: '1. Portal runs OpenVPN from a privileged daemon, while the interface never runs as root. Why split it that way?\n2. How do you keep an exchange order in step with its transaction on the currency network?\n3. When would you extend GeoAlchemy instead of writing raw spatial SQL?\n4. How would you design one-time download links for a file service?\n5. What changes when you go from backend developer to leading a software team?',
  }
  const tech = [...new Set(every.flatMap((c) => c.tech))].find((x) => has(x))
  if (tech) { const c = every.filter((x) => x.tech.includes(tech)); return { steps: [`Searching ~/ for “${tech}”`, `Reading ${c.length} match${c.length === 1 ? '' : 'es'}`], text: `${tech} appears in ${c.length === 1 ? 'one place' : `${c.length} places`}:\n\n${list(c)}` } }
  if (/project|پروژه|نمونه/.test(t)) return { steps: ['Listing ~/Projects'], text: `There are ${projects.length} projects:\n\n${list(projects)}` }
  if (/skill|tech|stack|مهارت/.test(t)) return { steps: ['Reading ~/Documents/skills.md'], text: skills.map((s) => `${s.group}: ${s.items.join(', ')}`).join('\n') }
  if (/exper|job|work|career|سابقه|تجربه/.test(t)) return { steps: ['Listing ~/Experience'], text: jobs.map((x) => `• ${x.role}, ${x.name} (${x.year})`).join('\n') }
  if (/who (is|are)|about|summar|resume|cv|درباره|خلاصه|رزومه/.test(t)) return { steps: ['Reading ~/Documents/about.md', 'Summarizing'], text: site.bio }
  if (/^(hi|hello|hey|سلام)/.test(t)) return { steps: [], text: `Hello! I can look through ${me}'s files, answer from the resume, or open things on this desktop. What would you like?` }
  return { steps: ['Searching the home folder', 'Thinking about it a bit longer'], text: `I looked everywhere and found nothing about that. This is a small demo that only knows ${me}'s resume. Try a project, a technology, or “open Spotify”.` }
}
export function ClaudeApp({ frame, hands }: { frame: Frame; hands: Hands }) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const run = useRef(0)
  const log = useRef<HTMLDivElement>(null)
  const latest = useRef(hands)
  latest.current = hands
  useEffect(() => () => { run.current++ }, [])
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight }, [turns])
  const last = (f: (t: Turn) => Turn) => setTurns((all) => [...all.slice(0, -1), f(all.at(-1)!)])
  const ask = async (raw: string) => {
    const text = raw.trim()
    if (!text || busy) return
    const id = ++run.current, p = plan(text, latest.current)
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
    setQ('')
    setBusy(true)
    setTurns((all) => [...all, { q: text, steps: p.steps, done: 0, text: p.text, shown: 0 }])
    await wait(500)
    for (let i = 0; i < p.steps.length; i++) {
      await wait(550 + Math.random() * 450)
      if (run.current !== id) return
      last((t) => ({ ...t, done: i + 1 }))
    }
    p.act?.()
    const quick = matchMedia('(prefers-reduced-motion: reduce)').matches
    for (let n = quick ? p.text.length : 0; ; n += 4 + Math.floor(Math.random() * 5)) {
      if (run.current !== id) return
      last((t) => ({ ...t, shown: Math.min(n, p.text.length) }))
      if (n >= p.text.length) break
      await wait(24)
    }
    setBusy(false)
  }
  const stop = () => { run.current++; setBusy(false); last((t) => ({ ...t, steps: t.steps.slice(0, t.done), text: t.text.slice(0, t.shown) || 'Stopped.', shown: t.shown || 8 })) }
  const Star = ({ spin }: { spin?: boolean }) => <svg className={`cl-star${spin ? ' spin' : ''}`} viewBox="0 0 24 24" aria-hidden><path fill="#d97757" d={claudeMark} /></svg>
  return (
    <div className="claude window-main" onKeyDown={keepKeys}>
      <div className="toolbar" {...frame.bar}>{frame.traffic}<span className="toolbar-title">Claude</span><span className="cl-demo" title="Scripted answers from this resume, not a live AI">Demo</span></div>
      {!turns.length
        ? <div className="cl-body" data-scroll><Star /><h2>What can I look up for you?</h2><div className="cl-asks">{ASKS.map((a) => <button key={a} onClick={() => ask(a)}>{a}</button>)}</div></div>
        : <div className="cl-log" ref={log} role="log" data-scroll>
          {turns.map((t, i) => {
            const live = busy && i === turns.length - 1
            return (
              <div key={i} className="cl-turn">
                <div className="cl-q" dir="auto">{t.q}</div>
                {t.steps.slice(0, t.done + (live ? 1 : 0)).map((s, k) => <div key={k} className="cl-step">{k < t.done ? <Check size={13} /> : <i />}{s}</div>)}
                {t.shown > 0 && <div className="cl-a" dir="auto">{t.text.slice(0, t.shown)}</div>}
                {live && <Star spin />}
              </div>
            )
          })}
        </div>}
      <form className="cl-form" onSubmit={(e) => { e.preventDefault(); ask(q) }}>
        <textarea rows={2} value={q} dir="auto" placeholder={`Ask about ${me}, or tell me to open something`} aria-label="Message" onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(q) } }} />
        {busy ? <button type="button" className="cl-send" aria-label="Stop" onClick={stop}><b /></button> : <button className="cl-send" aria-label="Send" disabled={!q.trim()}><Chevron size={17} /></button>}
      </form>
    </div>
  )
}

/* ── Telegram: a bot that answers from the resume ── */
type Msg = { me?: boolean; text: string; at: string }
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
const COMMANDS = ['/about', '/experience', '/projects', '/skills', '/hire']
const answer = (raw: string) => {
  const t = raw.toLowerCase()
  const hit = [...projects, ...jobs].find((c) => t.includes(c.name.toLowerCase()) || t.includes(c.slug))
  if (hit) return `${hit.name}\n${hit.tagline}\n\n${hit.story.built}${hit.links?.live ?? hit.links?.github ? `\n\n${hit.links?.live ?? hit.links?.github}` : ''}`
  if (/about|who (is|are)|درباره/.test(t)) return site.bio
  if (/exper|job|work|سابقه|تجربه/.test(t)) return jobs.map((j) => `• ${j.role}, ${j.name} (${j.year})`).join('\n')
  if (/project|پروژه|نمونه/.test(t)) return `${projects.map((p) => `• ${p.name}: ${p.tagline}`).join('\n')}\n\nSend a project's name for the details.`
  if (/skill|tech|stack|مهارت/.test(t)) return skills.map((s) => `${s.group}: ${s.items.join(', ')}`).join('\n')
  if (/hire|contact|email|available|price|همکاری|تماس|ایمیل/.test(t)) return `${availability.open ? availability.headline : 'Not taking new projects right now'}.\n${site.email}\n\nThe “Message ${site.name.split(' ')[0]}” button below opens the contact form, which reaches me directly.`
  if (/^\/start|hello|^hi\b|hey|سلام/.test(t)) return `Hi! I'm an automatic bot that knows ${site.name}'s resume. Try a command below, or send the name of a project.`
  return `I only know the resume. Try ${COMMANDS.join('  ')}`
}
export function Telegram({ frame, contact }: { frame: Frame; contact: () => void }) {
  const [log, setLog] = useState<Msg[]>(() => [{ text: answer('/start'), at: clock() }])
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  useEffect(() => { end.current!.scrollTop = end.current!.scrollHeight }, [log, typing])
  useEffect(() => () => clearTimeout(timer.current), [])
  const send = (text: string) => {
    if (!text.trim() || typing) return
    setLog((l) => [...l, { me: true, text: text.trim(), at: clock() }])
    setDraft('')
    setTyping(true)
    timer.current = window.setTimeout(() => { setTyping(false); setLog((l) => [...l, { text: answer(text), at: clock() }]) }, 650)
  }
  return (
    <div className="telegram window-main" onKeyDown={keepKeys}>
      <div className="toolbar" {...frame.bar}>{frame.traffic}<img src={site.avatar} alt="" /><span className="toolbar-title">{site.name} bot<small>{typing ? 'typing…' : 'bot · automatic replies'}</small></span>
        {site.telegram && <a className="glass-btn" href={site.telegram} target="_blank" rel="noreferrer" aria-label="Open in Telegram"><Out size={16} /></a>}</div>
      <div className="tg-log" ref={end} role="log" data-scroll>{log.map((m, i) => <div key={i} dir="auto" className={`tg-msg${m.me ? ' me' : ''}`}>{m.text}<time>{m.at}</time></div>)}{typing && <div className="tg-msg tg-dots"><i /><i /><i /></div>}</div>
      <div className="tg-cmds">{COMMANDS.map((c) => <button key={c} onClick={() => send(c)}>{c}</button>)}<button className="on" onClick={contact}>Message {site.name.split(' ')[0]}</button></div>
      <form className="tg-send" onSubmit={(e) => { e.preventDefault(); send(draft) }}><input value={draft} dir="auto" placeholder="Message" aria-label="Message to the bot" onChange={(e) => setDraft(e.target.value)} /><button aria-label="Send" disabled={!draft.trim()}><Chevron size={18} /></button></form>
    </div>
  )
}

/* ── Spotify: my playlist, sorted into lists. Spotify's own player (its iFrame API) plays the songs ── */
type Player = { loadUri: (uri: string) => void; play: () => void; togglePlay: () => void; destroy: () => void; addListener: (e: string, f: (e: { data: { isPaused: boolean; position: number; duration: number } }) => void) => void }
type SpotifyApi = { createController: (el: HTMLElement, o: object, done: (c: Player) => void) => void }
let spotify: Promise<SpotifyApi> | undefined
const loadSpotify = () => (spotify ??= new Promise<SpotifyApi>((ok, no) => {
  (window as unknown as { onSpotifyIframeApiReady: (a: SpotifyApi) => void }).onSpotifyIframeApiReady = ok
  const s = document.createElement('script')
  s.src = 'https://open.spotify.com/embed/iframe-api/v1'
  s.onerror = no
  setTimeout(no, 12_000)
  document.head.append(s)
}).catch((e) => { spotify = undefined; throw e }))
const length = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const songUrl = (id: string) => `https://open.spotify.com/track/${id}`
export type Song = { title: string; artists: string; hue: number; paused: boolean; toggle: () => void; next: () => void }
export function Spotify({ frame, theme }: { frame: Frame; theme: 'dark' | 'light' }) {
  const [on, setOn] = useState(0)
  const [now, setNow] = useState<{ list: number; i: number } | null>(null)
  const [paused, setPaused] = useState(true)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [tries, setTries] = useState(0)
  const slot = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const player = useRef<Player | null>(null)
  const menu = useMenu()
  const list = songLists[on]
  const play = (l: number, i: number) => {
    const song = songLists[l].songs[i]
    if (!song || !player.current) return
    if (now?.list === l && now.i === i) return player.current.togglePlay()
    setNow({ list: l, i })
    player.current.loadUri(`spotify:track:${song[0]}`)
    player.current.play()
  }
  const step = (d: number) => { if (now) { const n = songLists[now.list].songs.length; play(now.list, (now.i + d + n) % n) } }
  const latest = useRef(step)
  latest.current = step
  useEffect(() => {
    let gone = false
    setState('loading')
    loadSpotify().then((api) => {
      if (gone || !slot.current) return
      const el = slot.current.appendChild(document.createElement('div'))
      api.createController(el, { uri: `spotify:track:${songLists[0].songs[0][0]}`, width: '100%', height: 80, theme: theme === 'dark' ? 'dark' : undefined }, (c) => {
        if (gone) return c.destroy()
        player.current = c
        let far = 0 // how far the song got. Finished: at its very end, or paused near it or back at 0
        c.addListener('ready', () => setState('ready'))
        c.addListener('playback_update', ({ data: { isPaused, position, duration } }) => {
          setPaused(isPaused)
          const over = duration > 0 && far > duration - 2500 && (position >= duration || (isPaused && (position > duration - 1500 || position === 0)))
          far = over ? 0 : isPaused ? far : position
          if (over) latest.current(1)
        })
      })
    }).catch(() => { if (!gone) setState('failed') })
    return () => { gone = true; player.current?.destroy(); player.current = null; slot.current?.replaceChildren() }
  }, [tries])
  useEffect(() => { body.current?.scrollTo(0, 0) }, [on])
  /* the phone's Dynamic Island and Control Center show the song */
  useEffect(() => {
    const song = now && songLists[now.list].songs[now.i]
    dispatchEvent(new CustomEvent<Song | null>('song', { detail: song ? { title: song[1], artists: song[2], hue: songLists[now!.list].hue, paused, toggle: () => player.current?.togglePlay(), next: () => latest.current(1) } : null }))
  }, [now, paused])
  useEffect(() => () => { dispatchEvent(new CustomEvent('song', { detail: null })) }, [])
  const minutes = Math.round(list.songs.reduce((n, s) => n + s[3], 0) / 60)
  const here = now?.list === on
  return (
    <div className="spotify" onKeyDown={keepKeys}>
      <aside className="sidebar">
        <div className="sidebar-top" {...frame.bar}>{frame.traffic}</div>
        <span className="side-label">Playlists</span>
        <nav className="tabs" aria-label="Playlists" data-scroll>{songLists.map((l, i) => <button key={l.name} className={`tab${i === on ? ' active' : ''}`} aria-current={i === on || undefined} onClick={() => setOn(i)}><i className="sp-art" style={{ ['--h' as string]: l.hue }}>♪</i>{l.name}</button>)}</nav>
      </aside>
      <div className="window-main">
        <div className="toolbar" {...frame.bar}><span className="toolbar-title">Spotify</span><a className="glass-btn" href={playlist} target="_blank" rel="noreferrer" aria-label="Open the full playlist on Spotify"><Out size={16} /></a></div>
        <div className="sp-body" ref={body} data-scroll>
          <header className="sp-head"><i className="sp-art" style={{ ['--h' as string]: list.hue }}>♪</i><div><h2>{list.name}</h2><p>{list.about}</p><p>{list.songs.length} songs, {minutes} min</p></div>
            <button className="sp-play" disabled={state !== 'ready'} aria-label={here && !paused ? 'Pause' : `Play ${list.name}`} onClick={() => (here ? player.current?.togglePlay() : play(on, 0))}>{here && !paused ? <Pause /> : <Play />}</button></header>
          <ol className="sp-songs">
            {list.songs.map(([id, title, artists, seconds], i) => {
              const live = here && now?.i === i
              return (
                <li key={id}><button className={live ? 'on' : ''} aria-current={live || undefined} disabled={state !== 'ready'} onClick={() => play(on, i)}
                  onContextMenu={(e) => menu.open(e, [{ label: live && !paused ? 'Pause' : 'Play', run: state === 'ready' ? () => play(on, i) : undefined }, null, { label: 'Open in Spotify', icon: <Out />, run: () => visitTab(songUrl(id)) }, { label: 'Copy Song Link', icon: <Copy />, run: () => copy(songUrl(id)) }])}>
                  <span className="sp-n">{live && !paused ? <i className="sp-bars"><b /><b /><b /></i> : i + 1}</span><span className="sp-title" dir="auto"><strong>{title}</strong><span>{artists}</span></span><time>{length(seconds)}</time></button></li>
              )
            })}
          </ol>
        </div>
        <div className="sp-foot">
          {state === 'failed' ? <p>Spotify's player did not load. <button onClick={() => setTries(tries + 1)}>Try again</button> or <a href={playlist} target="_blank" rel="noreferrer">open the playlist on Spotify</a>.</p> : <>
            <button aria-label="Previous song" disabled={!now} onClick={() => step(-1)}><Skip style={{ rotate: '180deg' }} /></button>
            <div className="sp-player" ref={slot} />
            <button aria-label="Next song" disabled={!now} onClick={() => step(1)}><Skip /></button></>}
        </div>
        {state !== 'failed' && <p className="sp-note">{state === 'loading' ? 'Loading Spotify’s player…' : 'Without signing in to Spotify you hear short previews.'}</p>}
      </div>
    </div>
  )
}

/* ── Postman: real requests with fetch ── */
const user = site.github.split('/').at(-1)!
const REQUESTS: [name: string, method: string, url: string][] = [
  ['GitHub profile', 'GET', `https://api.github.com/users/${user}`],
  ['Latest repositories', 'GET', `https://api.github.com/users/${user}/repos?sort=updated&per_page=5`],
  ['Languages in Portal', 'GET', `https://api.github.com/repos/${user}/portal/languages`],
  ['Resume file headers', 'HEAD', `${typeof location === 'undefined' ? '' : location.origin}${site.resume}`],
]
type Reply = { status: number; text: string; ms: number; size: number; headers: string; body: string } | { error: string }
export function Postman({ frame }: { frame: Frame }) {
  const [method, setMethod] = useState('GET')
  const [url, setUrl] = useState(REQUESTS[0][2])
  const [body, setBody] = useState('')
  const [reply, setReply] = useState<Reply | null>(null)
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState<'body' | 'headers'>('body')
  const run = useRef<AbortController>(null)
  useEffect(() => () => run.current?.abort(), [])
  const send = async (m = method, u = url) => {
    run.current?.abort()
    const ctl = new AbortController()
    run.current = ctl
    const late = setTimeout(() => ctl.abort('timeout'), 20_000)
    setBusy(true)
    setReply(null)
    try {
      const to = new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`)
      const t = performance.now(), hasBody = !['GET', 'HEAD'].includes(m) && body.trim()
      const r = await fetch(to, { method: m, signal: ctl.signal, credentials: 'omit', ...(hasBody ? { body, headers: { 'Content-Type': 'application/json' } } : {}) })
      const raw = await r.text()
      const ms = Math.round(performance.now() - t)
      let pretty = raw
      try { pretty = JSON.stringify(JSON.parse(raw), null, 2) } catch { /* not JSON */ }
      setReply({ status: r.status, text: r.statusText, ms, size: new TextEncoder().encode(raw).length, headers: [...r.headers].map(([k, v]) => `${k}: ${v}`).join('\n'), body: pretty.slice(0, 60_000) })
      setTab(m === 'HEAD' ? 'headers' : 'body')
    } catch (e) {
      if (ctl.signal.aborted && ctl.signal.reason !== 'timeout') return
      setReply({ error: ctl.signal.reason === 'timeout' ? 'No answer in 20 seconds.' : e instanceof TypeError && /URL/.test(e.message) ? 'That is not a valid address.' : 'No response. The server is unreachable, or it does not allow requests from other sites (CORS).' })
    } finally { clearTimeout(late); if (run.current === ctl) setBusy(false) }
  }
  return (
    <div className="postman" onKeyDown={keepKeys}>
      <aside className="sidebar">
        <div className="sidebar-top" {...frame.bar}>{frame.traffic}</div>
        <span className="side-label">Collection</span>
        <nav className="tabs" aria-label="Saved requests">{REQUESTS.map(([n, m, u]) => <button key={n} className={`tab${u === url && m === method ? ' active' : ''}`} onClick={() => { setMethod(m); setUrl(u); send(m, u) }}><b className={`m-${m}`}>{m}</b>{n}</button>)}</nav>
      </aside>
      <div className="window-main">
        <div className="toolbar" {...frame.bar}><span className="toolbar-title">Postman</span></div>
        <form className="pm-line" onSubmit={(e) => { e.preventDefault(); send() }}>
          <select value={method} aria-label="Method" onChange={(e) => setMethod(e.target.value)}>{['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'].map((m) => <option key={m}>{m}</option>)}</select>
          <input value={url} aria-label="Request address" spellCheck={false} autoCapitalize="off" onChange={(e) => setUrl(e.target.value)} />
          <button className="primary-btn" disabled={busy || !url.trim()}>{busy ? 'Sending…' : 'Send'}</button>
        </form>
        {!['GET', 'HEAD'].includes(method) && <textarea className="pm-body" rows={4} value={body} placeholder='{ "json": "body" }' aria-label="JSON body" spellCheck={false} onChange={(e) => setBody(e.target.value)} />}
        <div className="pm-meta">
          {reply && 'status' in reply ? <><span role="tablist">{(['body', 'headers'] as const).map((t) => <button key={t} role="tab" aria-selected={t === tab} onClick={() => setTab(t)}>{t}</button>)}</span><span className={reply.status < 400 ? 'ok' : 'bad'}>{reply.status} {reply.text}</span><span>{reply.ms} ms</span><span>{reply.size} bytes</span></> : <span>Response</span>}
        </div>
        <pre className="pm-out" tabIndex={0} aria-label="Response" data-scroll>{busy ? 'Waiting for the response…' : !reply ? 'Choose a saved request, or type an address and press Send.' : 'error' in reply ? reply.error : tab === 'headers' ? reply.headers || 'No readable headers.' : reply.body || 'The response has no body.'}</pre>
      </div>
    </div>
  )
}
