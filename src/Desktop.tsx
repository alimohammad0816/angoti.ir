import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { AppGlyph, appName, appTint, FolderIcon, PdfIcon, type AppId } from './AppIcons'
import { availability, bookmarks, findCase, jobs, projects, sectionLabel, sections, site, type Section } from './content'
import { ClockCenter, ControlCenter, StatusIcons, type ControlCenterProps } from './Extras'
import Finder from './Finder'
import type { App } from './fs'
import { Briefcase, Chevron, Close, Code, Contrast, Copy, Download, Folder, Github, Grid, Laptop, LinkedIn, Mail, Moon, Out, Pencil, Person, Phone, Picture, Plus, Search, Sun, Trash, XLogo } from './icons'
import { byTouch, ContextMenu, copy, fieldItems, imageItems, infoItem, linkItems, MenuContext, textAt, textItems, visitTab, type Info, type MenuItem, type OpenMenu } from './Menu'
import Safari from './Safari'
import { QuickLook, SectionView } from './Sections'
import Terminal from './Terminal'
import { IslandAndStatus, PhoneHome, PhoneWin } from './Phone'
import { Win, type WinControls, type WinState } from './Windows'

export type DesktopProps = {
  /** false for the small copy rendered on the 3D laptop */
  live: boolean
  /** the iPhone version, on narrow screens */
  phone: boolean
  /** goes up each time something asks for a section of the resume */
  visit: number
  setReading: (v: boolean) => void
  theme: 'dark' | 'light'
  section: Section
  detail: string | null
  footer: string
  terminalOpen: boolean
  setTerminalOpen: (v: boolean) => void
  goSection: (s: Section) => void
  openCase: (slug: string | null) => void
  toggleTheme: () => void
  openSearch: () => void
  leave: () => void
  /** an app to open from search; a new object opens it again */
  launch: { app: AppId } | null
}

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(id)
  }, [])
  const o = (f: Intl.DateTimeFormatOptions) => now.toLocaleString('en-US', f)
  return { now, date: `${o({ weekday: 'short' })} ${o({ month: 'short' })} ${now.getDate()}`, time: o({ hour: 'numeric', minute: '2-digit' }) }
}

const sectionIcon: Record<Section, ReactNode> = {
  about: <Person size={14} />, experience: <Briefcase size={14} />, projects: <Grid size={14} />, skills: <Code size={14} />, hire: <Mail size={14} />,
}

