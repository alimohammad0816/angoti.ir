import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { AppGlyph, appName, appTint, FolderIcon, PdfIcon, type AppId } from './AppIcons'
import type { Song } from './Apps'
import { availability, site, type Section } from './content'
import type { DesktopProps } from './Desktop'
import { useBattery, useControls, useNetwork } from './Extras'
import type { App } from './fs'
import { Battery, Bell, Briefcase, Check, Contrast, Download, Expand, Github, Grid, Laptop, Link, LinkedIn, Mail, Moon, Search, Sun, Wifi, XLogo } from './icons'
import type { WinControls, WinState } from './Windows'

/* The iPhone version, for narrow screens: Home Screen, full-screen apps, Dynamic Island, Control Center. */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const EASE = 'cubic-bezier(.22, .9, .28, 1)'

/** A full-screen app. It grows out of its icon; dragging the bottom bar up sends it back. */
export function PhoneWin({ app, cls, state, setState, z, controls, next, children }: {
  app: App; cls: string; state: WinState; setState: (s: WinState) => void; z: number
  controls: (c: WinControls) => void; next: (d: number) => boolean; children: ReactNode
}) {
  const el = useRef<HTMLDivElement>(null)
  const was = useRef<WinState>('closed')
  const anim = useRef<Animation | null>(null)
  const drag = useRef<{ x: number; y: number; t: number; moved: boolean; dx: number; dy: number } | null>(null)
  const dragged = useRef(false)

  /** The app squeezed onto its icon: a square cut of its top, scaled down. */
  const onIcon = (): Keyframe | null => {
    const desk = el.current?.closest('.desktop'), icon = desk?.querySelector(`[data-app="${app}"] .dock-icon`)
    if (!desk || !icon || !el.current) return null
    const o = desk.getBoundingClientRect(), r = icon.getBoundingClientRect(), w = o.width
    return { transform: `translate(${r.left - o.left}px, ${r.top - o.top}px) scale(${r.width / w})`, clipPath: `inset(0px 0px ${Math.max(0, o.height - w)}px 0px round ${w * 0.27}px)`, opacity: 0 }
  }
  const full: Keyframe = { transform: 'translate(0px, 0px) scale(1)', clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 }

  useLayoutEffect(() => {
    if (state !== 'open') anim.current?.cancel()
    else if (was.current !== 'open' && el.current && !calm()) {
      const over = el.current.parentElement!.querySelector(`[data-state=open]:not([data-win="${app}"])`)
      const icon = onIcon()
      el.current.animate(over || !icon ? [{ transform: over ? 'translateX(100%)' : 'translateY(40px)', opacity: over ? 1 : 0 }, { transform: 'none', opacity: 1 }]
        : [icon, { opacity: 1, offset: 0.3 }, full], { duration: 430, easing: EASE })
    }
    was.current = state
  }, [state])

  const home = (to: WinState = 'min') => {
    const e = el.current, icon = onIcon()
    if (!e || anim.current?.playState === 'running') return
    if (!icon || calm()) { e.style.transform = e.style.clipPath = ''; return setState(to) }
    const now = getComputedStyle(e), from = { transform: now.transform === 'none' ? full.transform : now.transform, clipPath: now.clipPath === 'none' ? full.clipPath : now.clipPath, opacity: 1 }
    e.style.transform = e.style.clipPath = ''
    anim.current = e.animate([from, { opacity: 1, offset: 0.6 }, icon], { duration: 380, easing: EASE, fill: 'forwards' })
    anim.current.onfinish = () => setState(to)
  }
  controls({ close: () => home('closed'), min: () => home(), zoom: () => {} })
  if (state === 'closed') return null

  const down = (e: PointerEvent<HTMLElement>) => { dragged.current = false; drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, dx: 0, dy: 0 }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => {
    const d = drag.current, box = el.current
    if (!d || !box) return
    d.dx = e.clientX - d.x
    d.dy = Math.min(0, e.clientY - d.y)
    if (Math.hypot(d.dx, d.dy) > 6) d.moved = dragged.current = true
    if (!d.moved) return
    const w = box.offsetWidth, h = box.offsetHeight, k = Math.max(0.4, 1 + (d.dy * 0.9) / h)
    box.style.transform = `translate(${((1 - k) * w) / 2 + d.dx}px, ${h + d.dy * 0.6 - k * h}px) scale(${k})`
    box.style.clipPath = 'inset(0px 0px 0px 0px round 46px)'
  }
  const up = () => {
    const d = drag.current, box = el.current
    drag.current = null
    if (!d?.moved || !box) return
    if (d.dy < -70 || d.dy / (performance.now() - d.t) < -0.35) return home()
    const swap = Math.abs(d.dx) > 60 && next(d.dx > 0 ? -1 : 1)
    if (!swap && !calm()) box.animate([{ transform: box.style.transform, clipPath: box.style.clipPath }, { transform: full.transform, clipPath: full.clipPath }] as Keyframe[], { duration: 320, easing: EASE })
    box.style.transform = box.style.clipPath = ''
  }
  const cancel = () => { drag.current = null; if (el.current) el.current.style.transform = el.current.style.clipPath = '' }
  const style: CSSProperties = { zIndex: z, visibility: state === 'min' ? 'hidden' : undefined }
  return (
    <div ref={el} data-win={app} data-state={state} className={cls} style={style}>
      {children}
      <button className="ph-bar" aria-label="Go to the Home Screen" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onClick={() => { if (!dragged.current) home() }}><i /></button>
    </div>
  )
}

