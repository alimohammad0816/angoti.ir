import { useEffect, useRef, useState, type FormEvent } from 'react'
import { availability, education, featuredCount, jobs, projects, repos, services, site, skills, type CaseStudy, type Links, type Section } from './content'
import { Arrow, Check, Close, Github, LinkedIn, Out, XLogo } from './icons'

const Chips = ({ items }: { items: string[] }) => <div className="chips">{items.map((t) => <span className="chip" key={t}>{t}</span>)}</div>
const Stats = ({ items }: { items: CaseStudy['metrics'] }) => !items.length ? null : (
  <div className="stats">{items.map((m) => <span className="stat" key={m.label}><b>{m.value}</b><i>{m.label}</i></span>)}</div>
)

/** A project's screenshot, or a generated cover when it has none. */
function Cover({ item }: { item: CaseStudy }) {
  if (item.cover) return <img src={item.cover} alt="" loading="lazy" draggable={false} />
  const hue = [...item.slug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)
  return (
    <span className="cover-art" style={{ ['--h' as string]: hue }}>
      <b>{item.name}</b><i>{item.tech.slice(0, 3).join(' · ')}</i>
    </span>
  )
}

function About() {
  return (
    <section className="section hero">
      <img className="avatar" src={site.avatar} alt={site.name} draggable={false} />
      <h1>{site.name}</h1>
      <h2>{site.title}</h2>
      <p className="lede">{site.bio}</p>
      <dl className="focus">{site.focus.map((f) => <div key={f.area}><dt>{f.area}</dt><dd>{f.tools.map((t) => t.replace(/ /g, '\u00a0')).join(', ')}</dd></div>)}</dl>
      <Chips items={site.highlights} />
    </section>
  )
}

