import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { availability, findCase, sectionLabel, sections, site, type Section } from './content'
import { Battery, Close, File, Folder, Github, Laptop, LinkedIn, Moon, Search, Sun, Wifi, XLogo } from './icons'
import { QuickLook, SectionView } from './Sections'
import Terminal from './Terminal'

export type DesktopProps = {
  /** false for the small copy rendered on the 3D laptop */
  live: boolean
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
}

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(id)
  }, [])
  const o = (f: Intl.DateTimeFormatOptions) => now.toLocaleString('en-US', f)
  return { date: `${o({ weekday: 'short' })} ${o({ month: 'short' })} ${now.getDate()}`, time: o({ hour: 'numeric', minute: '2-digit' }) }
}

/** Drag a window by its title bar. */
function useDrag(enabled: boolean) {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    pos,
    handlers: {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (!enabled || (e.target as HTMLElement).closest('button')) return
        start.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }
        e.currentTarget.setPointerCapture(e.pointerId)
      },
      onPointerMove: (e: PointerEvent) => {
        if (start.current) setPos({ x: e.clientX - start.current.x, y: Math.max(-20, e.clientY - start.current.y) })
      },
      onPointerUp: () => { start.current = null },
      onPointerCancel: () => { start.current = null },
    },
  }
}

const Traffic = ({ close, min, max }: { close: () => void; min: () => void; max: () => void }) => (
  <span className="traffic-group">
    <button className="traffic red" aria-label="Close window" onClick={close}><svg viewBox="0 0 8 8"><path d="m2 2 4 4M6 2 2 6" /></svg></button>
    <button className="traffic yellow" aria-label="Minimize window" onClick={min}><svg viewBox="0 0 8 8"><path d="M1.500 4h5" /></svg></button>
    <button className="traffic green" aria-label="Zoom window" onClick={max}><svg viewBox="0 0 8 8"><path d="M4 1.500v5M1.500 4h5" /></svg></button>
  </span>
)

type Item = { label: string; kbd?: string; run?: () => void } | null
function MenuBar({ menus, p, onAvailable }: { menus: { title: ReactNode; name: string; bold?: boolean; items: Item[] }[]; p: DesktopProps; onAvailable: () => void }) {
  const [open, setOpen] = useState<number | null>(null)
  const { date, time } = useClock()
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
        <button className="menubar-toggle" aria-label="Toggle theme" onClick={p.toggleTheme}>{p.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
        <span className="menubar-icons"><Wifi size={17} /><Battery size={21} /></span>
        <span className="menubar-clock"><span className="date">{date} </span>{time}</span>
      </div>
    </div>
  )
}

type DockEntry = { label: string; cls: string; icon: ReactNode; running?: boolean; run?: () => void; href?: string } | null
function Dock({ items }: { items: DockEntry[] }) {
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
    <div className="dock" ref={ref} onPointerMove={(e) => e.pointerType === 'mouse' && magnify(e.clientX)} onPointerLeave={() => magnify(null)}>
      {items.map((d, i) => {
        if (!d) return <span className="dock-sep" key={i} />
        const inner = <><span className={`dock-icon ${d.cls}`}>{d.icon}</span><span className="dock-label"><span>{d.label}</span></span>{d.running && <i className="dock-dot" />}</>
        const cls = `dock-item${bounce === i ? ' bounce' : ''}`
        return d.href
          ? <a key={i} className={cls} aria-label={d.label} href={d.href} target={d.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{inner}</a>
          : <button key={i} className={cls} aria-label={`Open ${d.label}`} onAnimationEnd={() => setBounce(-1)} onClick={() => { if (!d.running) setBounce(i); d.run?.() }}>{inner}</button>
      })}
    </div>
  )
}

const ResumeIcon = () => (
  <svg viewBox="0 0 48 48"><rect x="11" y="7" width="22" height="30" rx="2.500" fill="#fff" stroke="#c9ccd6" /><circle cx="17" cy="14" r="2.800" fill="#5b8def" /><path d="M22 13h7M22 16h5M15 21h14M15 25h14M15 29h8" stroke="#b5bac7" strokeWidth="1.600" /><circle cx="30" cy="29" r="6.500" fill="#dbe9ffcc" stroke="#4a5063" strokeWidth="2.200" /><path d="m35 34 5 5" stroke="#4a5063" strokeWidth="3.400" strokeLinecap="round" /></svg>
)
const MailIcon = () => <svg viewBox="0 0 48 48"><rect x="8" y="13" width="32" height="22" rx="3" fill="#fff" /><path d="m9 15 15 12 15-12M9 34l11-10M39 34 28 24" fill="none" stroke="#7db8f2" strokeWidth="1.800" /></svg>
const TermIcon = () => <svg viewBox="0 0 48 48"><path d="m10 13 6 5-6 5M19 24h8" fill="none" stroke="#fff" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" /></svg>

