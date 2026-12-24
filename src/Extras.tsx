import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { availability } from './content'
import { Bell, Check, Contrast, Controls, Expand, Link, Moon, Sun } from './icons'

/** Close a popover on an outside press or Escape. */
export function useDismiss(open: boolean, box: RefObject<HTMLElement | null>, close: () => void) {
  const latest = useRef(close)
  latest.current = close
  useEffect(() => {
    if (!open) return
    const off = (e: Event) => { if (!box.current?.contains(e.target as Node)) latest.current() }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); latest.current() } }
    addEventListener('pointerdown', off)
    addEventListener('keydown', esc, true)
    return () => { removeEventListener('pointerdown', off); removeEventListener('keydown', esc, true) }
  }, [open, box])
}

/* Liquid Glass: 0 is clear, 1 is fully tinted. Every glass surface reads --g. */
const readGlass = () => {
  try { const v = parseFloat(localStorage.getItem('glass') ?? ''); return v >= 0 && v <= 1 ? v : 0.5 } catch { return 0.5 }
}
const setVar = (k: string, v: number) => document.documentElement.style.setProperty(k, String(v))
setVar('--g', readGlass())

const Slider = ({ label, value, min = 0, from, to, onChange }: { label: string; value: number; min?: number; from: ReactNode; to: ReactNode; onChange: (v: number) => void }) => (
  <div className="cc-card">
    <strong>{label}</strong>
    <div className="cc-slide">{from}<input type="range" min={min} max="1" step="0.05" value={value} aria-label={label} aria-valuetext={`${Math.round(value * 100)}%`}
      style={{ ['--v' as string]: `${((value - min) / (1 - min)) * 100}%` }} onChange={(e) => onChange(+e.target.value)} />{to}</div>
  </div>
)
const Tile = ({ icon, label, state, on, run }: { icon: ReactNode; label: string; state: string; on?: boolean; run: () => void }) => (
  <button className={`cc-tile${on ? ' on' : ''}`} aria-pressed={on} onClick={run}><i>{icon}</i><span><strong>{label}</strong><span>{state}</span></span></button>
)

export type ControlCenterProps = { theme: 'dark' | 'light'; toggleTheme: () => void; focus: boolean; setFocus: (v: boolean) => void }
export function ControlCenter({ theme, toggleTheme, focus, setFocus }: ControlCenterProps) {
  const [open, setOpen] = useState(false)
  const [glass, setGlass] = useState(readGlass)
  const [light, setLight] = useState(1)
  const [full, setFull] = useState(false)
  const [shared, setShared] = useState('')
  const box = useRef<HTMLDivElement>(null)
  useDismiss(open, box, () => setOpen(false))
  useEffect(() => {
    const f = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', f)
    return () => document.removeEventListener('fullscreenchange', f)
  }, [])
  useEffect(() => {
    if (!shared) return
    const id = setTimeout(() => setShared(''), 2200)
    return () => clearTimeout(id)
  }, [shared])
  const share = async () => {
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({ title: document.title, url: location.href })
      await navigator.clipboard.writeText(location.href)
      setShared('Copied')
    } catch (e) { if ((e as Error).name !== 'AbortError') setShared('Not available') }
  }
  const fullscreen = () => { (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}) }
  return (
    <div className="cc" ref={box}>
      <button className="menubar-toggle" aria-label="Control Center" aria-expanded={open} onClick={() => setOpen(!open)}><Controls size={17} /></button>
      {open && (
        <div className="cc-panel" role="dialog" aria-label="Control Center">
          <div className="cc-tiles">
            <Tile icon={<Contrast size={17} />} label="Dark Mode" state={theme === 'dark' ? 'On' : 'Off'} on={theme === 'dark'} run={toggleTheme} />
            <Tile icon={<Bell size={17} />} label="Focus" state={focus ? 'On' : 'Off'} on={focus} run={() => setFocus(!focus)} />
            <Tile icon={shared === 'Copied' ? <Check size={17} /> : <Link size={17} />} label="Share" state={shared || 'Copy link'} run={share} />
            {document.fullscreenEnabled && <Tile icon={<Expand size={17} />} label="Full Screen" state={full ? 'On' : 'Off'} on={full} run={fullscreen} />}
          </div>
          <Slider label="Display" value={light} min={0.3} from={<Moon size={14} />} to={<Sun size={15} />} onChange={(v) => { setLight(v); setVar('--dim', (1 - v) * 0.85) }} />
          <Slider label="Liquid Glass" value={glass} from={<span>Clear</span>} to={<span>Tinted</span>}
            onChange={(v) => { setGlass(v); setVar('--g', v); try { localStorage.setItem('glass', String(v)) } catch { /* private mode */ } }} />
        </div>
      )}
    </div>
  )
}

