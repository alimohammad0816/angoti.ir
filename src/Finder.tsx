import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { at, bytes, home, kindLabel, type FsNode } from './fs'
import { AppIcon, FolderIcon, LinkIcon, PdfIcon, TextIcon } from './AppIcons'
import { Briefcase, Chevron, Close, Code, Copy, Download, File, Grid, House, List, Out, Person, Picture, Rocket, Search } from './icons'
import { copy, infoItem, linkItems, save, useMenu, visitTab, type MenuItem } from './Menu'

const places: [string[], string, string, ReactNode][] = [
  [[], 'Home', 't-about', <House size={14} />], [['Applications'], 'Applications', 't-projects', <Rocket size={14} />], [['Documents'], 'Documents', 't-skills', <File size={14} />],
  [['Experience'], 'Experience', 't-experience', <Briefcase size={14} />], [['Projects'], 'Projects', 't-about', <Grid size={14} />], [['Pictures'], 'Pictures', 't-hire', <Picture size={14} />],
]
const Thumb = ({ n }: { n: FsNode }) => n.kind === 'image' ? <img src={n.src} alt="" loading="lazy" draggable={false} />
  : n.kind === 'folder' ? <FolderIcon /> : n.kind === 'pdf' ? <PdfIcon /> : n.kind === 'link' ? <LinkIcon /> : n.kind === 'app' ? <AppIcon app={n.app!} /> : <TextIcon />
const title = (path: string[]) => path.at(-1) ?? 'Home'
const walk = (n: FsNode, path: string[]): { n: FsNode; path: string[] }[] => (n.items ?? []).flatMap((x) => [{ n: x, path }, ...walk(x, [...path, x.name])])

