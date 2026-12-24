import { useEffect, useMemo, useRef, useState } from 'react'
import { Search } from './icons'

export type Command = { group: string; label: string; hint: string; run: () => void }

export default function Spotlight({ commands, onClose }: { commands: Command[]; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  const hits = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return commands.filter((c) => words.every((w) => `${c.label} ${c.hint} ${c.group}`.toLowerCase().includes(w)))
  }, [q, commands])
  useEffect(() => {
    list.current?.querySelector('.active')?.scrollIntoView({ block: 'nearest' })
  }, [at, q])
  const pick = (c?: Command) => {
    if (!c) return
    onClose()
    c.run()
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation()
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (hits.length) setAt((at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length)
    } else if (e.key === 'Enter') { e.preventDefault(); pick(hits[at]) }
    else if (e.key === 'Tab') e.preventDefault()
    else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      onClose()
    }
  }
  return (
    <div className="spotlight" onClick={onClose} onKeyDown={onKeyDown} onWheel={(e) => e.stopPropagation()}>
      <div className="spot-panel" role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => e.stopPropagation()}>
        <div className="spot-inputrow">
          <Search size={18} />
          <input autoFocus value={q} placeholder="Search sections, projects, actions…" aria-label="Search"
            onChange={(e) => { setQ(e.target.value); setAt(0) }} />
          <kbd>esc</kbd>
        </div>
        <div className="spot-list" ref={list}>
          {hits.map((c, i) => (
            <div key={c.group + c.label}>
              {hits[i - 1]?.group !== c.group && <div className="spot-group">{c.group}</div>}
              <button className={`spot-item${i === at ? ' active' : ''}`} onMouseMove={() => setAt(i)} onClick={() => pick(c)}>
                {c.label}<span>{c.hint}</span>
              </button>
            </div>
          ))}
          {!hits.length && <div className="spot-empty">Nothing matches “{q}”.</div>}
        </div>
        <div className="spot-foot"><span><kbd>↑↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div>
      </div>
    </div>
  )
}