const label = (a: AppId) => (a === 'finder' ? 'Files' : appName[a])
const Icon = ({ name, cls, icon, app, run, href, download }: { name: string; cls: string; icon: ReactNode; app?: AppId; run?: () => void; href?: string; download?: boolean }) => {
  const inner = <><span className={`dock-icon ${cls}`}>{icon}</span><span className="ph-name">{name}</span></>
  return href
    ? <a className="ph-icon" href={href} download={download || undefined} target={download ? undefined : '_blank'} rel="noreferrer">{inner}</a>
    : <button className="ph-icon" data-app={app} onClick={run}>{inner}</button>
}

export function PhoneHome({ hidden, launch, go, search, leave, menu }: {
  hidden: boolean; launch: (a: AppId) => void; go: (s: Section) => void; search: () => void; leave: () => void; menu: (e: MouseEvent) => void
}) {
  const now = useNow()
  const box = useRef<HTMLDivElement>(null)
  const start = useRef(-1)
  const app = (a: AppId) => <Icon key={a} app={a} name={label(a)} cls={a === 'finder' ? 'ph-files' : appTint[a]} icon={a === 'finder' ? <FolderIcon /> : <AppGlyph app={a} />} run={() => launch(a)} />
  return (
    <div className="ph-home" inert={hidden} onContextMenu={menu}
      onTouchStart={(e) => { start.current = box.current!.scrollTop < 2 ? e.touches[0].clientY : -1 }}
      onTouchEnd={(e) => { if (start.current >= 0 && e.changedTouches[0].clientY - start.current > 70) search() }}>
      <div className="ph-pages" ref={box}>
        <div className="ph-widgets">
          <button className="ph-widget ph-me" onClick={() => go('about')}>
            <img src={site.avatar} alt="" /><strong>{site.name}</strong><span>{site.title}</span>
            {availability.open && <em><i className="avail-dot" />available</em>}
          </button>
          <button className="ph-widget ph-date" onClick={() => go('hire')}>
            <b>{now.toLocaleDateString('en-US', { weekday: 'long' })}</b><strong>{now.getDate()}</strong>
            <span>Tehran {now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit' })}</span><span className="ph-cta">Get in touch</span>
          </button>
        </div>
        <div className="ph-grid">
          <Icon name="Projects" cls="ph-t1" icon={<Grid size={30} />} run={() => go('projects')} />
          <Icon name="Experience" cls="ph-t2" icon={<Briefcase size={30} />} run={() => go('experience')} />
          {(['finder', 'terminal', 'code', 'claude', 'spotify', 'postman'] as const).map(app)}
          <Icon name="GitHub" cls="i-dark" icon={<Github size={32} />} href={site.github} />
          {site.linkedin && <Icon name="LinkedIn" cls="i-in" icon={<LinkedIn size={30} />} href={site.linkedin} />}
          {site.x && <Icon name="X" cls="i-dark" icon={<XLogo size={28} />} href={site.x} />}
          <Icon name="Resume PDF" cls="ph-t3" icon={<PdfIcon />} href={site.resume} download />
          <Icon name="MacBook" cls="ph-t4" icon={<Laptop size={32} />} run={leave} />
        </div>
      </div>
      <button className="ph-search" onClick={search}><Search size={13} />Search</button>
      <div className="ph-dock">{(['resume', 'safari', 'telegram', 'mail'] as const).map(app)}</div>
    </div>
  )
}

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 5000); return () => clearInterval(id) }, [])
  return now
}
function useSong() {
  const [song, setSong] = useState<Song | null>(null)
  useEffect(() => {
    const f = (e: Event) => setSong((e as CustomEvent<Song | null>).detail)
    addEventListener('song', f)
    return () => removeEventListener('song', f)
  }, [])
  return song
}
const Art = ({ hue }: { hue: number }) => <i className="sp-art" style={{ ['--h' as string]: hue }}>♪</i>
const PlayIcon = ({ paused }: { paused: boolean }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden><path d={paused ? 'M7 4.500v15l12.500-7.500Z' : 'M6.500 5h4v14h-4zM13.500 5h4v14h-4z'} /></svg>
const NextIcon = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden><path d="M4 5.500v13l8-6.500ZM12 5.500v13l8-6.500Z" /></svg>

/** Status bar, Dynamic Island and Control Center: always on top. */
export function IslandAndStatus({ p, front, note, setNote, focus, setFocus, contact, launch, download }: {
  p: DesktopProps; front?: App; note: boolean; setNote: (v: boolean) => void; focus: boolean; setFocus: (v: boolean) => void; contact: () => void; launch: (a: AppId) => void; download: () => void
}) {
  const now = useNow(), power = useBattery(), net = useNetwork(), song = useSong()
  const [cc, setCc] = useState(false)
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState<{ icon: ReactNode; text: string } | null>(null)
  const island = useRef<HTMLDivElement>(null)
  const from = useRef<number | null>(null)
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 1700)
    return () => clearTimeout(id)
  }, [toast])
  const online = useRef(net.online)
  useEffect(() => {
    if (online.current !== net.online) setToast({ icon: <Wifi size={17} off={!net.online} />, text: net.online ? 'Connected' : 'Offline' })
    online.current = net.online
  }, [net.online])
  useEffect(() => setOpen(false), [front])
  useEffect(() => {
    if (!open) return
    const off = (e: Event) => { if (!island.current?.contains(e.target as Node)) setOpen(false) }
    addEventListener('pointerdown', off)
    return () => removeEventListener('pointerdown', off)
  }, [open])
  const track = song && !(front === 'spotify') ? song : null
  const kind = toast ? 'toast' : note ? 'note' : open ? (track ? 'song' : 'note') : track && !track.paused ? 'playing' : 'idle'
  const dark = p.theme === 'light' && front && front !== 'terminal' && front !== 'code' && !cc
  const pct = power && Math.round(power.level * 100)
  return <>
    <div className={`ph-status${dark ? ' dark' : ''}`} onPointerDown={(e) => { from.current = e.clientY; if ((e.target as Element).closest('.ph-right')) (e.target as Element).releasePointerCapture?.(e.pointerId) }}
      onPointerMove={(e) => { if (from.current !== null && e.clientY - from.current > 24) { from.current = null; setCc(true) } }} onPointerUp={() => { from.current = null }} onPointerCancel={() => { from.current = null }}>
      <time>{now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, '')}</time>
      <button className="ph-right" aria-label={`Control Center. ${net.online ? 'Connected' : 'Offline'}${pct === null ? '' : `, battery ${pct}%`}`} aria-expanded={cc} onClick={() => setCc(!cc)}>
        {focus && <Moon size={14} />}<Wifi size={18} off={!net.online} /><Battery size={25} level={power?.level} charging={power?.charging} />
      </button>
    </div>
    <div className={`ph-island is-${kind}`} ref={island} role="status">
      {kind === 'idle' && <button aria-label="Dynamic Island" onClick={() => setOpen(true)} />}
      {kind === 'toast' && <span className="ph-in">{toast!.icon}<strong>{toast!.text}</strong></span>}
      {kind === 'playing' && <button className="ph-in" aria-label={`Now playing: ${track!.title}`} onClick={() => setOpen(true)}><Art hue={track!.hue} /><i className="sp-bars"><b /><b /><b /></i></button>}
      {kind === 'song' && <span className="ph-in"><Art hue={track!.hue} /><button className="ph-text" dir="auto" onClick={() => launch('spotify')}><strong>{track!.title}</strong><span>{track!.artists}</span></button>
        <button aria-label={track!.paused ? 'Play' : 'Pause'} onClick={track!.toggle}><PlayIcon paused={track!.paused} /></button><button aria-label="Next song" onClick={track!.next}><NextIcon /></button></span>}
      {kind === 'note' && <span className="ph-in"><img src={site.avatar} alt="" /><button className="ph-text" onClick={() => { setNote(false); setOpen(false); contact() }}><strong>{site.name}</strong><span>{availability.open ? availability.headline : site.title}</span></button>
        <button className="ph-go" aria-label="Get in touch" onClick={() => { setNote(false); setOpen(false); contact() }}><Mail size={19} /></button></span>}
    </div>
    {cc && <PhoneControls p={p} song={song} focus={focus} close={() => setCc(false)} launch={launch} download={download}
      setFocus={(v) => { setFocus(v); setToast({ icon: <Moon size={17} />, text: v ? 'Focus On' : 'Focus Off' }) }} />}
  </>
}