export default function Finder({ go, frame, launch, openUrl, openCase, openCode }: {
  go: { path: string[]; n: number }; frame: { bar: object; traffic: ReactNode }
  launch: (app: NonNullable<FsNode['app']>) => void; openUrl: (url: string) => void; openCase: (slug: string) => void; openCode: (path: string[]) => void
}) {
  const [hist, setHist] = useState({ list: [go.path], i: 0 })
  const [sel, setSel] = useState(-1)
  const [grid, setGrid] = useState(true)
  const [q, setQ] = useState('')
  const [preview, setPreview] = useState<number | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const menu = useMenu()
  const path = hist.list[hist.i]
  const words = q.trim().toLowerCase()
  const items = words ? walk(home, []).filter((x) => x.n.name.toLowerCase().includes(words)) : (at(path)?.items ?? []).map((n) => ({ n, path }))
  const shown = preview === null ? null : items[preview]?.n

  const visit = (p: string[]) => { setHist((h) => (h.list[h.i].join('/') === p.join('/') ? h : { list: [...h.list.slice(0, h.i + 1), p], i: h.i + 1 })); setQ(''); setSel(-1); setPreview(null) }
  const step = (d: number) => { setHist((h) => ({ ...h, i: h.i + d })); setQ(''); setSel(-1); setPreview(null) }
  const first = useRef(go.n)
  useEffect(() => {
    if (go.n !== first.current) { first.current = go.n; visit(go.path) }
    box.current?.focus({ preventScroll: true })
  }, [go])
  useEffect(() => { box.current?.querySelector('.selected')?.scrollIntoView({ block: 'nearest' }) }, [sel])

  const open = (i: number) => {
    const x = items[i]
    if (!x) return
    if (x.n.kind === 'folder') visit([...x.path, x.n.name])
    else if (x.n.kind === 'app') launch(x.n.app!)
    else if (x.n.kind === 'link') openUrl(x.n.url!)
    else if (x.n.kind === 'pdf') window.open(x.n.src, '_blank', 'noopener')
    else setPreview(i)
  }
  const getInfo = (n: FsNode, where: string[]) => menu.info({ icon: <Thumb n={n} />, name: n.name === '~' ? 'Home' : n.name, rows: [
    ['Kind', kindLabel[n.kind]], ...(n.items ? [['Contains', `${n.items.length} item${n.items.length === 1 ? '' : 's'}`] as [string, string]] : bytes(n) ? [['Size', `${bytes(n)} bytes`] as [string, string]] : []),
    ['Where', ['Home', ...where].join(' › ')], ...(n.caption ? [['About', n.caption] as [string, string]] : []), ...(n.url ? [['Address', n.url] as [string, string]] : []),
  ] })
  const fileMenu = (e: MouseEvent, i: number) => {
    const { n, path: p } = items[i], file = [...p, n.name]
    setSel(i)
    const more: MenuItem[] = n.kind === 'text' ? [{ label: 'Open With', sub: [{ label: 'VS Code', icon: <Code />, run: () => openCode(file) }, { label: 'Quick Look', run: () => setPreview(i) }] }]
      : n.kind === 'image' ? [{ label: 'Open in New Tab', icon: <Out />, run: () => visitTab(n.src!) }, { label: 'Download', icon: <Download />, run: () => save(n.src!) }]
        : n.kind === 'pdf' ? [{ label: 'Download', icon: <Download />, run: () => save(n.src!) }] : n.kind === 'link' ? linkItems(n.url!).filter(Boolean) : []
    menu.open(e, [
      { label: 'Open', run: () => open(i) }, ...more, ...(n.slug ? [{ label: 'Open in Resume', icon: <Person />, run: () => openCase(n.slug!) }] : []), null,
      infoItem(() => getInfo(n, p)), ...(n.kind === 'text' || n.kind === 'image' ? [{ label: 'Quick Look', icon: <Search />, run: () => setPreview(i) }] : []), ...(words ? [{ label: 'Show in Enclosing Folder', run: () => visit(p) }] : []), null,
      { label: 'Copy Name', icon: <Copy />, run: () => copy(n.name) }, { label: 'Copy as Pathname', run: () => copy(`/Users/ali/${file.join('/')}`) },
    ])
  }
  const emptyMenu = (e: MouseEvent) => {
    setSel(-1)
    const here = at(path)
    menu.open(e, [
      ...(here && !words ? [infoItem(() => getInfo(here, path.slice(0, -1))), null] : []),
      { label: 'as Icons', checked: grid, run: () => setGrid(true) }, { label: 'as List', checked: !grid, run: () => setGrid(false) }, null,
      { label: 'Enclosing Folder', run: path.length && !words ? () => visit(path.slice(0, -1)) : undefined }, { label: 'Copy as Pathname', run: () => copy(['/Users/ali', ...path].join('/')) },
    ])
  }
  const tap = (i: number) => { setSel(i); if (matchMedia('(pointer: coarse)').matches) open(i) }
  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') return
    if (e.key === 'Escape') {
      if (preview === null && !q) return
      e.stopPropagation()
      return preview !== null ? setPreview(null) : setQ('')
    }
    e.stopPropagation()
    if ((e.target as HTMLElement).tagName === 'INPUT') return
    const cols = grid ? Math.max(1, Math.round((box.current?.clientWidth ?? 0) / (box.current?.querySelector('.f-item')?.clientWidth || 1e9))) : 1
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key]
    if (d) {
      e.preventDefault()
      const n = Math.min(items.length - 1, Math.max(0, sel < 0 ? 0 : sel + (preview !== null ? Math.sign(d) : d)))
      setSel(n)
      if (preview !== null && ['image', 'text'].includes(items[n].n.kind)) setPreview(n)
    } else if (e.key === ' ') {
      e.preventDefault()
      if (preview !== null) setPreview(null)
      else if (['image', 'text'].includes(items[sel]?.n.kind)) setPreview(sel)
    } else if (e.key === 'Enter' && !(e.target as HTMLElement).closest('.sidebar, .toolbar')) { e.preventDefault(); open(sel) }
  }
  return (
    <div className="finder" onKeyDown={onKeyDown}>
      <aside className="sidebar">
        <div className="sidebar-top" {...frame.bar}>{frame.traffic}</div>
        <span className="side-label">Favorites</span>
        <nav className="tabs" aria-label="Places">
          {places.map(([p, label, tint, icon]) => <button key={label} className={`tab${!words && p.join('/') === path.join('/') ? ' active' : ''}`} onClick={() => visit(p)} onContextMenu={(e) => menu.open(e, [{ label: 'Open', run: () => visit(p) }, null, infoItem(() => getInfo(at(p)!, p.slice(0, -1))), { label: 'Copy as Pathname', icon: <Copy />, run: () => copy(['/Users/ali', ...p].join('/')) }])}><i className={`tab-icon ${tint}`}>{icon}</i>{label}</button>)}
        </nav>
      </aside>
      <div className="window-main">
        <div className="toolbar" {...frame.bar}>
          <span className="glass-btn pair">
            <button aria-label="Back" disabled={hist.i === 0} onClick={() => step(-1)}><Chevron size={16} /></button>
            <button aria-label="Forward" disabled={hist.i === hist.list.length - 1} onClick={() => step(1)}><Chevron size={16} /></button>
          </span>
          <span className="toolbar-title">{words ? 'Search' : title(path)}</span>
          <span className="glass-btn pair views">
            <button aria-label="Icon view" aria-pressed={grid} onClick={() => setGrid(true)}><Grid size={15} /></button>
            <button aria-label="List view" aria-pressed={!grid} onClick={() => setGrid(false)}><List size={15} /></button>
          </span>
          <label className="f-search"><Search size={14} /><input value={q} placeholder="Search" aria-label="Search files" onChange={(e) => { setQ(e.target.value); setSel(-1); setPreview(null) }} /></label>
        </div>
        <div className={grid ? 'f-grid' : 'f-list'} ref={box} tabIndex={0} aria-label="Files" data-scroll onClick={(e) => e.target === e.currentTarget && setSel(-1)} onContextMenu={emptyMenu}>
          {items.map((x, i) => (
            <button key={[...x.path, x.n.name].join('/')} tabIndex={-1} className={`f-item${i === sel ? ' selected' : ''}`} aria-label={`${x.n.name}, ${kindLabel[x.n.kind]}`} onClick={() => tap(i)} onContextMenu={(e) => fileMenu(e, i)} onDoubleClick={() => open(i)}>
              <span className="f-thumb"><Thumb n={x.n} /></span><span className="f-name">{x.n.name}</span>
              {!grid && <><span className="f-kind">{kindLabel[x.n.kind]}</span><span className="f-size">{x.n.items ? `${x.n.items.length} items` : bytes(x.n) ? `${bytes(x.n)} bytes` : '—'}</span></>}
            </button>
          ))}
          {!items.length && <p className="f-empty">{words ? `No files match “${q}”.` : 'This folder is empty.'}</p>}
        </div>
        <div className="f-status">
          <span>{['Home', ...path].map((p, i) => <button key={i} onClick={() => visit(path.slice(0, i))}>{i > 0 && <Chevron size={10} />}{p}</button>)}</span>
          <span>{items.length} item{items.length === 1 ? '' : 's'}</span>
        </div>
      </div>
      {shown && (
        <div className="quicklook" onClick={() => setPreview(null)}>
          <div className="ql-panel f-preview" role="dialog" aria-label={shown.name} onClick={(e) => e.stopPropagation()}>
            <div className="ql-bar"><span className="ql-title">{shown.name}</span>
              <span className="f-actions">{shown.slug && <button className="ql-btn" onClick={() => openCase(shown.slug!)}>Open in Resume</button>}<button className="ql-close" aria-label="Close" onClick={() => setPreview(null)}><Close size={13} /></button></span></div>
            {shown.kind === 'image' ? <figure><img src={shown.src} alt={shown.caption} />{shown.caption && <figcaption>{shown.caption}</figcaption>}</figure> : <pre data-scroll>{shown.text}</pre>}
          </div>
        </div>
      )}
    </div>
  )
}