type Open = (slug: string) => void
function Experience({ open }: { open: Open }) {
  return (
    <section className="section">
      <h2 className="section-title">Experience</h2>
      <p className="section-lede">Click any role for the full story.</p>
      {jobs.map((j) => (
        <article className="entry" data-case={j.slug} key={j.slug} onClick={() => open(j.slug)}>
          <div className="entry-head"><strong>{j.role} · {j.name}</strong><span className="entry-period">{j.year}</span></div>
          <p className="entry-sub">{j.summary}</p>
          <ul>{j.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          <Chips items={j.tech} />
          <button className="entry-cta"><Arrow size={13} /> read the {j.name} case study</button>
        </article>
      ))}
      <h3 className="sub-title">Education</h3>
      {education.map((e) => (
        <div className="entry plain" key={e.degree}>
          <div className="entry-head"><strong>{e.degree}</strong><span className="entry-period">{e.year}</span></div>
          <p className="entry-sub">{e.place}</p>
        </div>
      ))}
    </section>
  )
}

function Projects({ open }: { open: Open }) {
  return (
    <section className="section projects">
      <h2 className="section-title">Projects</h2>
      <p className="section-lede">Products, open-source apps, client systems, exchanges and bots. Click a card for the details.</p>
      {projects.slice(0, featuredCount).map((p, i) => (
        <button className={`feat${i % 2 ? ' flip' : ''}`} data-case={p.slug} key={p.slug} onClick={() => open(p.slug)}>
          <span className="feat-media"><Cover item={p} /></span>
          <span className="feat-info">
            <span className="feat-top"><strong>{p.name}</strong><span className="proj-kind">{p.kind}</span></span>
            <span className="feat-tagline">{p.tagline}</span>
            <Stats items={p.metrics} />
            <Chips items={p.tech} />
            <span className="feat-cta">view case study <Arrow size={14} /></span>
          </span>
        </button>
      ))}
      <h3 className="sub-title">More projects</h3>
      <div className="proj-grid">
        {projects.slice(featuredCount).map((p) => (
          <button className="proj-card" data-case={p.slug} key={p.slug} onClick={() => open(p.slug)}>
            <span className="proj-thumb"><Cover item={p} /></span>
            <span className="proj-body">
              <span className="proj-top"><strong>{p.name}</strong><i>{p.year}</i></span>
              <span className="proj-tagline">{p.tagline}</span>
              <Chips items={p.tech.slice(0, 3)} />
            </span>
          </button>
        ))}
      </div>
      <h3 className="sub-title">Also on GitHub</h3>
      <div className="repo-list">
        {repos.map((r) => (
          <a className="repo" key={r.name} href={`${site.github}/${r.name}`} target="_blank" rel="noreferrer">
            <strong>{r.name}</strong><span>{r.text}</span><i>{r.tech}</i>
          </a>
        ))}
      </div>
      <a className="gh-all" href={site.github} target="_blank" rel="noreferrer"><Github size={15} /> everything on GitHub</a>
    </section>
  )
}

function Skills() {
  return (
    <section className="section">
      <h2 className="section-title">Skills</h2>
      {skills.map((s) => <div className="skill-row" key={s.group}><span className="skill-group">{s.group}</span><Chips items={s.items} /></div>)}
    </section>
  )
}

function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'mail' | 'error'>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]))
    const bad: Record<string, string> = {}
    if (!d.name) bad.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(d.email)) bad.email = 'Enter an email address I can reply to.'
    if (d.message.length < 10) bad.message = 'Write a sentence or two about the project.'
    setErrors(bad)
    if (Object.keys(bad).length) return (form.elements.namedItem(Object.keys(bad)[0]) as HTMLElement).focus()
    if (!site.formEndpoint) {
      location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Project inquiry from ${d.name}`)}&body=${encodeURIComponent(`${d.message}\n\n${d.name}\n${d.email}`)}`
      return setState('mail')
    }
    setState('sending')
    try {
      const r = await fetch(site.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) })
      setState(r.ok ? 'sent' : 'error')
    } catch {
      setState('error')
    }
  }
  if (state === 'sent' || state === 'mail')
    return (
      <div className="contact-form" role="status">
        <span className="contact-mark"><Check size={18} /></span>
        <strong className="contact-title">{state === 'sent' ? 'Message sent' : 'Your mail app should be open'}</strong>
        <p className="contact-text">{state === 'sent' ? 'Thanks. I will reply to the address you gave.' : <>Send the draft from there. If nothing opened, write to <a href={`mailto:${site.email}`}>{site.email}</a>.</>}</p>
      </div>
    )
  const field = (name: string, label: string, el: 'input' | 'textarea', placeholder: string) => {
    const El = el as 'input'
    return (
      <label className={`field${errors[name] ? ' has-error' : ''}`}>
        <span className="field-label">{label}</span>
        <El name={name} type={name === 'email' ? 'email' : undefined} placeholder={placeholder} autoComplete={name === 'message' ? 'off' : name} aria-invalid={!!errors[name]} />
        {errors[name] && <span className="field-error">{errors[name]}</span>}
      </label>
    )
  }
  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="field-row">{field('name', 'Name', 'input', 'Ada Lovelace')}{field('email', 'Email', 'input', 'ada@company.com')}</div>
      {field('message', 'Message', 'textarea', 'What are you building, and what do you need from me?')}
      {state === 'error' && <p className="field-error">The message was not sent. Try again, or email {site.email}.</p>}
      <div className="contact-actions"><button className="primary-btn" disabled={state === 'sending'}>{state === 'sending' ? 'sending…' : 'send message'}</button></div>
    </form>
  )
}

function CopyEmail() {
  const [done, setDone] = useState(false)
  return (
    <button className="copy-email" onClick={() => navigator.clipboard?.writeText(site.email).then(() => { setDone(true); setTimeout(() => setDone(false), 1600) }, () => {})}>
      {done ? <><Check size={14} /> copied</> : site.email}
    </button>
  )
}
function Hire() {
  return (
    <section className="section hire">
      {availability.open && (
        <div className="avail-banner">
          <span className="avail-headline"><i className="avail-dot" />{availability.headline}</span>
          <p className="avail-note">{availability.note}</p>
          <span className="avail-meta">{availability.meta.join('  ·  ')}</span>
        </div>
      )}
      <h3 className="sub-title">What I can do for you</h3>
      <div className="offer-grid">{services.map((s) => <div className="offer" key={s.title}><strong>{s.title}</strong><p>{s.text}</p></div>)}</div>
      <h3 className="sub-title" id="contact">Get in touch</h3>
      <ContactForm />
      <div className="contact-links">
        <CopyEmail />
        <a href={site.github} target="_blank" rel="noreferrer"><Github size={15} /> GitHub</a>
        {site.linkedin && <a href={site.linkedin} target="_blank" rel="noreferrer"><LinkedIn size={15} /> LinkedIn</a>}
        {site.x && <a href={site.x} target="_blank" rel="noreferrer"><XLogo size={15} /> X</a>}
      </div>
    </section>
  )
}