/** The menu bar clock; a click opens the widgets. */
export function ClockCenter({ now, children, onAvailable }: { now: Date; children: ReactNode; onAvailable: () => void }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useDismiss(open, box, () => setOpen(false))
  const lead = new Date(now.getFullYear(), now.getMonth(), 1).getDay()
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const [h, m] = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit' }).split(':').map(Number)
  const persian = now.toLocaleDateString('en-US-u-ca-persian', { timeZone: 'Asia/Tehran', day: 'numeric', month: 'long' })
  return (
    <div className="cc" ref={box}>
      <button className="menubar-clock" aria-label="Clock and widgets" aria-expanded={open} onClick={() => setOpen(!open)}>{children}</button>
      {open && (
        <div className="cc-panel widgets" role="dialog" aria-label="Widgets">
          <div className="cc-card">
            <strong className="w-month">{now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
            <div className="w-cal">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <b key={i}>{d}</b>)}
              {Array.from({ length: lead }, (_, i) => <span key={`x${i}`} />)}
              {Array.from({ length: days }, (_, i) => <span key={i} className={i + 1 === now.getDate() ? 'today' : ''}>{i + 1}</span>)}
            </div>
          </div>
          <div className="cc-card w-clock">
            <svg viewBox="0 0 80 80" width="76" height="76" aria-hidden>
              <circle cx="40" cy="40" r="39" fill="var(--s-win)" />
              {Array.from({ length: 12 }, (_, i) => <path key={i} d="M40 5v5" stroke="currentColor" strokeWidth={i % 3 ? 1.2 : 2.4} opacity={i % 3 ? 0.45 : 0.9} transform={`rotate(${i * 30} 40 40)`} />)}
              <path d="M40 43V22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" transform={`rotate(${h * 30 + m / 2} 40 40)`} />
              <path d="M40 44V13" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" transform={`rotate(${m * 6} 40 40)`} />
              <circle cx="40" cy="40" r="3" fill="#ff9f0a" />
            </svg>
            <span><strong>Tehran</strong><b>{String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}</b><span>{persian}</span></span>
          </div>
          {availability.open && <button className="cc-card w-avail" onClick={() => { setOpen(false); onAvailable() }}><strong><i className="avail-dot" />{availability.headline}</strong><span>Click to get in touch.</span></button>}
        </div>
      )}
    </div>
  )
}

/** Right-click menu for the bare desktop. */
export function ContextMenu({ at, items, close }: { at: { x: number; y: number }; items: ({ label: string; run: () => void } | null)[]; close: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  useDismiss(true, box, close)
  useEffect(() => { box.current?.querySelector('button')?.focus({ preventScroll: true }) }, [])
  const move = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const all = [...box.current!.querySelectorAll('button')], i = all.indexOf(document.activeElement as HTMLButtonElement)
    all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length].focus()
  }
  return (
    <div className="mac-menu-panel context" role="menu" aria-label="Desktop" ref={box} style={{ left: at.x, top: at.y }} onKeyDown={move}>
      {items.map((it, i) => it ? <button key={i} role="menuitem" className="mac-menu-item" onClick={() => { close(); it.run() }}>{it.label}</button> : <div key={i} className="mac-menu-sep" />)}
    </div>
  )
}
