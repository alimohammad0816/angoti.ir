import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { availability, findCase, jobs, projects, sectionLabel, sections, site, type Section } from './content'
import { ContextMenu, save, type OpenMenu } from './Menu'
import { Contrast, Download, Laptop, Search as SearchIcon } from './icons'
import Desktop, { type DesktopProps } from './Desktop'
import { Moon, Sun } from './icons'
import { appName, type AppId } from './AppIcons'
import Spotlight, { type Command } from './Spotlight'

const Scene = lazy(() => import('./Scene'))
type Mode = 'interactive' | 'scroll'

const parseHash = (): { section: Section; detail: string | null } | null => {
  const [s, slug] = location.hash.slice(1).split('/')
  if (!(sections as readonly string[]).includes(s)) return null
  return { section: s as Section, detail: slug && findCase(slug) ? slug : null }
}
const hasWebGL = () => {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}
const PHONE = '(max-width: 820px)'
/** Narrow screens get the iPhone version of the desktop. */
function usePhone() {
  const [on, setOn] = useState(() => matchMedia(PHONE).matches)
  useEffect(() => {
    const m = matchMedia(PHONE), f = () => setOn(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return on
}
const store = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }
const read = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }

/** Counts up while the scene loads. Once it is there: at least long enough for the name to appear, then no more waiting. */
function Loading({ done, onOpen, onExit }: { done: boolean; onOpen: () => void; onExit: () => void }) {
  const [n, setN] = useState(0)
  const [exit, setExit] = useState(false)
  const born = useRef(performance.now())
  useEffect(() => {
    const t0 = performance.now()
    const id = setInterval(() => {
      const now = performance.now(), least = (now - born.current) / 1100
      const at = done ? Math.min(least, Math.max(n / 100, (now - t0) / 250)) : Math.min(0.88, least)
      setN((v) => Math.min(100, Math.max(v, Math.round(at * 100))))
    }, 40)
    return () => clearInterval(id)
  }, [done])
  useEffect(() => {
    if (n < 100) return
    const a = setTimeout(() => { setExit(true); onOpen() }, 80)
    const b = setTimeout(onExit, 830)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [n >= 100])
  return (
    <div className={`loading${exit ? ' exit' : ''}`} aria-hidden>
      <div className="loading-panel top" /><div className="loading-panel bottom" />
      <div className="loading-center">
        <div className="loading-title">{[...site.name].map((c, i) => <span key={i}><span className="loading-letter" style={{ ['--i' as string]: i }}>{c}</span></span>)}</div>
        <div className="loading-line"><div style={{ transform: `scaleX(${n / 100})` }} /></div>
        <div className="loading-sub">portfolio — {new Date().getFullYear()}</div>
      </div>
      <div className="loading-counter">{n}</div>
    </div>
  )
}

export default function App() {
  const first = useMemo(parseHash, [])
  const webgl = useMemo(hasWebGL, [])
  const reduced = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))
  const [mode, setMode] = useState<Mode>(() => (read('mode') === 'scroll' ? 'scroll' : 'interactive'))
  const [section, setSection] = useState<Section>(first?.section ?? 'about')
  const [detail, setDetail] = useState<string | null>(first?.detail ?? null)
  const [inside, setInside] = useState(!!first || !webgl)
  const [settled, setSettled] = useState(false) // overlay fully covers the scene
  const [sceneReady, setSceneReady] = useState(!webgl)
  const [loading, setLoading] = useState(webgl)
  const [open, setOpen] = useState(!webgl) // the loading screen has begun to part
  const [terminal, setTerminal] = useState(false)
  const [search, setSearch] = useState(false)
  const phone = usePhone()
  const [visit, setVisit] = useState(first ? 1 : 0) // counts requests for a section; without one a phone shows its Home Screen
  const [reading, setReading] = useState(true) // false while a phone shows anything but the resume
  const [launch, setLaunch] = useState<{ app: AppId } | null>(null)

  const target = useRef(inside ? 1 : 0)
  const zoom = useRef(target.current)
  const overlay = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)

  /* zoom drives the camera, the overlay's opacity and the HUD fade */
  useEffect(() => {
    let raf = 0, last = performance.now(), wasSettled = false
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const gap = target.current - zoom.current
      const speed = mode === 'scroll' ? 7 : 3.4
      zoom.current = reduced || Math.abs(gap) < 0.002 ? target.current : zoom.current + gap * (1 - Math.exp(-speed * dt))
      const z = zoom.current
      const o = Math.min(1, Math.max(0, (z - 0.9) / 0.085))
      if (overlay.current) {
        overlay.current.style.opacity = String(o)
        overlay.current.style.visibility = o > 0 ? 'visible' : 'hidden'
        overlay.current.style.pointerEvents = o > 0.6 ? 'auto' : 'none'
      }
      page.current?.style.setProperty('--hud', String(Math.max(0, 1 - z * 5)))
      page.current?.classList.toggle('hud-off', z > 0.12)
      if ((o === 1) !== wasSettled) { wasSettled = o === 1; setSettled(wasSettled) }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [mode, reduced])

  const enter = useCallback((s?: Section, slug: string | null = null) => {
    if (s) { setSection(s); setVisit((n) => n + 1) }
    setDetail(slug)
    target.current = 1
    setInside(true)
  }, [])
  const leave = useCallback(() => {
    if (!webgl) return
    target.current = 0
    setInside(false)
    setDetail(null)
    setTerminal(false)
  }, [webgl])
  const goSection = useCallback((s: Section) => enter(s), [enter])
  const openCase = useCallback((slug: string | null) => {
    if (!slug) return setDetail(null)
    enter(jobs.some((j) => j.slug === slug) ? 'experience' : 'projects', slug)
  }, [enter])

  /* URL ⇄ state */
  useEffect(() => {
    const next = inside && reading ? `#${section}${detail ? `/${detail}` : ''}` : ''
    if (location.hash !== next) history.replaceState(history.state, '', next || location.pathname + location.search)
  }, [inside, reading, section, detail])
  useEffect(() => {
    const f = () => { const h = parseHash(); if (h) enter(h.section, h.detail) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [enter])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#0a0a10' : '#e9ebf1')
  }, [theme])
  const toggleTheme = useCallback(() => setTheme((t) => { const n = t === 'dark' ? 'light' : 'dark'; store('theme', n); return n }), [])
  const pickMode = (m: Mode) => { setMode(m); store('mode', m) }

  /* keyboard */
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return setSearch((v) => !v) }
      if (search || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape' && inside) return detail ? setDetail(null) : terminal ? setTerminal(false) : leave()
      if ((e.target as HTMLElement).matches?.('input, textarea')) return
      if (inside && !detail && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const i = sections.indexOf(section) + (e.key === 'ArrowRight' ? 1 : -1)
        if (sections[i]) goSection(sections[i])
      }
    }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [search, inside, detail, terminal, section, leave, goSection])

  /* scroll mode: wheel or swipe scrubs the zoom, then walks the sections */
  const latest = useRef({ section, detail, search, phone })
  latest.current = { section, detail, search, phone }
  useEffect(() => {
    if (mode !== 'scroll' || loading) return
    let over = 0, quiet = 0, touchY = 0
    const push = (dy: number, el: EventTarget | null) => {
      const now = performance.now()
      const s = latest.current
      if (s.search || s.detail) return
      if (target.current < 1) {
        target.current = Math.min(1, Math.max(0, target.current + dy / 1500))
        if (target.current > 0.985) { target.current = 1; quiet = now + 700; over = 0; setInside(true) }
        return
      }
      if (s.phone) return // swipes belong to the phone's own gestures
      const box = (el as HTMLElement | null)?.closest?.<HTMLElement>('[data-scroll]') ?? overlay.current?.querySelector<HTMLElement>('.window-body')
      if (box?.classList.contains('term-body')) return
      if (box) {
        const room = dy > 0 ? box.scrollHeight - box.clientHeight - box.scrollTop : box.scrollTop
        if (room > 2) { over = 0; quiet = Math.max(quiet, now + 180); return }
      }
      if (now < quiet) return
      over = Math.sign(over) === Math.sign(dy) ? over + dy : dy
      if (Math.abs(over) < 220) return
      const i = sections.indexOf(s.section) + Math.sign(over)
      over = 0
      quiet = now + 650
      if (sections[i]) setSection(sections[i])
      else if (i < 0) { target.current = 0.9; setInside(false) }
    }
    const wheel = (e: WheelEvent) => push(e.deltaY * (e.deltaMode === 1 ? 32 : 1), e.target)
    const down = (e: TouchEvent) => { touchY = e.touches[0].clientY }
    const move = (e: TouchEvent) => { const y = e.touches[0].clientY; push((touchY - y) * 2.4, e.target); touchY = y }
    addEventListener('wheel', wheel, { passive: true })
    addEventListener('touchstart', down, { passive: true })
    addEventListener('touchmove', move, { passive: true })
    return () => { removeEventListener('wheel', wheel); removeEventListener('touchstart', down); removeEventListener('touchmove', move) }
  }, [mode, loading])

  const commands = useMemo<Command[]>(() => [
    ...sections.map((s) => ({ group: 'Sections', label: sectionLabel[s], hint: 'go to tab', run: () => goSection(s) })),
    ...projects.map((p) => ({ group: 'Projects', label: p.name, hint: p.tagline, run: () => openCase(p.slug) })),
    ...jobs.map((j) => ({ group: 'Experience', label: j.name, hint: j.role, run: () => openCase(j.slug) })),
    ...(['finder', 'safari', 'terminal', 'code', 'claude', 'telegram', 'spotify', 'postman'] as const).map((app) => ({ group: 'Apps', label: appName[app], hint: 'open', run: () => { enter(undefined, null); setLaunch({ app }) } })),
    { group: 'Actions', label: 'Toggle theme', hint: 'light or dark', run: toggleTheme },
    { group: 'Actions', label: 'Download resume', hint: 'PDF', run: () => { const a = document.createElement('a'); a.href = site.resume; a.download = ''; a.click() } },
    { group: 'Actions', label: 'Email me', hint: site.email, run: () => { location.href = `mailto:${site.email}` } },
  ], [enter, goSection, openCase, toggleTheme])

  const coarse = useMemo(() => matchMedia('(pointer: coarse)').matches, [])
  const mac = /Mac|iPhone|iPad/.test(navigator.userAgent)
  const shared: Omit<DesktopProps, 'live' | 'footer' | 'phone'> = {
    theme, section, detail, terminalOpen: terminal, setTerminalOpen: setTerminal, goSection, openCase, toggleTheme, openSearch: () => setSearch(true), leave, launch, visit, setReading,
  }
  const [ctx, setCtx] = useState<OpenMenu | null>(null)
  const footer = mode === 'scroll' ? 'keep scrolling for the next section' : coarse ? 'tap the menu bar icon to go back' : 'use ← → arrow keys to browse · esc to leave'

  return (
    <div className={`page${open ? ' is-ready' : ''}`} ref={page}>
      <div className="vignette" />
      {webgl && (
        <div className="stage" onContextMenu={(e) => { e.preventDefault(); setCtx({ x: e.clientX, y: e.clientY, items: [
          { label: 'Open the Resume', icon: <Laptop />, run: () => enter() }, { label: 'Search…', icon: <SearchIcon />, run: () => setSearch(true) }, null,
          { label: theme === 'dark' ? 'Use Light Appearance' : 'Use Dark Appearance', icon: <Contrast />, run: toggleTheme }, { label: 'View', sub: (['interactive', 'scroll'] as const).map((m) => ({ label: m === 'scroll' ? 'Scroll' : 'Interactive', checked: mode === m, run: () => pickMode(m) })) }, null,
          { label: 'Download resume.pdf', icon: <Download />, run: () => save(site.resume) }, { label: 'Hire Me…', run: () => goSection('hire') },
        ] }) }}>
          <Suspense fallback={null}>
            <Scene ready={open} zoom={zoom} paused={settled && !loading} reducedMotion={reduced} onReady={() => setSceneReady(true)}
              phone={phone ? site.iphone : null}
              screen={
                <div className={`screen-content${phone ? ' on-phone' : ''}`}>
                  <div inert><Desktop key={String(phone)} {...shared} phone={phone} visit={0} live={false} detail={null} footer={mode === 'scroll' ? 'scroll to zoom in' : 'click the screen to zoom in'} /></div>
                  <button className="screen-guard" aria-label="Open the resume" tabIndex={inside ? -1 : 0} onClick={() => enter()} />
                </div>
              } />
          </Suspense>
        </div>
      )}
      <div className="grain" />

      <div className="hud" inert={inside}>
        <header className="topbar">
          <span className="wordmark">{site.wordmark}<i>.</i></span>
          <div className="controls">
            {availability.open && <button className="pill avail-chip" onClick={() => goSection('hire')}><i className="avail-dot" />available<span className="long">&nbsp;for projects</span></button>}
            <button className="pill cmdk" aria-label="Search" onClick={() => setSearch(true)}>{mac ? '⌘ K' : 'Ctrl K'}</button>
            <div className="mode-switch" role="radiogroup" aria-label="Viewing mode">
              {(['interactive', 'scroll'] as const).map((m) => <button key={m} role="radio" aria-checked={mode === m} className={mode === m ? 'active' : ''} onClick={() => pickMode(m)}>{m}</button>)}
            </div>
            <button className="theme-toggle" aria-label="Toggle theme" onClick={toggleTheme}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          </div>
        </header>
        <div className="mobile-intro"><p className="mobile-name">{site.name}</p><p className="mobile-stack">{site.focus.map((f) => f.area).join(' • ')}</p></div>
        <div className="hint">{mode === 'scroll' ? <>scroll to explore <span className="cue"><i /><i /></span></> : `${coarse ? 'tap' : 'click'} the screen to ${phone ? 'start' : 'read the resume'}`}</div>
        <span className="corner left">{site.title}</span>
        <span className="corner right">© {new Date().getFullYear()}</span>
      </div>

      <div className="os-overlay" ref={overlay} inert={!inside}>
        <Desktop {...shared} phone={phone} live={inside} footer={footer} />
      </div>

      {mode === 'scroll' && !loading && webgl && (
        <nav className="scroll-rail" aria-label="Progress">
          <button className={`rail-item${inside ? '' : ' active'}`} onClick={leave}><span>intro</span><i /></button>
          {sections.map((s) => <button key={s} className={`rail-item${inside && s === section ? ' active' : ''}`} onClick={() => goSection(s)}><span>{sectionLabel[s]}</span><i /></button>)}
        </nav>
      )}
      {ctx && <div className="site-menu"><ContextMenu key={`${ctx.x} ${ctx.y}`} menu={ctx} close={() => setCtx(null)} /></div>}
      {search && <Spotlight commands={commands} onClose={() => setSearch(false)} />}
      {loading && <Loading done={sceneReady} onOpen={() => setOpen(true)} onExit={() => setLoading(false)} />}
    </div>
  )
}