export function SectionView({ section, open }: { section: Section; open: Open }) {
  if (section === 'about') return <About />
  if (section === 'experience') return <Experience open={open} />
  if (section === 'projects') return <Projects open={open} />
  if (section === 'skills') return <Skills />
  return <Hire />
}

function CaseLinks({ links }: { links?: Links }) {
  if (!links?.live && !links?.github) return null
  return (
    <div className="ql-links">
      {links.live && <a className="ql-btn primary" href={links.live} target="_blank" rel="noreferrer">visit live <Out size={13} /></a>}
      {links.github && <a className="ql-btn" href={links.github} target="_blank" rel="noreferrer"><Github size={14} /> source</a>}
    </div>
  )
}
/** Pictures to page through: swipe, arrow buttons, dots or the arrow keys. */
function Gallery({ shots, live }: { shots: [string, string][]; live: boolean }) {
  const track = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const go = (i: number) => {
    const el = track.current
    if (el) el.scrollTo({ left: ((i + shots.length) % shots.length) * el.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  useEffect(() => {
    if (!live) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      e.preventDefault()
      go(at + (e.key === 'ArrowRight' ? 1 : -1))
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })
  return (
    <div className="gallery" role="group" aria-label="Screenshots">
      <div className="ql-shot gallery-view">
        <div className="gallery-track" ref={track} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {shots.map(([src, caption]) => <img key={src} src={src} alt={caption} draggable={false} />)}
        </div>
        <button className="gallery-nav prev" aria-label="Previous picture" onClick={() => go(at - 1)}>‹</button>
        <button className="gallery-nav next" aria-label="Next picture" onClick={() => go(at + 1)}>›</button>
      </div>
      <p className="gallery-cap" aria-live="polite"><span>{shots[at]?.[1]}</span><span>{at + 1} / {shots.length}</span></p>
      <div className="gallery-dots">{shots.map(([src, caption], i) => <button key={src} className={i === at ? 'on' : ''} aria-label={`Picture ${i + 1}: ${caption}`} aria-current={i === at} onClick={() => go(i)} />)}</div>
    </div>
  )
}
export function QuickLook({ item, live, onClose }: { item: CaseStudy; live: boolean; onClose: () => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (live) btn.current?.focus({ preventScroll: true }) }, [item.slug, live])
  return (
    <div className="quicklook" onClick={onClose}>
      <div className="ql-panel" role="dialog" aria-label={`${item.name} case study`} onClick={(e) => e.stopPropagation()}>
        <div className="ql-bar"><span className="ql-title">{item.name} — quick look</span><button ref={btn} className="ql-close" aria-label="Close" onClick={onClose}><Close size={13} /></button></div>
        <div className="ql-content">
          <div className="ql-media">{item.gallery ? <Gallery key={item.slug} shots={item.gallery} live={live} /> : <div className="ql-shot"><Cover item={item} /></div>}</div>
          <div className="ql-info">
            <div className="ql-meta"><span className="proj-kind">{item.kind}</span><span>{item.role} · {item.year}</span></div>
            <p className="ql-tagline">{item.tagline}</p>
            <Stats items={item.metrics} />
            <dl className="ql-story">
              {item.story.context && <div><dt>Context</dt><dd>{item.story.context}</dd></div>}
              <div><dt>{item.year.endsWith('— now') ? 'What I do' : 'What I built'}</dt><dd>{item.story.built}</dd></div>
              {item.story.result && <div><dt>Result</dt><dd>{item.story.result}</dd></div>}
            </dl>
            <Chips items={item.tech} />
            <CaseLinks links={item.links} />
          </div>
        </div>
      </div>
    </div>
  )
}
