import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { bookmarks } from './content'
import { Chevron, Close, Copy, Lock, Out, Plus, Reload, Search } from './icons'
import { byTouch, copy, useMenu, visitTab } from './Menu'

type Tab = { id: number; list: string[]; i: number }
const START = ''
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }
const known = (u: string) => bookmarks.find((b) => u === b.url) ?? bookmarks.find((b) => host(b.url) === host(u) && u.startsWith(b.url))
const searchUrl = (q: string) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`
/** What was typed: an address, or words to search for. */
const parse = (raw: string) => {
  const t = raw.trim()
  if (!t) return START
  if (!/\s/.test(t) && t.includes('.')) {
    try { return new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`).href } catch { /* not an address */ }
  }
  return searchUrl(t)
}
const label = (u: string) => (u === START ? 'Start Page' : known(u)?.name ?? host(u))

export default function Safari({ go, frame }: { go: { url: string; n: number }; frame: { bar: object; traffic: ReactNode } }) {
  const next = useRef(2)
  const menu = useMenu()
  const [tabs, setTabs] = useState<Tab[]>([{ id: 1, list: [go.url], i: 0 }])
  const [on, setOn] = useState(1)
  const [draft, setDraft] = useState<string | null>(null)
  const [reloads, setReloads] = useState(0)
  const tab = tabs.find((t) => t.id === on) ?? tabs[0]
  const url = tab.list[tab.i], site = known(url)

  const edit = (f: (t: Tab) => Tab) => setTabs((all) => all.map((t) => (t.id === tab.id ? f(t) : t)))
  const visit = (u: string) => { edit((t) => (t.list[t.i] === u ? t : { ...t, list: [...t.list.slice(0, t.i + 1), u], i: t.i + 1 })); setDraft(null) }
  const add = (u = START) => { const id = next.current++; setTabs((all) => [...all, { id, list: [u], i: 0 }]); setOn(id); setDraft(null) }
  const drop = (id: number) => {
    const i = tabs.findIndex((t) => t.id === id), rest = tabs.filter((t) => t.id !== id)
    if (!rest.length) return add(), setTabs((all) => all.filter((t) => t.id !== id))
    setTabs(rest)
    if (id === on) setOn(rest[Math.max(0, i - 1)].id)
  }
  const tabMenu = (e: MouseEvent, t: Tab) => menu.open(e, [
    { label: 'New Tab', icon: <Plus />, run: () => add() }, { label: 'Duplicate Tab', icon: <Copy />, run: () => add(t.list[t.i]) }, null,
    { label: 'Close Tab', icon: <Close />, run: () => drop(t.id) }, { label: 'Close Other Tabs', run: tabs.length > 1 ? () => { setTabs([t]); setOn(t.id) } : undefined },
  ])
  const markMenu = (e: MouseEvent, u: string) => !byTouch(e) && menu.open(e, [
    { label: 'Open', run: () => visit(u) }, { label: 'Open in New Tab', icon: <Plus />, run: () => add(u) }, { label: 'Open in Your Browser', icon: <Out />, run: () => visitTab(u) }, null, { label: 'Copy Link', icon: <Copy />, run: () => copy(u) },
  ])
  const pageMenu = (e: MouseEvent) => !byTouch(e) && !(e.target as Element).closest('a') && menu.open(e, [
    { label: 'Back', run: tab.i ? () => edit((t) => ({ ...t, i: t.i - 1 })) : undefined }, { label: 'Forward', run: tab.i < tab.list.length - 1 ? () => edit((t) => ({ ...t, i: t.i + 1 })) : undefined },
    { label: 'Reload Page', icon: <Reload />, run: () => setReloads((n) => n + 1) }, null, { label: 'New Tab', icon: <Plus />, run: () => add() },
    ...(url === START ? [] : [{ label: 'Open in Your Browser', icon: <Out />, run: () => visitTab(url) }, { label: 'Copy Link', icon: <Copy />, run: () => copy(url) }]),
  ])
  const first = useRef(go.n)
  useEffect(() => { if (go.n !== first.current) { first.current = go.n; if (go.url) (url === START ? visit : add)(go.url) } }, [go])

  return (
    <div className="safari window-main" onKeyDown={(e) => { if (e.key !== 'Escape' && !((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) e.stopPropagation() }}>
      <div className="toolbar" {...frame.bar}>
        {frame.traffic}
        <span className="glass-btn pair">
          <button aria-label="Back" disabled={tab.i === 0} onClick={() => { edit((t) => ({ ...t, i: t.i - 1 })); setDraft(null) }}><Chevron size={16} /></button>
          <button aria-label="Forward" disabled={tab.i === tab.list.length - 1} onClick={() => { edit((t) => ({ ...t, i: t.i + 1 })); setDraft(null) }}><Chevron size={16} /></button>
        </span>
        <form className="s-address" onSubmit={(e) => { e.preventDefault(); visit(parse(draft ?? url)); (document.activeElement as HTMLElement).blur() }}>
          {url === START ? <Search size={13} /> : <Lock size={12} />}
          <input value={draft ?? (url && (site ? url.replace(/^https:\/\//, '').replace(/\/$/, '') : url))} placeholder="Search or enter website name" aria-label="Address" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="go"
            onChange={(e) => setDraft(e.target.value)} onFocus={(e) => e.target.select()} onBlur={() => setDraft(null)}
            onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setDraft(null); e.currentTarget.blur() } }} />
          {site?.frame && <button type="button" aria-label="Reload" onClick={() => setReloads((n) => n + 1)}><Reload size={14} /></button>}
        </form>
        {url !== START && <a className="glass-btn" href={url} target="_blank" rel="noreferrer" aria-label="Open in a new browser tab"><Out size={16} /></a>}
        <button className="glass-btn" aria-label="New tab" onClick={() => add()}><Plus size={16} /></button>
      </div>
      {tabs.length > 1 && (
        <div className="s-tabs" role="tablist">
          {tabs.map((t) => (
            <span key={t.id} onContextMenu={(e) => tabMenu(e, t)} className={`s-tab${t.id === tab.id ? ' active' : ''}`}>
              <button role="tab" aria-selected={t.id === tab.id} onClick={() => { setOn(t.id); setDraft(null) }}>{label(t.list[t.i])}</button>
              <button aria-label={`Close ${label(t.list[t.i])}`} onClick={() => drop(t.id)}><Close size={11} /></button>
            </span>
          ))}
        </div>
      )}
      {url === START ? (
        <div className="s-start" data-scroll onContextMenu={pageMenu}>
          <h2>Favorites</h2>
          <div className="s-favs">
            {bookmarks.map((b) => <button key={b.url} onClick={() => visit(b.url)} onContextMenu={(e) => markMenu(e, b.url)}><i style={{ ['--h' as string]: b.hue }}>{b.name[0]}</i>{b.name}</button>)}
          </div>
          <h2>Previews</h2>
          <div className="s-previews">
            {bookmarks.filter((b) => b.cover).map((b) => <button key={b.url} onClick={() => visit(b.url)} onContextMenu={(e) => markMenu(e, b.url)}><img src={b.cover} alt="" loading="lazy" draggable={false} /><strong>{b.name}</strong><span>{host(b.url)}</span></button>)}
          </div>
        </div>
      ) : site?.frame ? (
        <div className="s-page" style={site.cover ? { backgroundImage: `url(${site.cover})` } : undefined}>
          <iframe key={`${tab.id} ${url} ${reloads}`} src={url} title={site.name} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" />
        </div>
      ) : (
        <div className="s-start s-out" data-scroll onContextMenu={pageMenu}>
          {site?.cover && <img src={site.cover} alt="" />}
          <h2>{url.startsWith('https://duckduckgo.com/?q=') ? `Search the web for “${new URL(url).searchParams.get('q')}”` : label(url)}</h2>
          <p>{site ? 'This site does not let other pages show it inside a window.' : 'This opens in your own browser.'}</p>
          <a className="primary-btn" href={url} target="_blank" rel="noreferrer">Open in a new tab</a>
        </div>
      )}
    </div>
  )
}
