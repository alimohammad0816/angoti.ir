import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { useDismiss } from './Extras'
import { Chevron, Copy, Info, Out, Picture, Search } from './icons'

/* The right-click menu. Parts of the desktop with their own data (files, tabs, the terminal)
   call `open` themselves; everything else is worked out from what was clicked, in Desktop.tsx. */
export type MenuItem = { label: string; icon?: ReactNode; run?: () => void; sub?: MenuItem[]; checked?: boolean } | null
export type Info = { icon: ReactNode; name: string; rows: [string, string][] }
export type OpenMenu = { x: number; y: number; above?: boolean; items: MenuItem[] }
export const MenuContext = createContext<{ open: (e: MouseEvent, items: MenuItem[], above?: Element) => void; info: (i: Info) => void }>({ open: () => {}, info: () => {} })
export const useMenu = () => useContext(MenuContext)

export const copy = (text: string) => { navigator.clipboard?.writeText(text).catch(() => {}) }
export const save = (href: string) => { const a = document.createElement('a'); a.href = href; a.download = ''; a.click() }
export const visitTab = (href: string) => { window.open(href, '_blank', 'noopener') }
export const byTouch = (e: MouseEvent) => (e.nativeEvent as globalThis.PointerEvent).pointerType === 'touch'

const TEXT = '.section, .ql-info, .term-body, .v-code pre, .tg-msg, .cl-a, .cl-q, .pm-out, .f-preview pre'
/** The selected text under a right-click. As on a Mac, the word under the pointer is selected if nothing is. */
export function textAt(e: MouseEvent, pick = true): string {
  const t = e.target as Element, sel = getSelection()
  if (!sel || !t.closest(TEXT)) return ''
  const now = sel.toString().trim()
  if (now && [...sel.getRangeAt(0).getClientRects()].some((r) => e.clientX >= r.left - 2 && e.clientX <= r.right + 2 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8)) return now
  const range = pick && document.caretRangeFromPoint?.(e.clientX, e.clientY), node = range && range.startContainer
  if (!node || node.nodeType !== Node.TEXT_NODE) return ''
  const s = node.textContent!, letter = /[\p{L}\p{N}_’'-]/u
  let a = range.startOffset, b = a
  while (a > 0 && letter.test(s[a - 1])) a--
  while (b < s.length && letter.test(s[b])) b++
  if (a === b) return ''
  range.setStart(node, a); range.setEnd(node, b)
  const r = range.getBoundingClientRect()
  if (e.clientX < r.left - 3 || e.clientX > r.right + 3 || e.clientY < r.top - 8 || e.clientY > r.bottom + 8) return ''
  sel.removeAllRanges(); sel.addRange(range)
  return range.toString()
}
export const textItems = (text: string, openUrl: (u: string) => void): MenuItem[] => [
  { label: 'Copy', icon: <Copy />, run: () => copy(text) },
  { label: `Search the Web for “${text.length > 22 ? `${text.slice(0, 21).trimEnd()}…` : text.replace(/\s+/g, ' ')}”`, icon: <Search />, run: () => openUrl(`https://duckduckgo.com/?q=${encodeURIComponent(text.slice(0, 300))}`) },
  ...('speechSynthesis' in window ? [{ label: 'Speak', run: () => { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(text.slice(0, 600))) } }] : []),
]
export const fieldItems = (f: HTMLInputElement | HTMLTextAreaElement): MenuItem[] => {
  const on = (command: string, value?: string) => () => { f.focus({ preventScroll: true }); document.execCommand(command, false, value) }
  const some = f.selectionStart === null || f.selectionStart !== f.selectionEnd
  return [
    { label: 'Cut', run: some ? on('cut') : undefined }, { label: 'Copy', icon: <Copy />, run: some ? on('copy') : undefined },
    { label: 'Paste', run: navigator.clipboard?.readText ? () => { navigator.clipboard.readText().then((t) => on('insertText', t)()).catch(() => f.focus()) } : undefined },
    null, { label: 'Select All', run: f.value ? () => { f.focus({ preventScroll: true }); f.select() } : undefined },
  ]
}
export const linkItems = (href: string, openUrl?: (u: string) => void): MenuItem[] => href.startsWith('mailto:')
  ? [{ label: 'New Email', icon: <Out />, run: () => { location.href = href } }, { label: 'Copy Address', icon: <Copy />, run: () => copy(href.slice(7).split('?')[0]) }]
  : [...(openUrl ? [{ label: 'Open in Safari', run: () => openUrl(href) }] : []), { label: 'Open Link in New Tab', icon: <Out />, run: () => visitTab(href) }, null, { label: 'Copy Link', icon: <Copy />, run: () => copy(href) }]
export const imageItems = (src: string): MenuItem[] => [
  { label: 'Open Image in New Tab', icon: <Picture />, run: () => visitTab(src) }, { label: 'Save Image', run: () => save(src) }, null, { label: 'Copy Image Address', icon: <Copy />, run: () => copy(src) },
]
export const infoItem = (run: () => void): MenuItem => ({ label: 'Get Info', icon: <Info />, run })