type Item = { label: string; kbd?: string; run?: () => void } | null
function MenuBar({ menus, p, onAvailable, focus, setFocus }: Pick<ControlCenterProps, 'focus' | 'setFocus'> & { menus: { title: ReactNode; name: string; bold?: boolean; items: Item[] }[]; p: DesktopProps; onAvailable: () => void }) {
  const [open, setOpen] = useState<number | null>(null)
  const { now, date, time } = useClock()
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (open === null) return
    const off = (e: Event) => { if (!bar.current?.contains(e.target as Node)) setOpen(null) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(null) } }
    addEventListener('pointerdown', off)
    addEventListener('keydown', esc, true)
    return () => { removeEventListener('pointerdown', off); removeEventListener('keydown', esc, true) }
  }, [open])
  return (
    <div className="menubar">
      <div className="mac-menus" ref={bar}>
        {menus.map((m, i) => (
          <div className={`mac-menu m-${i}`} key={m.name}>
            <button className={`mac-menu-title${m.bold ? ' bold' : ''}${open === i ? ' open' : ''}`} aria-label={m.name} aria-haspopup="menu" aria-expanded={open === i}
              onClick={() => setOpen(open === i ? null : i)} onMouseEnter={() => open !== null && setOpen(i)}>{m.title}</button>
            {open === i && (
              <div className="mac-menu-panel" role="menu">
                {m.items.map((it, k) => it
                  ? <button key={k} role="menuitem" className="mac-menu-item" disabled={!it.run} onClick={() => { setOpen(null); it.run?.() }}><span>{it.label}</span>{it.kbd && <kbd>{it.kbd}</kbd>}</button>
                  : <div key={k} className="mac-menu-sep" />)}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="menubar-right">
        <button className="menubar-toggle" aria-label="Search" onClick={p.openSearch}><Search size={16} /></button>
        {availability.open && <button className="menubar-status" onClick={onAvailable}><i className="avail-dot" />available</button>}
        <button className="menubar-toggle theme" aria-label="Toggle theme" onClick={p.toggleTheme}>{p.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
        <StatusIcons />
        <ControlCenter theme={p.theme} toggleTheme={p.toggleTheme} focus={focus} setFocus={setFocus} />
        <ClockCenter now={now} onAvailable={onAvailable}><span className="date">{date} </span>{time}</ClockCenter>
      </div>
    </div>
  )
}

type DockEntry = { label: string; app?: AppId; cls: string; icon: ReactNode; running?: boolean; run?: () => void; href?: string } | null
function Dock({ items, grow }: { items: DockEntry[]; grow: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [bounce, setBounce] = useState(-1)
  const magnify = (x: number | null) => {
    ref.current?.querySelectorAll<HTMLElement>('.dock-item').forEach((el) => {
      if (x === null) return el.style.removeProperty('--size')
      const r = el.getBoundingClientRect()
      const k = Math.max(0, 1 - Math.abs(x - (r.left + r.width / 2)) / 130)
      el.style.setProperty('--size', `${52 + 24 * k * k}px`)
    })
  }
  return (
    <div className="dock" ref={ref} onPointerMove={(e) => grow && e.pointerType === 'mouse' && magnify(e.clientX)} onPointerLeave={() => magnify(null)}>
      {items.map((d, i) => {
        if (!d) return <span className="dock-sep" key={i} />
        const inner = <><span className={`dock-icon ${d.cls}`}>{d.icon}</span><span className="dock-label"><span>{d.label}</span></span>{d.running && <i className="dock-dot" />}</>
        const cls = `dock-item${bounce === i ? ' bounce' : ''}${d.app && ['code', 'claude', 'telegram', 'spotify', 'postman'].includes(d.app) ? ' wide-only' : ''}`
        return d.href
          ? <a key={i} className={cls} aria-label={d.label} href={d.href} target={d.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{inner}</a>
          : <button key={i} className={cls} data-app={d.app} aria-label={`Open ${d.label}`} onAnimationEnd={() => setBounce(-1)} onClick={() => { if (!d.running) setBounce(i); d.run?.() }}>{inner}</button>
      })}
    </div>
  )
}

const LAZY = { code: lazy(() => import('./Apps').then((m) => ({ default: m.VSCode }))), claude: lazy(() => import('./Apps').then((m) => ({ default: m.ClaudeApp }))), telegram: lazy(() => import('./Apps').then((m) => ({ default: m.Telegram }))), spotify: lazy(() => import('./Apps').then((m) => ({ default: m.Spotify }))), postman: lazy(() => import('./Apps').then((m) => ({ default: m.Postman }))) }
const CLOSED = { terminal: 'closed', finder: 'closed', safari: 'closed', code: 'closed', claude: 'closed', telegram: 'closed', spotify: 'closed', postman: 'closed' } as const
let launches = 0

const store = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }
const readFolders = () => { try { const f = JSON.parse(localStorage.getItem('folders') ?? '[]'); return Array.isArray(f) ? f.filter((x) => typeof x?.id === 'number' && typeof x?.name === 'string').slice(0, 8) : [] } catch { return [] } }
/* Light ones only: the menu bar's text is dark. */
const wallpapers: Record<string, string> = {
  Default: '', Lake: 'radial-gradient(90% 80% at 80% 12%, #d8f3ff, transparent 60%), radial-gradient(80% 90% at 12% 92%, #4f9be0, transparent 65%), linear-gradient(160deg, #c4e6f7, #7cc0ea 55%, #5d9fdd)',
  Sunset: 'radial-gradient(80% 70% at 78% 16%, #fff0cf, transparent 60%), radial-gradient(90% 90% at 10% 96%, #e58aa8, transparent 65%), linear-gradient(165deg, #ffe0c0, #f7b59c 55%, #dc92b4)',
  Meadow: 'radial-gradient(80% 70% at 22% 14%, #f8fbd9, transparent 60%), radial-gradient(90% 90% at 92% 96%, #55a987, transparent 65%), linear-gradient(170deg, #e2f1c6, #a5d49b 55%, #6fb893)',
}
/* Shared by the full-screen desktop and its copy on the 3D laptop. */
function useWallpaper() {
  const [name, setName] = useState(() => { try { return localStorage.getItem('wallpaper') ?? 'Default' } catch { return 'Default' } })
  useEffect(() => {
    const f = (e: Event) => setName((e as CustomEvent<string>).detail)
    addEventListener('wallpaper', f)
    return () => removeEventListener('wallpaper', f)
  }, [])
  return [name, (n: string) => { store('wallpaper', n); dispatchEvent(new CustomEvent('wallpaper', { detail: n })) }] as const
}

export default function Desktop(p: DesktopProps) {
  const { live, phone, section, goSection, openCase, terminalOpen, setTerminalOpen } = p
  const [wins, setWins] = useState<Record<App, WinState>>({ resume: phone && !p.visit ? 'closed' : 'open', ...CLOSED })
  const [order, setOrder] = useState<App[]>(['resume']) // back to front
  const [folder, setFolder] = useState<{ path: string[]; n: number }>({ path: [], n: 0 })
  const [page, setPage] = useState({ url: '', n: 0 })
  const [doc, setDoc] = useState<{ path: string[]; n: number }>({ path: [], n: 0 })
  const [aboutOpen, setAboutOpen] = useState(false)
  const [notif, setNotif] = useState(false)
  const [focus, setFocus] = useState(false)
  const [ctx, setCtx] = useState<(OpenMenu & { n: number }) | null>(null)
  const [info, setInfo] = useState<Info | null>(null)
  const [paper, setPaper] = useWallpaper()
  const [folders, setFolders] = useState<{ id: number; name: string }[]>(readFolders)
  const [naming, setNaming] = useState<number | null>(null)
  const [magnify, setMagnify] = useState(true)
  const desk = useRef<HTMLDivElement>(null)
  useEffect(() => { if (live) store('folders', JSON.stringify(folders)) }, [folders])
  const [scrolled, setScrolled] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  const tabs = useRef<HTMLElement>(null)
  const controls = useRef<Partial<Record<App, WinControls>>>({})
  const item = findCase(p.detail)

  /* The terminal's open state lives in App (search and Escape use it); the rest live here. */
  const stateOf = (a: App): WinState => (a === 'terminal' && !terminalOpen ? 'closed' : a === 'terminal' && wins.terminal === 'closed' ? 'open' : wins[a])
  const front = order.findLast((a) => stateOf(a) === 'open')
  const raise = (a: App) => setOrder((o) => (o.at(-1) === a ? o : [...o.filter((x) => x !== a), a]))
  const setWin = (a: App) => (s: WinState) => { setWins((w) => ({ ...w, [a]: s })); if (a === 'terminal' && s === 'closed') setTerminalOpen(false) }
  const top = useRef<App>('resume')
  const show = (a: App) => {
    if (a === 'terminal') setTerminalOpen(true)
    setWins((w) => ({ ...w, [a]: 'open' }))
    raise(a)
    top.current = a
    if (phone) setTimeout(rest, 450)
  }
  /* A phone shows one app at a time; the others wait behind it. */
  const rest = () => setWins((w) => Object.fromEntries(Object.entries(w).map(([k, s]) => [k, s === 'open' && k !== top.current ? 'min' : s])) as Record<App, WinState>)
  useEffect(() => { if (phone) { if (front) top.current = front; rest() } }, [phone])
  /* The browser's Back button closes the app, like the back gesture on a phone. */
  const facing = phone && live ? front : undefined
  useEffect(() => { if (live) p.setReading(!phone || facing === 'resume') }, [phone, live, facing])
  useEffect(() => {
    if (!phone || !live) return
    const { state, href } = { state: history.state, href: location.href }
    if (facing && !state?.app) { history.replaceState(null, '', location.pathname + location.search); history.pushState({ app: true }, '', href) }
    if (!facing && state?.app) history.back()
    const f = () => { if (facing && !history.state?.app) controls.current[facing]?.min() }
    addEventListener('popstate', f)
    return () => removeEventListener('popstate', f)
  }, [phone, live, facing])

  useEffect(() => {
    body.current?.scrollTo(0, 0)
    if (!live) return
    const bar = tabs.current, tab = bar?.querySelector<HTMLElement>('.active')
    if (bar && tab) bar.scrollTo({ left: tab.offsetLeft - bar.clientWidth / 2 + tab.clientWidth / 2, behavior: 'smooth' })
  }, [section, live])
  const seen = useRef(phone ? p.visit : 0)
  useEffect(() => {
    if (!live) return
    if (phone && seen.current === p.visit) return
    seen.current = p.visit
    show('resume')
  }, [section, p.detail, live, p.visit])
  useEffect(() => { if (terminalOpen) show('terminal') }, [terminalOpen])
  const launched = useRef(p.launch)
  useEffect(() => {
    if (!live || !p.launch || launched.current === p.launch) return
    launched.current = p.launch
    launch(p.launch.app)
  }, [p.launch, live])
  useEffect(() => {
    if (!live || focus || !availability.open || sessionStorage.getItem('notified')) return
    const id = setTimeout(() => { setNotif(true); sessionStorage.setItem('notified', '1') }, 7000)
    return () => clearTimeout(id)
  }, [live, focus])
  useEffect(() => { if (focus) setNotif(false) }, [focus])
  useEffect(() => {
    if (!notif) return
    const id = setTimeout(() => setNotif(false), 9000)
    return () => clearTimeout(id)
  }, [notif])

  const showResume = () => show('resume')
  const go = (s: Section) => { showResume(); goSection(s) }
  // The contact form, not a mailto link: visitors may have no mail app set up.
  const contact = () => {
    go('hire')
    setTimeout(() => body.current?.querySelector('#contact')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 120)
  }
  const openTerm = () => show('terminal')
  const openFolder = (path: string[]) => { setFolder({ path, n: ++launches }); show('finder') }
  const openUrl = (url: string) => { setPage({ url, n: ++launches }); show('safari') }
  const openCode = (path: string[]) => { setDoc({ path, n: ++launches }); show('code') }
  const showCase = (slug: string) => { showResume(); openCase(slug) }
  const launch = (a: AppId) => (a === 'mail' ? contact() : show(a))
  const download = () => { const a = document.createElement('a'); a.href = site.resume; a.download = ''; a.click() }
  const link = (u: string) => () => window.open(u, '_blank', 'noopener')

  const openMenu = (e: React.MouseEvent, items: MenuItem[], above?: Element) => {
    e.preventDefault()
    e.stopPropagation()
    const a = desk.current!.getBoundingClientRect(), r = (above ?? e.target as Element).getBoundingClientRect()
    const keys = !e.clientX && !e.clientY // opened with the keyboard
    const at = above ? { x: r.left + r.width / 2, y: r.top - 12 } : keys ? { x: r.left + 12, y: r.top + 12 } : { x: e.clientX, y: e.clientY }
    setCtx({ x: at.x - a.left, y: at.y - a.top, above: !!above, items, n: ++launches })
  }
  const newFolder = () => {
    const names = folders.map((f) => f.name), id = Date.now()
    let name = 'untitled folder'
    for (let i = 2; names.includes(name); i++) name = `untitled folder ${i}`
    setFolders([...folders, { id, name }])
    setNaming(id)
  }
  const desktopItems: MenuItem[] = [
    { label: 'New Folder', icon: <Folder />, run: folders.length < 8 ? newFolder : undefined }, null,
    { label: 'New Finder Window', run: () => openFolder([]) }, { label: 'Open in Terminal', run: openTerm }, null,
    { label: 'Change Wallpaper', icon: <Picture />, sub: Object.keys(wallpapers).map((n) => ({ label: n, checked: (wallpapers[paper] === undefined ? 'Default' : paper) === n, run: () => setPaper(n) })) },
    { label: p.theme === 'dark' ? 'Use Light Appearance' : 'Use Dark Appearance', icon: <Contrast />, run: p.toggleTheme }, null,
    { label: 'Search…', icon: <Search />, run: p.openSearch }, { label: 'Download resume.pdf', icon: <Download />, run: download }, { label: phone ? 'Back to the iPhone' : 'Back to the Laptop', icon: phone ? <Phone /> : <Laptop />, run: p.leave },
  ]
  const windowItems = (a: App): MenuItem[] => [{ label: 'Minimize', run: () => controls.current[a]?.min() }, { label: 'Zoom', run: () => controls.current[a]?.zoom() }, { label: 'Close Window', icon: <Close />, run: () => controls.current[a]?.close() }]
  const dockItems = (a: AppId): MenuItem[] => {
    const own: MenuItem[] = a === 'finder' ? [{ label: 'New Finder Window', icon: <Plus />, run: () => openFolder([]) }] : a === 'safari' ? [{ label: 'Favorites', sub: bookmarks.map((b) => ({ label: b.name, run: () => openUrl(b.url) })) }]
      : a === 'resume' ? [...sections.map((s) => ({ label: sectionLabel[s].replace(/\b\w/g, (c) => c.toUpperCase()), checked: s === section, run: () => go(s) })), null, { label: 'Download resume.pdf', icon: <Download />, run: download }] : []
    if (a === 'mail') return [{ label: 'New Message', icon: <Pencil />, run: contact }, { label: 'Copy Email Address', icon: <Copy />, run: () => copy(site.email) }]
    const s = stateOf(a)
    return [...own, ...(own.length ? [null] : []), ...(s === 'closed' ? [{ label: 'Open', run: () => launch(a) }] : [{ label: 'Show Window', run: () => show(a) }, { label: 'Minimize', run: s === 'open' ? () => controls.current[a]?.min() : undefined }, null, { label: 'Quit', run: () => controls.current[a]?.close() }])]
  }
  /* Whatever has no menu of its own: works out what was clicked, from the most specific thing outwards. */
  const onContextMenu = (e: React.MouseEvent) => {
    if (!live) return
    const t = e.target as HTMLElement, touch = byTouch(e)
    const dock = t.closest<HTMLElement>('.dock')
    if (dock) {
      const icon = t.closest<HTMLElement>('.dock-item'), a = icon?.dataset.app as AppId | undefined
      return openMenu(e, !icon ? [{ label: magnify ? 'Turn Magnification Off' : 'Turn Magnification On', run: () => setMagnify(!magnify) }] : a ? dockItems(a) : linkItems((icon as HTMLAnchorElement).href), icon ?? undefined)
    }
    if (t === desk.current) return openMenu(e, desktopItems)
    const field = t.closest<HTMLInputElement | HTMLTextAreaElement>('input, textarea'), link = t.closest<HTMLAnchorElement>('a[href]'), img = t.closest('img'), card = t.closest<HTMLElement>('[data-case]')
    if (touch && !card) return // a long press selects text, as usual
    if (field) return openMenu(e, fieldItems(field))
    const chosen = textAt(e, !card && !link)
    if (chosen) return openMenu(e, textItems(chosen, openUrl))
    if (link) return openMenu(e, linkItems(link.href, link.href.startsWith('http') && !link.download ? openUrl : undefined))
    if (card) {
      const slug = card.dataset.case!, mine = projects.find((x) => x.slug === slug)
      return openMenu(e, [{ label: 'Open', run: () => showCase(slug) }, { label: 'Show in Finder', icon: <Folder />, run: () => openFolder(mine ? ['Projects', mine.name] : ['Experience']) }, null,
        { label: 'Copy Link', icon: <Copy />, run: () => copy(`${location.origin}/#${jobs.some((x) => x.slug === slug) ? 'experience' : 'projects'}/${slug}`) }])
    }
    if (img) return openMenu(e, imageItems(img.src))
    const a = t.closest<HTMLElement>('[data-win]')?.dataset.win as App | undefined
    if (a === 'resume' && t.closest('.window-body')) return openMenu(e, [{ label: 'Previous Section', run: prev && (() => go(prev)) }, { label: 'Next Section', run: next && (() => go(next)) }, null, { label: 'Search…', icon: <Search />, run: p.openSearch }, { label: 'Download resume.pdf', icon: <Download />, run: download }, { label: 'Copy Link', icon: <Copy />, run: () => copy(location.href) }])
    if (a) return openMenu(e, windowItems(a))
    e.preventDefault() // the menu bar and panels have no menu, as on a Mac
  }

  const menus = [
    { name: 'System menu', title: <Laptop size={17} />, items: [{ label: `About ${site.name}`, run: () => setAboutOpen(true) }, null, { label: 'Search…', kbd: '⌘K', run: p.openSearch }, { label: p.theme === 'dark' ? 'Light appearance' : 'Dark appearance', run: p.toggleTheme }, null, { label: 'Back to the laptop', kbd: 'esc', run: p.leave }] },
    { name: 'App menu', bold: true, title: front ? appName[front] : 'Finder', items: [{ label: 'About this site', run: () => setAboutOpen(true) }, { label: 'Hire me…', run: () => go('hire') }] },
    { name: 'File', title: 'File', items: [{ label: 'Open Resume', run: showResume }, { label: 'New Finder Window', run: () => openFolder([]) }, { label: 'New Safari Tab', run: () => show('safari') }, { label: 'New Terminal', run: openTerm }, { label: 'Download resume.pdf', run: download }, null, { label: 'Close Window', run: front && (() => controls.current[front]?.close()) }] },
    { name: 'View', title: 'View', items: sections.map((s) => ({ label: `${section === s ? '✓ ' : '   '}${sectionLabel[s]}`, run: () => go(s) })) },
    { name: 'Window', title: 'Window', items: [{ label: 'Minimize', run: front && (() => controls.current[front]?.min()) }, { label: 'Zoom', run: front && (() => controls.current[front]?.zoom()) }, null, ...order.filter((a) => stateOf(a) !== 'closed').map((a) => ({ label: `${a === front ? '✓ ' : '   '}${appName[a]}`, run: () => show(a) }))] },
    { name: 'Help', title: 'Help', items: [{ label: '← → switch tabs' }, { label: 'esc goes back' }, null, { label: 'GitHub', run: link(site.github) }, { label: 'Email me', run: () => { location.href = `mailto:${site.email}` } }] },
  ] as { title: ReactNode; name: string; bold?: boolean; items: Item[] }[]

  const prev = sections[sections.indexOf(section) - 1], next = sections[sections.indexOf(section) + 1]
  const win = (a: App, cls: string, children: (bar: object, traffic: ReactNode) => ReactNode) => (
    <Win key={a} dock={a} cls={cls} state={stateOf(a)} setState={setWin(a)} live={live} z={2 + Math.max(0, order.indexOf(a))} active={front === a} raise={() => raise(a)} controls={(c) => { controls.current[a] = c }}>{children}</Win>
  )
  const pane = (a: App, cls: string, children: (bar: object, traffic: ReactNode) => ReactNode) => phone
    ? <PhoneWin key={a} app={a} cls={cls} state={stateOf(a)} setState={setWin(a)} z={2 + Math.max(0, order.indexOf(a))} controls={(c) => { controls.current[a] = c }}
        next={(d) => { const all = order.filter((x) => stateOf(x) !== 'closed'), to = all[(all.indexOf(a) + d + all.length) % all.length]; if (to === a) return false; show(to); return true }}>{children({}, null)}</PhoneWin>
    : win(a, cls, children)
  const lazyWin = (a: 'code' | 'claude' | 'telegram' | 'spotify' | 'postman', children: (frame: { bar: object; traffic: ReactNode }) => ReactNode) => pane(a, `app-window w-${a}`, (bar, traffic) => <Suspense fallback={<div className="window-main"><div className="toolbar" {...bar}>{traffic}</div></div>}>{children({ bar, traffic })}</Suspense>)
  return (
    <MenuContext.Provider value={{ open: openMenu, info: setInfo }}>
    <div className={`screen${phone ? ' phone' : ''}`} onContextMenu={onContextMenu} style={wallpapers[paper] ? { backgroundImage: wallpapers[paper] } : undefined}>
      {phone
        ? <IslandAndStatus p={p} front={front} note={live && notif} setNote={setNotif} focus={focus} setFocus={setFocus} contact={contact} launch={launch} download={download} />
        : <MenuBar menus={menus} p={p} onAvailable={() => go('hire')} focus={focus} setFocus={setFocus} />}
      <div className="desktop" ref={desk}>
        {phone && <PhoneHome hidden={!!front} launch={launch} go={go} search={p.openSearch} leave={p.leave}
          menu={(e) => openMenu(e, desktopItems.slice(5))} />}
        {!phone && <button className="desktop-icon" onClick={showResume} onContextMenu={(e) => openMenu(e, [{ label: 'Open', run: showResume }, { label: 'Show in Finder', icon: <Folder />, run: () => openFolder([]) }, null, infoItem(() => setInfo({ icon: <FolderIcon />, name: 'Resume', rows: [['Kind', 'Folder'], ['Contains', `${sections.length} sections`], ['Where', 'Desktop']] }))])}><FolderIcon /><span>Resume</span></button>}
        {!phone && <a className="desktop-icon pdf" href={site.resume} download onContextMenu={(e) => openMenu(e, [
          { label: 'Open', icon: <Out />, run: () => visitTab(site.resume) }, { label: 'Download', icon: <Download />, run: download }, null,
          infoItem(() => setInfo({ icon: <PdfIcon />, name: 'resume.pdf', rows: [['Kind', 'PDF document'], ['Where', 'Desktop']] })), { label: 'Copy Link', icon: <Copy />, run: () => copy(new URL(site.resume, location.href).href) },
        ])}><PdfIcon /><span>download resume.pdf</span></a>}
        {live && !phone && folders.map((f, n) => {
          const spot = { top: 236 + (n % 4) * 104, right: 10 + Math.floor(n / 4) * 100 }
          const open = () => openFolder([f.name]), rename = (v: string) => { setNaming(null); if (v.trim()) setFolders((all) => all.map((x) => (x.id === f.id ? { ...x, name: v.trim().replace(/\//g, ':').slice(0, 40) } : x))) }
          return naming === f.id
            ? <div key={f.id} className="desktop-icon made" style={spot}><FolderIcon /><input defaultValue={f.name} aria-label="Folder name" autoFocus maxLength={40} onFocus={(e) => e.target.select()} onBlur={(e) => rename(e.target.value)}
              onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { e.currentTarget.value = f.name; e.currentTarget.blur() } }} /></div>
            : <button key={f.id} className="desktop-icon made" style={spot} onClick={open} onContextMenu={(e) => openMenu(e, [
              { label: 'Open', run: open }, null, infoItem(() => setInfo({ icon: <FolderIcon />, name: f.name, rows: [['Kind', 'Folder'], ['Contains', '0 items'], ['Where', 'Desktop, in this browser only']] })),
              { label: 'Rename', icon: <Pencil />, run: () => setNaming(f.id) }, null, { label: 'Move to Bin', icon: <Trash />, run: () => setFolders((all) => all.filter((x) => x.id !== f.id)) },
            ])}><FolderIcon /><span>{f.name}</span></button>
        })}

        {pane('resume', 'window', (bar, traffic) => <>
            <aside className="sidebar">
              <div className="sidebar-top" {...bar}>{traffic}</div>
              <button className="sidebar-search" onClick={p.openSearch}><Search size={14} />Search</button>
              <button className="sidebar-me" onClick={() => go('about')}><img src={site.avatar} alt="" /><span><strong>{site.name}</strong><span>{site.title}</span></span></button>
              <nav className="tabs" ref={tabs} aria-label="Resume sections">
                {sections.map((s) => <button key={s} className={`tab${s === section ? ' active' : ''}`} aria-current={s === section || undefined} onClick={() => go(s)}><i className={`tab-icon t-${s}`}>{sectionIcon[s]}</i>{sectionLabel[s]}</button>)}
              </nav>
            </aside>
            <div className="window-main">
              <div className={`toolbar${scrolled ? ' scrolled' : ''}`} {...bar}>
                <span className="glass-btn pair">
                  <button aria-label="Previous section" disabled={!prev} onClick={() => prev && go(prev)}><Chevron size={16} /></button>
                  <button aria-label="Next section" disabled={!next} onClick={() => next && go(next)}><Chevron size={16} /></button>
                </span>
                <span className="toolbar-title">{sectionLabel[section]}</span>
                <a className="glass-btn" href={site.resume} download aria-label="Download resume.pdf"><Download size={16} /></a>
              </div>
              <div className="window-body" ref={body} data-scroll onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}><SectionView key={section} section={section} open={openCase} /></div>
              <div className="window-footer">{p.footer}</div>
            </div>
            {item && <QuickLook item={item} live={live} onClose={() => openCase(null)} />}
        </>)}

        {live && <>
          {pane('terminal', 'term-window', (bar, traffic) => <Terminal goSection={go} openCase={showCase} toggleTheme={p.toggleTheme} exit={() => setTerminalOpen(false)} launch={launch} openUrl={openUrl} openFolder={openFolder} openCode={openCode}
            titlebar={<div className="term-titlebar" {...bar}>{traffic}<span className="term-title">{site.handle}@portfolio — zsh</span></div>} />)}
          {pane('finder', 'app-window w-finder', (bar, traffic) => <Finder go={folder} frame={{ bar, traffic }} launch={launch} openUrl={openUrl} openCase={showCase} openCode={openCode} />)}
          {pane('safari', 'app-window w-safari', (bar, traffic) => <Safari go={page} frame={{ bar, traffic }} />)}
          {lazyWin('code', (frame) => <LAZY.code frame={frame} go={doc} />)}
          {lazyWin('claude', (frame) => <LAZY.claude frame={frame} hands={{ launch, openCase: showCase, toggleTheme: p.toggleTheme }} />)}
          {lazyWin('telegram', (frame) => <LAZY.telegram frame={frame} contact={contact} />)}
          {lazyWin('spotify', (frame) => <LAZY.spotify frame={frame} theme={p.theme} />)}
          {lazyWin('postman', (frame) => <LAZY.postman frame={frame} />)}
        </>}

        {aboutOpen && (
          <div className="about-card" role="dialog" aria-label="About">
            <span className="traffic-group"><button className="traffic red" aria-label="Close" autoFocus onClick={() => setAboutOpen(false)}><svg viewBox="0 0 8 8"><path d="m2 2 4 4M6 2 2 6" /></svg></button></span>
            <Laptop size={74} strokeWidth={0.9} />
            <strong>{site.name}</strong><span>{site.title}</span>
            <dl><dt>Focus</dt><dd>{site.focus.map((f) => f.area).join(', ')}</dd><dt>Built with</dt><dd>React, three.js, Vite</dd></dl>
            <button className="ql-btn" onClick={() => { setAboutOpen(false); go('about') }}>More info…</button>
          </div>
        )}
        {info && (
          <div className="about-card info-card" role="dialog" aria-label={`${info.name} Info`} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setInfo(null) } }}>
            <span className="traffic-group"><button className="traffic red" aria-label="Close" autoFocus onClick={() => setInfo(null)}><svg viewBox="0 0 8 8"><path d="m2 2 4 4M6 2 2 6" /></svg></button></span>
            <span className="info-icon">{info.icon}</span><strong>{info.name}</strong>
            <dl>{info.rows.map(([k, v]) => [<dt key={k}>{k}</dt>, <dd key={`${k}v`}>{v}</dd>])}</dl>
          </div>
        )}
        {live && !phone && notif && (
          <div className="macnotif" role="status">
            <button className="macnotif-main" onClick={() => { setNotif(false); go('hire') }}>
              <img src={site.avatar} alt="" /><span><strong>{site.name}</strong><span>{availability.headline}. Click to get in touch.</span></span><i>now</i>
            </button>
            <button className="macnotif-close" aria-label="Dismiss" onClick={() => setNotif(false)}><Close size={11} /></button>
          </div>
        )}
        {!phone && <Dock grow={magnify} items={[
          ...(['finder', 'safari', 'resume', 'terminal', 'code', 'claude', 'telegram', 'spotify', 'postman', 'mail'] as const).map((a) => ({ label: appName[a], app: a, cls: appTint[a], icon: <AppGlyph app={a} />, running: a !== 'mail' && stateOf(a) !== 'closed', run: () => launch(a) })),
          null,
          { label: 'GitHub', cls: 'i-dark', icon: <Github size={26} />, href: site.github },
          ...(site.linkedin ? [{ label: 'LinkedIn', cls: 'i-in', icon: <LinkedIn size={24} />, href: site.linkedin }] : []),
          ...(site.x ? [{ label: 'X', cls: 'i-dark', icon: <XLogo size={24} />, href: site.x }] : []),
        ]} />}
        {ctx && <ContextMenu key={ctx.n} menu={ctx} close={() => setCtx((c) => (c === ctx ? null : c))} />}
      </div>
    </div>
    </MenuContext.Provider>
  )
}
