import { useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { genie } from './genie'

export type WinState = 'open' | 'closed' | 'min'
export type WinControls = { close: () => void; min: (slow?: boolean) => void; zoom: () => void }
type Bar = { onPointerDown: (e: PointerEvent<HTMLElement>) => void; onPointerMove: (e: PointerEvent) => void; onPointerUp: () => void; onPointerCancel: () => void; onDoubleClick: (e: MouseEvent<HTMLElement>) => void }

const Traffic = ({ close, min, zoom }: WinControls) => (
  <span className="traffic-group">
    <button className="traffic red" aria-label="Close window" onClick={close}><svg viewBox="0 0 8 8"><path d="m2 2 4 4M6 2 2 6" /></svg></button>
    <button className="traffic yellow" aria-label="Minimize window" onClick={(e) => min(e.shiftKey)}><svg viewBox="0 0 8 8"><path d="M1.500 4h5" /></svg></button>
    <button className="traffic green" aria-label="Zoom window" onClick={zoom}><svg viewBox="0 0 8 8"><path d="M4 1.500v5M1.500 4h5" /></svg></button>
  </span>
)

/** A window: dragging, zooming, closing, and the genie to and from its Dock icon (`dock`). */
export function Win({ dock, cls, state, setState, live, z, active, raise, controls, children }: {
  dock: string; cls: string; state: WinState; setState: (s: WinState) => void; live: boolean; z: number; active: boolean
  raise: () => void; controls: (c: WinControls) => void; children: (bar: Bar, traffic: ReactNode) => ReactNode
}) {
  const el = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [max, setMax] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const start = useRef<{ x: number; y: number } | null>(null)
  const busy = useRef(false)
  const was = useRef(state)
  const icon = () => {
    const find = (a: string) => el.current?.closest('.desktop')?.querySelector<HTMLElement>(`[data-app="${a}"]`)
    const own = find(dock)
    return own?.offsetWidth ? own : find('finder') // phones show fewer icons
  }
  useLayoutEffect(() => {
    if (was.current === 'min' && state === 'open' && el.current) genie(el.current, icon(), true)
    was.current = state
  }, [state])

  const c: WinControls = {
    close: () => { setLeaving(true); setTimeout(() => { setLeaving(false); setMax(false); setState('closed') }, 240) },
    // As on a Mac, holding Shift plays the genie in slow motion.
    min: async (slow) => {
      if (!el.current || busy.current) return
      busy.current = true
      await genie(el.current, icon(), false, slow ? 2800 : undefined)
      busy.current = false
      setState('min')
    },
    zoom: () => setMax(!max),
  }
  controls(c)
  if (state === 'closed') return null
  const bar: Bar = {
    onPointerDown: (e) => {
      if (!live || max || (e.target as HTMLElement).closest('button, a, input')) return
      start.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e) => { if (start.current) setPos({ x: e.clientX - start.current.x, y: Math.max(-20, e.clientY - start.current.y) }) },
    onPointerUp: () => { start.current = null },
    onPointerCancel: () => { start.current = null },
    onDoubleClick: (e) => { if (!(e.target as HTMLElement).closest('button, a, input')) c.zoom() },
  }
  const style: CSSProperties = { zIndex: z, visibility: state === 'min' ? 'hidden' : undefined, translate: max ? undefined : `${pos.x}px ${pos.y}px` }
  return (
    <div ref={el} data-win={dock} className={`${cls}${max ? ' maximized' : ''}${leaving ? ' w-close' : ''}${active ? '' : ' inactive'}`} style={style} onPointerDown={raise}>
      {children(bar, <Traffic {...c} />)}
    </div>
  )
}
