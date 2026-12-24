/**
 * The macOS "genie": the window is cut into horizontal strips, and each strip is
 * mapped to a trapezoid (matrix3d), so the sides curve and pour into the Dock icon.
 * `back` plays it in reverse. Resolves when done; the caller owns the final state.
 */
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c) }

export function genie(win: HTMLElement, icon: Element | null | undefined, back: boolean, ms = 560): Promise<void> {
  const desk = win.closest<HTMLElement>('.desktop')
  if (!icon || !desk || matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve()
  const o = desk.getBoundingClientRect(), r = win.getBoundingClientRect(), d = icon.getBoundingClientRect()
  const x0 = r.left - o.left, x1 = r.right - o.left, y0 = r.top - o.top, y1 = r.bottom - o.top
  const tx0 = d.left - o.left + d.width * 0.2, tx1 = d.right - o.left - d.width * 0.2, ty = d.top - o.top + d.height * 0.5
  const w = r.width, h = r.height, n = innerWidth < 820 ? 12 : 18, step = h / n

  const layer = document.createElement('div')
  layer.className = 'genie'
  layer.inert = true
  const scrolls = [...win.querySelectorAll('.window-body, .term-body, .tabs, .ql-content, .gallery-track')].map((e) => [e.scrollLeft, e.scrollTop])
  const strips = Array.from({ length: n }, (_, i) => {
    const strip = document.createElement('div')
    const copy = win.cloneNode(true) as HTMLElement
    copy.querySelectorAll('iframe').forEach((f) => f.remove()) // or every strip would load the page again
    copy.style.cssText = `position:absolute;left:0;top:${-i * step}px;width:${w}px;height:${h}px;max-height:none;margin:0;translate:none;animation:none;visibility:visible`
    strip.style.cssText = `width:${w}px;height:${Math.min(step + 1, h - i * step)}px`
    strip.append(copy)
    layer.append(strip)
    return strip
  })
  layer.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; i.decoding = 'sync' })
  desk.append(layer)
  if (scrolls.some(([l, t]) => l || t)) for (const s of strips) {
    s.querySelectorAll('.window-body, .term-body, .tabs, .ql-content, .gallery-track').forEach((e, i) => { [e.scrollLeft, e.scrollTop] = scrolls[i] })
  }

  const draw = (t: number) => {
    const bend = ease(t / 0.5), slide = ease((t - 0.22) / 0.78)
    const y = (v: number) => Math.min(ty, y0 + v * (h + bend * (ty - y1)) + slide * (ty - y0))
    const side = (at: number, from: number, to: number) => lerp(from, to, bend * ease((at - y0) / (ty - y0)))
    strips.forEach((s, i) => {
      const sh = Math.min(step + 1, h - i * step)
      const a = y((i * step) / h), b = y((i * step + sh) / h)
      if (b - a < 0.2) { s.style.opacity = '0'; return }
      s.style.opacity = '1'
      const l0 = side(a, x0, tx0), w0 = side(a, x1, tx1) - l0, l1 = side(b, x0, tx0), w1 = side(b, x1, tx1) - l1
      const k = w0 / w1
      s.style.transform = `matrix3d(${w0 / w},0,0,0,${(l1 * k - l0) / sh},${(b * k - a) / sh},0,${(k - 1) / sh},0,0,1,0,${l0},${a},0,1)`
    })
  }
  draw(back ? 1 : 0)
  win.style.visibility = 'hidden'
  return new Promise((done) => {
    let start = 0
    const tick = (now: number) => {
      start ||= now // the first frame pays for rasterizing the strips
      const t = Math.min(1, (now - start) / ms)
      draw(back ? 1 - t : t)
      if (t < 1) return void requestAnimationFrame(tick)
      if (back) win.style.visibility = ''
      layer.remove()
      done()
    }
    requestAnimationFrame(tick)
  })
}