function Level({ label, value, min = 0, icon, onChange }: { label: string; value: number; min?: number; icon: ReactNode; onChange: (v: number) => void }) {
  const set = (v: number) => onChange(Math.round(Math.min(1, Math.max(min, v)) * 100) / 100)
  const at = (e: PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); set(min + (1 - min) * (1 - (e.clientY - r.top) / r.height)) }
  const share = (value - min) / (1 - min)
  return (
    <div className="pc-level" role="slider" tabIndex={0} aria-label={label} aria-orientation="vertical" aria-valuemin={min * 100} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); at(e) }} onPointerMove={(e) => { if (e.buttons) at(e) }}
      onKeyDown={(e) => { const d = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); set(value + d) } }}>
      <i style={{ transform: `scaleY(${share})` }} /><span className={share > 0.2 ? 'on' : ''}>{icon}</span>
    </div>
  )
}

function PhoneControls({ p, song, focus, setFocus, close, launch, download }: { p: DesktopProps; song: Song | null; focus: boolean; setFocus: (v: boolean) => void; close: () => void; launch: (a: AppId) => void; download: () => void }) {
  const c = useControls(), power = useBattery(), net = useNetwork()
  const box = useRef<HTMLDivElement>(null)
  const y = useRef(0)
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    box.current?.focus()
    return () => back?.focus?.({ preventScroll: true })
  }, [])
  const Round = ({ label, icon, on, run }: { label: string; icon: ReactNode; on?: boolean; run: () => void }) => <button className={`pc-round${on ? ' on' : ''}`} aria-label={label} aria-pressed={on} onClick={run}>{icon}</button>
  const then = (f: () => void) => () => { close(); f() }
  return (
    <div className="pc" role="dialog" aria-modal="true" aria-label="Control Center" tabIndex={-1} ref={box} onClick={(e) => { if (!(e.target as Element).closest('.pc-grid > *')) close() }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); close() } }}
      onTouchStart={(e) => { y.current = (e.target as Element).closest('.pc-level') ? NaN : e.touches[0].clientY }} onTouchEnd={(e) => { if (y.current - e.changedTouches[0].clientY > 60) close() }}>
      <div className="pc-grid">
        <div className="pc-card">
          <span className="pc-line"><i className={net.online ? 'on' : ''}><Wifi size={19} off={!net.online} /></i><span><strong>Network</strong><span>{net.online ? (net.speed ? `${net.speed >= 10 ? '10+' : net.speed} Mbps` : 'Connected') : 'Offline'}</span></span></span>
          <span className="pc-line"><i className={power?.charging ? 'on green' : ''}><Battery size={22} level={power?.level} charging={power?.charging} /></i><span><strong>Battery</strong><span>{power ? `${Math.round(power.level * 100)}%` : 'Not shared'}</span></span></span>
        </div>
        <div className="pc-card pc-song">
          <button dir="auto" onClick={then(() => launch('spotify'))}><strong>{song?.title ?? 'Not Playing'}</strong><span>{song?.artists ?? 'Open Spotify'}</span></button>
          <span><button aria-label={song && !song.paused ? 'Pause' : 'Play'} disabled={!song} onClick={song?.toggle}><PlayIcon paused={!song || song.paused} /></button><button aria-label="Next song" disabled={!song} onClick={song?.next}><NextIcon /></button></span>
        </div>
        <Round label="Dark Mode" icon={<Contrast size={24} />} on={p.theme === 'dark'} run={p.toggleTheme} />
        <Round label="Focus" icon={<Bell size={24} />} on={focus} run={() => setFocus(!focus)} />
        <Level label="Display" value={c.light} min={0.3} icon={<Sun size={24} />} onChange={c.dim} />
        <Level label="Liquid Glass" value={c.glass} icon={<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.700" aria-hidden><path d="M12 3.500c4 4.500 6 7.500 6 10.500a6 6 0 0 1-12 0c0-3 2-6 6-10.500Z" /></svg>} onChange={c.tint} />
        <Round label={c.shared || 'Share'} icon={c.shared === 'Copied' ? <Check size={24} /> : <Link size={24} />} run={c.share} />
        <Round label="Search" icon={<Search size={24} />} run={then(p.openSearch)} />
        <Round label="Download resume.pdf" icon={<Download size={24} />} run={download} />
        <Round label="Back to the MacBook" icon={<Laptop size={25} />} run={then(p.leave)} />
        {document.fullscreenEnabled && <Round label="Full Screen" icon={<Expand size={23} />} on={c.full} run={c.fullscreen} />}
      </div>
    </div>
  )
}