type Win = 'open' | 'closed' | 'min'
export default function Desktop(p: DesktopProps) {
  const { live, section, goSection, openCase, terminalOpen, setTerminalOpen } = p
  const [win, setWin] = useState<Win>('open')
  const [leaving, setLeaving] = useState<Win | null>(null)
  const [max, setMax] = useState(false)
  const [termMax, setTermMax] = useState(false)
  const [front, setFront] = useState<'resume' | 'term'>('resume')
  const [aboutOpen, setAboutOpen] = useState(false)
  const [notif, setNotif] = useState(false)
  const drag = useDrag(live && !max)
  const termDrag = useDrag(live && !termMax)
  const body = useRef<HTMLDivElement>(null)
  const tabs = useRef<HTMLElement>(null)
  const item = findCase(p.detail)

  useEffect(() => {
    body.current?.scrollTo(0, 0)
    if (!live) return
    const bar = tabs.current, tab = bar?.querySelector<HTMLElement>('.active')
    if (bar && tab) bar.scrollTo({ left: tab.offsetLeft - bar.clientWidth / 2 + tab.clientWidth / 2, behavior: 'smooth' })
  }, [section, live])
  useEffect(() => { if (live) { setWin('open'); setLeaving(null); setFront('resume') } }, [section, p.detail, live])
  useEffect(() => { if (terminalOpen) setFront('term') }, [terminalOpen])
  useEffect(() => {
    if (!live || !availability.open || sessionStorage.getItem('notified')) return
    const id = setTimeout(() => { setNotif(true); sessionStorage.setItem('notified', '1') }, 7000)
    return () => clearTimeout(id)
  }, [live])
  useEffect(() => {
    if (!notif) return
    const id = setTimeout(() => setNotif(false), 9000)
    return () => clearTimeout(id)
  }, [notif])

  const hideTo = (w: Win) => { setLeaving(w); setTimeout(() => { setWin(w); setLeaving(null); setMax(false) }, 260) }
  const showResume = () => { setWin('open'); setFront('resume') }
  const go = (s: Section) => { showResume(); goSection(s) }
  // The contact form, not a mailto link: visitors may have no mail app set up.
  const contact = () => {
    go('hire')
    setTimeout(() => body.current?.querySelector('#contact')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 120)
  }
  const openTerm = () => { setTerminalOpen(true); setFront('term') }
  const download = () => { const a = document.createElement('a'); a.href = site.resume; a.download = ''; a.click() }
  const link = (u: string) => () => window.open(u, '_blank', 'noopener')

  const menus = [
    { name: 'System menu', title: <Laptop size={17} />, items: [{ label: `About ${site.name}`, run: () => setAboutOpen(true) }, null, { label: 'Search…', kbd: '⌘K', run: p.openSearch }, { label: p.theme === 'dark' ? 'Light appearance' : 'Dark appearance', run: p.toggleTheme }, null, { label: 'Back to the laptop', kbd: 'esc', run: p.leave }] },
    { name: 'Resume', bold: true, title: <><span className="long">{site.name} —&nbsp;</span>Resume</>, items: [{ label: 'About this site', run: () => setAboutOpen(true) }, { label: 'Hire me…', run: () => go('hire') }] },
    { name: 'File', title: 'File', items: [{ label: 'Open Resume', run: showResume }, { label: 'New Terminal', run: openTerm }, { label: 'Download resume.pdf', run: download }, null, { label: 'Close Window', run: win === 'open' ? () => hideTo('closed') : undefined }] },
    { name: 'View', title: 'View', items: sections.map((s) => ({ label: `${section === s ? '✓ ' : '   '}${sectionLabel[s]}`, run: () => go(s) })) },
    { name: 'Window', title: 'Window', items: [{ label: 'Minimize', run: win === 'open' ? () => hideTo('min') : undefined }, { label: max ? 'Restore' : 'Zoom', run: win === 'open' ? () => setMax(!max) : undefined }] },
    { name: 'Help', title: 'Help', items: [{ label: '← → switch tabs' }, { label: 'esc goes back' }, null, { label: 'GitHub', run: link(site.github) }, { label: 'Email me', run: () => { location.href = `mailto:${site.email}` } }] },
  ] as { title: ReactNode; name: string; bold?: boolean; items: Item[] }[]

  const at = (o: { x: number; y: number }, z: number): CSSProperties => ({ translate: `${o.x}px ${o.y}px`, zIndex: z })
  return (
    <div className="screen">
      <MenuBar menus={menus} p={p} onAvailable={() => go('hire')} />
      <div className="desktop">
        <button className="desktop-icon" onDoubleClick={showResume} onClick={showResume}><Folder size={42} strokeWidth={1.3} /><span>Resume</span></button>
        <a className="desktop-icon pdf" href={site.resume} download><File size={42} strokeWidth={1.3} /><span>download resume.pdf</span></a>

        {win === 'open' && (
          <div className={`window${max ? ' maximized' : ''}${leaving === 'closed' ? ' w-close' : leaving ? ' w-min' : ''}${front === 'term' && terminalOpen ? ' inactive' : ''}`}
            style={max ? { zIndex: front === 'resume' ? 4 : 2 } : at(drag.pos, front === 'resume' ? 4 : 2)} onPointerDown={() => setFront('resume')}>
            <div className="window-titlebar" {...drag.handlers} onDoubleClick={(e) => !(e.target as HTMLElement).closest('button') && setMax(!max)}>
              <Traffic close={() => hideTo('closed')} min={() => hideTo('min')} max={() => setMax(!max)} />
              <nav className="tabs" ref={tabs} aria-label="Resume sections">
                {sections.map((s) => <button key={s} className={`tab${s === section ? ' active' : ''}`} aria-current={s === section || undefined} onClick={() => go(s)}>{sectionLabel[s]}</button>)}
              </nav>
            </div>
            <div className="window-body" ref={body} data-scroll><SectionView key={section} section={section} open={openCase} /></div>
            <div className="window-footer">{p.footer}</div>
            {item && <QuickLook item={item} live={live} onClose={() => openCase(null)} />}
          </div>
        )}

        {live && terminalOpen && (
          <div className={`term-window${termMax ? ' maximized' : ''}${front === 'term' ? '' : ' inactive'}`} style={termMax ? { zIndex: front === 'term' ? 5 : 3 } : at(termDrag.pos, front === 'term' ? 5 : 3)} onPointerDown={() => setFront('term')}>
            <Terminal goSection={go} openCase={(s) => { showResume(); openCase(s) }} toggleTheme={p.toggleTheme} exit={() => setTerminalOpen(false)}
              titlebar={<div className="term-titlebar" {...termDrag.handlers}><Traffic close={() => setTerminalOpen(false)} min={() => setTerminalOpen(false)} max={() => setTermMax(!termMax)} /><span className="term-title">{site.handle}@portfolio — zsh</span></div>} />
          </div>
        )}

        {aboutOpen && (
          <div className="about-card" role="dialog" aria-label="About">
            <span className="traffic-group"><button className="traffic red" aria-label="Close" autoFocus onClick={() => setAboutOpen(false)}><svg viewBox="0 0 8 8"><path d="m2 2 4 4M6 2 2 6" /></svg></button></span>
            <Laptop size={74} strokeWidth={0.9} />
            <strong>{site.name}</strong><span>{site.title}</span>
            <dl><dt>Stack</dt><dd>{site.stack.slice(0, 3).join(', ')}</dd><dt>Built with</dt><dd>React, three.js, Vite</dd></dl>
            <button className="ql-btn" onClick={() => { setAboutOpen(false); go('about') }}>More info…</button>
          </div>
        )}
        {live && notif && (
          <div className="macnotif" role="status">
            <button className="macnotif-main" onClick={() => { setNotif(false); go('hire') }}>
              <img src={site.avatar} alt="" /><span><strong>{site.name}</strong><span>{availability.headline}. Click to get in touch.</span></span><i>now</i>
            </button>
            <button className="macnotif-close" aria-label="Dismiss" onClick={() => setNotif(false)}><Close size={11} /></button>
          </div>
        )}
        <Dock items={[
          { label: 'Resume', cls: 'i-resume', icon: <ResumeIcon />, running: win !== 'closed', run: showResume },
          { label: 'Terminal', cls: 'i-dark', icon: <TermIcon />, running: terminalOpen, run: openTerm },
          { label: 'Mail', cls: 'i-mail', icon: <MailIcon />, run: contact },
          null,
          { label: 'GitHub', cls: 'i-dark', icon: <Github size={26} />, href: site.github },
          ...(site.linkedin ? [{ label: 'LinkedIn', cls: 'i-in', icon: <LinkedIn size={24} />, href: site.linkedin }] : []),
          ...(site.x ? [{ label: 'X', cls: 'i-dark', icon: <XLogo size={24} />, href: site.x }] : []),
        ]} />
      </div>
    </div>
  )
}