function Panel({ items, label, place, close, back, sub }: { items: MenuItem[]; label: string; place: (w: number, h: number, area: HTMLElement) => { left: number; top: number }; close: () => void; back?: () => void; sub?: (i: number, el: HTMLElement | null, focus?: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<{ left: number; top: number }>()
  useLayoutEffect(() => { setAt(place(box.current!.offsetWidth, box.current!.offsetHeight, box.current!.parentElement!.parentElement!)) }, [place])
  const icons = items.some((it) => it?.icon || it?.checked !== undefined)
  const onKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation()
    const all = [...box.current!.querySelectorAll<HTMLElement>('button:not(:disabled)')], i = all.indexOf(document.activeElement as HTMLElement)
    const to = { ArrowDown: i + 1, ArrowUp: i < 0 ? all.length - 1 : i - 1, Home: 0, End: all.length - 1 }[e.key]
    if (to !== undefined) { e.preventDefault(); all[(to + all.length) % all.length]?.focus() }
    if (e.key === 'Tab') { e.preventDefault(); close() }
    if (e.key === 'ArrowLeft') { e.preventDefault(); back?.() }
    const k = Number(all[i]?.dataset.i)
    if (e.key === 'ArrowRight' && items[k]?.sub) { e.preventDefault(); sub?.(k, all[i], true) }
  }
  return (
    <div className={`mac-menu-panel context${icons ? ' icons' : ''}`} role="menu" aria-label={label} tabIndex={-1} ref={box} style={at ?? { opacity: 0 }} onKeyDown={onKeyDown} onMouseDown={(e) => e.preventDefault()}>
      {items.map((it, i) => it
        ? <button key={i} data-i={i} role={it.checked === undefined ? 'menuitem' : 'menuitemradio'} aria-checked={it.checked} aria-haspopup={it.sub ? 'menu' : undefined} className="mac-menu-item" disabled={!it.run && !it.sub}
          onMouseEnter={(e) => { e.currentTarget.focus({ preventScroll: true }); sub?.(it.sub ? i : -1, e.currentTarget) }}
          onClick={(e) => { if (it.sub) return sub?.(i, e.currentTarget, true); close(); it.run?.() }}>
          {icons && <i>{it.checked ? '✓' : it.icon}</i>}<span>{it.label}</span>{it.sub && <Chevron size={12} />}</button>
        : <div key={i} className="mac-menu-sep" />)}
    </div>
  )
}

export function ContextMenu({ menu, close }: { menu: OpenMenu; close: () => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [sub, setSub] = useState<{ i: number; el: HTMLElement; focus?: boolean } | null>(null)
  const was = useRef(document.activeElement as HTMLElement | null)
  const shut = () => { if (wrap.current?.contains(document.activeElement)) was.current?.focus?.({ preventScroll: true }); close() }
  useDismiss(true, wrap, shut)
  useEffect(() => {
    wrap.current?.querySelector<HTMLElement>('[role=menu]')?.focus({ preventScroll: true })
    addEventListener('blur', close); addEventListener('resize', close) // blur: a click inside an embedded page
    return () => { removeEventListener('blur', close); removeEventListener('resize', close) }
  }, [])
  useEffect(() => { if (sub?.focus) wrap.current?.querySelectorAll<HTMLElement>('[role=menu]')[1]?.querySelector<HTMLElement>('button:not(:disabled)')?.focus({ preventScroll: true }) }, [sub])
  const place = useRef((w: number, h: number, area: HTMLElement) => {
    const { clientWidth: W, clientHeight: H } = area, left = menu.above ? menu.x - w / 2 : menu.x + w > W - 6 ? menu.x - w : menu.x
    return { left: Math.max(6, Math.min(left, W - w - 6)), top: Math.max(4, menu.above || menu.y + h > H - 6 ? menu.y - h : menu.y) }
  })
  const beside = (el: HTMLElement) => (w: number, h: number, area: HTMLElement) => {
    const a = area.getBoundingClientRect(), r = el.getBoundingClientRect(), p = el.parentElement!.getBoundingClientRect()
    const right = p.right - a.left - 3, left = right + w > a.width - 6 ? p.left - a.left - w + 3 : right
    return { left: Math.max(6, Math.min(left, a.width - w - 6)), top: Math.max(4, Math.min(r.top - a.top - 6, a.height - h - 6)) }
  }
  const spot = useRef<{ el: HTMLElement; f: ReturnType<typeof beside> } | null>(null)
  if (sub && spot.current?.el !== sub.el) spot.current = { el: sub.el, f: beside(sub.el) }
  return (
    <div className="ctx" ref={wrap} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation() }}>
      <Panel items={menu.items} label="Shortcut menu" place={place.current} close={shut} sub={(i, el, focus) => setSub(i < 0 || !el ? null : { i, el, focus })} />
      {sub && <Panel key={sub.i} items={menu.items[sub.i]!.sub!} label={menu.items[sub.i]!.label} place={spot.current!.f} close={shut} back={() => { sub.el.focus({ preventScroll: true }); setSub(null) }} />}
    </div>
  )
}
