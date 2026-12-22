import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import '@fontsource/libre-caslon-display/400.css'
import '@fontsource/libre-caslon-text/400.css'
import '@fontsource/libre-caslon-text/400-italic.css'
import '@fontsource/libre-caslon-text/700.css'
import '@fontsource-variable/hanken-grotesk'
import './app.css'
import { gsap, ScrollTrigger, startSmoothScroll, reduced } from './motion.js'
import {
  PHONE_MOBILE, PHONE_LAND, EMAIL, ADDRESS, CATALOGUE, INSTAGRAM, wa,
  PIECES, GRAM, SERVICES, HIDES, CHIPS, GCC, RANGE,
} from './data.js'

const YEARS = new Date().getFullYear() - 1941
const HORSE_N = 121
const WALK_N = 121
const ROMAN = ['I', 'II', 'III', 'IV']
const ROOMS = [
  ['grounds', 'The grounds'], ['hall', 'The hall'], ['library', 'The library'], ['workshop', 'The workshop'],
  ['services', 'The commissions'], ['leathers', 'The leather room'], ['salon', 'The salon'], ['study', 'The study'], ['contact', 'The drawing room'],
]
const desktop = () => window.matchMedia('(min-width: 900px)').matches
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

/* ---------- helpers ---------- */
function useScene(ref, build, deps = []) {
  useLayoutEffect(() => {
    if (reduced()) return
    const ctx = gsap.context(() => build(ref.current), ref)
    return () => ctx.revert()
  }, deps)
}

// Image sequences painted to a canvas; the nearest loaded frame stands in for one still on its way.
// Portrait phones get their own set, cut to the part of the film a phone shows: a third of the weight, just as sharp.
// Tablets and phones held sideways get a 1200 px set: the same picture on their screens, half the decoding.
const seqDir = () => {
  const w = window.innerWidth, h = window.innerHeight
  if (w < 700 && h > w) return 'seq-m'
  return Math.max(w, h) <= 1180 ? 'seq-t' : 'seq'
}
// Frames arrive in the order they are needed, six at a time: the opening stride first,
// then every eighth frame so the whole film scrubs at once, then the gaps fill in.
const INTRO = 18
function order(n) {
  const seen = new Set(), out = []
  const add = (i) => { if (i < n && !seen.has(i)) { seen.add(i); out.push(i) } }
  for (let i = 0; i < INTRO; i++) add(i)
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < n; i += step) add(i)
  return out
}
const seqCache = {}
function loadSeq(name, n) {
  const dir = seqDir()
  const key = `${dir}/${name}`
  if (seqCache[key]) return seqCache[key]
  const imgs = Array.from({ length: n }, () => { const im = new Image(); im.decoding = 'async'; return im })
  const queue = order(n)
  const next = () => {
    const i = queue.shift()
    if (i === undefined) return
    const im = imgs[i]
    im.onload = im.onerror = () => {
      im.done = true
      // Decode ahead, off the main thread, so a frame is ready the moment the scroll asks for it.
      im.decode?.().catch(() => {})
      next()
    }
    im.src = `/${dir}/${name}/${String(i + 1).padStart(4, '0')}.jpg`
  }
  for (let c = 0; c < 6; c++) next()
  // Ready to play: the opening stride and a frame every eighth of the way.
  imgs.ready = () => imgs.every((im, i) => (i >= INTRO && i % 8) || im.done)
  imgs.band = dir === 'seq-m' ? 1 : 0.74
  seqCache[key] = imgs
  return imgs
}
// Keeps a scene's frames on the right set when a phone turns or a window is resized.
function useSeq(name, n, draw, ready = true) {
  const imgs = useRef(null)
  useEffect(() => {
    if (!ready) return
    const pick = () => {
      const next = loadSeq(name, n)
      if (next !== imgs.current) {
        imgs.current = next
        next[0].addEventListener('load', draw, { once: true })
      }
      draw()
    }
    pick()
    window.addEventListener('resize', pick)
    return () => window.removeEventListener('resize', pick)
  }, [ready])
  return imgs
}
// Each studio photograph ships at full size and at half size; the browser picks what the screen needs.
const TALL = ['rl-desk', 'rl-nailhead', 'rl-tufting']
function srcset(path) {
  const n = path.match(/rl-[a-z]+/)?.[0]
  if (!n) return undefined
  const w = TALL.includes(n) ? 1400 : 2400
  return `${path.replace('.webp', '-m.webp')} ${w / 2}w, ${path} ${w}w`
}
function paint(canvas, imgs, i, band = false) {
  if (!canvas || !imgs) return
  let k = clamp(Math.round(i), 0, imgs.length - 1)
  while (k > 0 && !(imgs[k].complete && imgs[k].naturalWidth)) k -= 1
  const img = imgs[k]
  if (!img.complete || !img.naturalWidth) return
  const cw = canvas.clientWidth, ch = canvas.clientHeight
  if (!cw || !ch) return
  const iw = img.naturalWidth, ih = img.naturalHeight
  // Fit in CSS pixels: cover the stage, or on a tall phone keep the subject whole as a cinematic band.
  let s = Math.max(cw / iw, ch / ih)
  if (band && cw / ch < 0.9) s = Math.min(s, cw / (iw * imgs.band))
  // Never hold more pixels than the film has: past its own size the screen scales it up for free.
  const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.max(1 / s, 0.5))
  const w = Math.round(cw * dpr), h = Math.round(ch * dpr)
  // Scrolling ticks far more often than the film changes frame: skip identical repaints.
  if (canvas.__img === img && canvas.width === w && canvas.height === h) return
  canvas.__img = img
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
  const dw = iw * s * dpr, dh = ih * s * dpr
  const ctx = canvas.__ctx || (canvas.__ctx = canvas.getContext('2d', { alpha: false }))
  if (dh < h || dw < w) { ctx.fillStyle = '#0e172a'; ctx.fillRect(0, 0, w, h) }
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
}

function Chars({ text }) {
  return (
    <span className="chars" aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i}>
          <span className="word" aria-hidden="true">{w.split('').map((c, j) => <span className="ch" key={j}>{c}</span>)}</span>
          {' '}
        </span>
      ))}
    </span>
  )
}
function Arrow() {
  return (
    <svg width="18" height="10" viewBox="0 0 28 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 6h25M21 1l5 5-5 5" />
    </svg>
  )
}
function Wordmark() {
  return (
    <span className="im-word">
      <span className="im-word-name">Imapel</span>
      <span className="im-word-sub">Leather <i aria-hidden="true" /> Beirut <i aria-hidden="true" /> 1941</span>
    </span>
  )
}
const KEYHOLE = 'M38 73.3A28 28 0 1 1 62 73.3L70 150H30Z'

/* ---------- loader ---------- */
function Loader({ pct, gone }) {
  return (
    <div className={`im-loader${gone ? ' is-gone' : ''}`} aria-hidden="true">
      <svg className="im-loader-mark" viewBox="0 0 120 120">
        <path className="im-loader-ring" d="M60 6l54 54-54 54L6 60z" />
        <path className="im-loader-ring im-loader-ring-2" d="M60 20l40 40-40 40-40-40z" />
        <text x="60" y="73" textAnchor="middle">I</text>
      </svg>
      <p className="im-loader-name">Imapel</p>
      <p className="im-loader-pct">Opening the house <span>{Math.round(pct * 100)}</span></p>
    </div>
  )
}

/* ---------- cursor ---------- */
function Cursor() {
  const ring = useRef(null)
  const dot = useRef(null)
  const [label, setLabel] = useState('')
  useEffect(() => {
    if (reduced() || !window.matchMedia('(pointer: fine)').matches) return
    document.documentElement.classList.add('has-cursor')
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3.out' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3.out' })
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1 })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.1 })
    const move = (e) => {
      rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY)
      const t = e.target.closest?.('[data-cursor]')
      setLabel(t ? t.dataset.cursor : '')
      ring.current.classList.toggle('is-link', !t && !!e.target.closest?.('a,button,input,textarea,label'))
    }
    window.addEventListener('pointermove', move)
    return () => { window.removeEventListener('pointermove', move); document.documentElement.classList.remove('has-cursor') }
  }, [])
  return (
    <>
      <div className={`im-cursor${label ? ' has-label' : ''}`} ref={ring} aria-hidden="true"><span>{label}</span></div>
      <div className="im-cursor-dot" ref={dot} aria-hidden="true" />
    </>
  )
}

/* ---------- 1. The grounds: the horse runs as you scroll ---------- */
function Grounds({ open }) {
  const [still] = useState(reduced)
  const ref = useRef(null)
  const cv = useRef(null)
  const st = useRef({ p: 0, intro: 0 })
  const draw = () => paint(cv.current, imgs.current, (0.14 * st.current.intro + 0.86 * st.current.p) * (HORSE_N - 1), true)
  const imgs = useSeq('horse', HORSE_N, draw)

  useEffect(() => {
    if (!open || reduced()) return
    // Out of the gate: the horse breaks into a gallop while the name settles.
    gsap.to(st.current, { intro: 1, duration: 2.6, ease: 'power1.inOut', onUpdate: draw })
    gsap.fromTo('.im-grounds-name .ch', { y: 0, yPercent: 115 }, { y: 0, yPercent: 0, duration: 1.8, ease: 'expo.out', stagger: 0.07, delay: 0.15 })
    gsap.fromTo('.im-grounds-sub, .im-cue', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.4, ease: 'expo.out', delay: 0.9 })
  }, [open])

  useScene(ref, (el) => {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: el, start: 'top top', end: '+=340%', pin: true, scrub: 0.5, anticipatePin: 1,
        onUpdate: (s) => { st.current.p = s.progress; draw() },
      },
    })
    tl.to('.im-grounds-name', { yPercent: -46, opacity: 0, scale: 0.94, duration: 0.16, ease: 'power2.in' }, 0.05)
      .to('.im-grounds-sub, .im-cue', { opacity: 0, duration: 0.06 }, 0.04)
      .fromTo('.im-grounds-a .ch', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.008, duration: 0.12, ease: 'power3.out' }, 0.22)
      .fromTo('.im-grounds-b .ch', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.008, duration: 0.12, ease: 'power3.out' }, 0.3)
      .to('.im-grounds-a, .im-grounds-b', { yPercent: -40, opacity: 0, duration: 0.08, ease: 'power2.in' }, 0.56)
      .fromTo('.im-grounds-end > *', { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.03, duration: 0.12, ease: 'power3.out' }, 0.67)
      .to('.im-grounds-end > *', { y: -30, opacity: 0, duration: 0.08 }, 0.88)
      .fromTo('.im-grounds-dark', { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.9)
      .fromTo(cv.current, { scale: 1.08 }, { scale: 1, duration: 1 }, 0)
  })

  return (
    <section className="im-grounds im-dark" id="grounds" ref={ref} aria-labelledby="im-grounds-h">
      <canvas ref={cv} className="im-seq" aria-hidden="true" />
      {still && <picture>
        <source media="(max-width: 699.98px) and (orientation: portrait)" srcSet="/seq-m/horse/0060.jpg" />
        <img loading="lazy" className="im-seq-poster" src="/seq/horse/0060.jpg" alt="" aria-hidden="true" />
      </picture>}
      <div className="im-grounds-shade" />
      <h1 id="im-grounds-h" className="im-sr">Imapel Leather, crafting elegance since 1941</h1>
      <p className="im-grounds-name" aria-hidden="true"><Chars text="IMAPEL" /></p>
      <p className="im-grounds-sub" aria-hidden="true">Leather <i /> Beirut <i /> Since 1941</p>
      <p className="im-grounds-a" aria-hidden="true"><Chars text="Crafting elegance" /></p>
      <p className="im-grounds-b" aria-hidden="true"><Chars text="since 1941" /></p>
      <div className="im-grounds-end">
        <p className="im-grounds-tag">Tailored to your taste.</p>
        <div className="im-ctas">
          <a className="im-btn im-btn-cream" href="#contact" data-magnetic>Reserve a consultation</a>
          <a className="im-link im-link-cream" href={CATALOGUE} target="_blank" rel="noreferrer">Download the 2027 catalogue <Arrow /></a>
        </div>
      </div>
      <p className="im-cue" aria-hidden="true">Scroll to ride <span /></p>
      <div className="im-grounds-dark" />
    </section>
  )
}

/* ---------- 2. The hall: walk in through the front door ---------- */
function Hall({ open }) {
  const [still] = useState(reduced)
  const ref = useRef(null)
  const cv = useRef(null)
  const p = useRef(0)
  const draw = () => paint(cv.current, imgs.current, p.current * (WALK_N - 1))
  const imgs = useSeq('walk', WALK_N, draw, open)
  useScene(ref, (el) => {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: el, start: 'top top', end: '+=380%', pin: true, scrub: 0.6, anticipatePin: 1,
        onUpdate: (s) => { p.current = s.progress; draw() },
      },
    })
    tl.fromTo('.im-hall-black', { opacity: 1 }, { opacity: 0, duration: 0.07 }, 0)
      .fromTo('.im-hall-1 .ch', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.006, duration: 0.08, ease: 'power3.out' }, 0.04)
      .to('.im-hall-1', { opacity: 0, y: -40, duration: 0.06 }, 0.2)
      .fromTo('.im-hall-2', { opacity: 0 }, { opacity: 1, duration: 0.01 }, 0.25)
      .fromTo('.im-hall-2 .ln > span', { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, stagger: 0.03, duration: 0.08, ease: 'power3.out' }, 0.26)
      .fromTo('.im-hall-2 .w', { opacity: 0.12 }, { opacity: 1, stagger: 0.004, duration: 0.02 }, 0.32)
      .to('.im-hall-2', { opacity: 0, y: -40, duration: 0.06 }, 0.58)
      .fromTo('.im-hall-3 li', { y: 60, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.03, duration: 0.08, ease: 'power3.out' }, 0.64)
      .to('.im-hall-3', { opacity: 0, duration: 0.06 }, 0.9)
    el.querySelectorAll('[data-count]').forEach((n) => {
      const o = { v: 0 }
      tl.to(o, { v: +n.dataset.count, duration: 0.16, ease: 'power2.out', onUpdate: () => { n.textContent = Math.round(o.v) } }, 0.66)
    })
  })
  const para = 'Since 1941, Imapel has been where luxury meets personalisation. With roots in Beirut and Muscat, the house makes bespoke leather furniture by hand, in the finest Italian leather, for homes, hotels and cigar lounges, shipped worldwide.'
  return (
    <section className="im-hall im-dark" id="hall" data-land="0.54" ref={ref} aria-labelledby="im-hall-h">
      <canvas ref={cv} className="im-seq" aria-hidden="true" />
      {still && <picture>
        <source media="(max-width: 699.98px) and (orientation: portrait)" srcSet="/seq-m/walk/0121.jpg" />
        <img loading="lazy" className="im-seq-poster" src="/seq/walk/0121.jpg" alt="" aria-hidden="true" />
      </picture>}
      <div className="im-hall-shade" />
      <p className="im-hall-1" aria-hidden="true"><Chars text="Do come in." /></p>
      <div className="im-hall-2">
        <h2 id="im-hall-h" className="im-display">
          <span className="ln"><span>Born in Beirut.</span></span>{' '}
          <span className="ln"><span><em>No middlemen involved.</em></span></span>
        </h2>
        <p>{para.split(' ').map((w, i) => <span className="w" key={i}>{w} </span>)}</p>
      </div>
      <ul className="im-hall-3">
        <li><strong><span data-count={YEARS}>{YEARS}</span> years</strong><span>Making leather furniture since 1941</span></li>
        <li><strong><span data-count="400">400</span> and more</strong><span>Leather colours and textures</span></li>
        <li><strong>For life</strong><span>Guarantee on frames and springs</span></li>
      </ul>
      <div className="im-hall-black" />
    </section>
  )
}

/* ---------- 3. The library: the pieces turn on a curved gallery ---------- */
function Library() {
  const ref = useRef(null)
  const [on, setOn] = useState(0)
  useScene(ref, (el) => {
    const cards = gsap.utils.toArray('.im-flow-card', el)
    const step = () => Math.min(window.innerWidth * (desktop() ? 0.27 : 0.62), 440)
    const place = (pos) => {
      cards.forEach((c, k) => {
        const o = k - pos
        const a = Math.abs(o)
        gsap.set(c, {
          x: o * step(), z: -a * 320, rotateY: clamp(-o * 34, -62, 62),
          opacity: clamp(1.9 - a, 0, 1), zIndex: 10 - Math.round(a),
        })
      })
      setOn((v) => { const k = clamp(Math.round(pos), 0, PIECES.length - 1); return v === k ? v : k })
    }
    place(0)
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: el, start: 'top top', end: '+=300%', pin: true, scrub: 0.8, anticipatePin: 1,
        onUpdate: (s) => place(clamp((s.progress - 0.14) / 0.76, 0, 1) * (PIECES.length - 1)),
      },
    })
    // Animating a blur is costly on phones, so there the room is simply veiled.
    if (desktop()) tl.fromTo('.im-library-bg', { filter: 'blur(0px) brightness(0.9)', scale: 1 }, { filter: 'blur(14px) brightness(0.3)', scale: 1.08, duration: 0.14 }, 0)
    tl.fromTo('.im-library-head > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.02, duration: 0.08 }, 0.05)
      .fromTo('.im-flow', { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.06)
      .fromTo('.im-flow-caption', { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.12)
      .fromTo('.im-library-end', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.06 }, 0.9)
  })
  const p = PIECES[on]
  return (
    <section className="im-library im-dark" id="library" data-land="0.2" ref={ref} aria-labelledby="im-library-h">
      <img loading="lazy" decoding="async" className="im-library-bg" src="/media/rl-library.webp" srcSet={srcset('/media/rl-library.webp')} sizes="100vw" alt="" aria-hidden="true" />
      <div className="im-library-head">
        <h2 id="im-library-h" className="im-h2">From the current collection</h2>
        <p className="im-lede">{RANGE} Four pieces from the studio floor.</p>
      </div>
      <ul className="im-flow">
        {PIECES.map((x, k) => (
          <li className="im-flow-card" key={x.name}>
            <a href={wa(`Good day, I would like to know more about the ${x.name}.`)} target="_blank" rel="noreferrer" data-cursor="Enquire" aria-label={`Enquire about the ${x.name}`}>
              {x.tag && <span className="im-tag">{x.tag}</span>}
              <img loading="lazy" decoding="async" src={x.img} alt={x.name} />
              <span className="im-flow-no" aria-hidden="true">{ROMAN[k]}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="im-flow-caption" aria-live="polite">
        <p className="im-flow-name" key={p.name}><Chars text={p.name} /></p>
        <p className="im-flow-count">{ROMAN[on]} <em>of IV</em>{p.tag && <span> <i /> {p.tag}</span>}</p>
      </div>
      <a className="im-library-end im-link im-link-cream" href={CATALOGUE} target="_blank" rel="noreferrer">The full 2027 catalogue <Arrow /></a>
    </section>
  )
}

/* ---------- 4. The workshop: one button, a running stitch, a row of nails ---------- */
function Workshop() {
  const ref = useRef(null)
  const vid = useRef(null)
  useEffect(() => {
    const v = vid.current
    if (!v) return
    v.muted = true
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!v.src) { v.poster = window.innerWidth < 900 ? '/media/rl-tufting-m.webp' : '/media/rl-tufting.webp'; v.src = '/media/rl-tufting.mp4' }
        v.play().catch(() => {})
      } else if (v.src) v.pause()
    }, { rootMargin: '60% 0px' })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  useScene(ref, (el) => {
    const d = desktop()
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: d
        ? { trigger: el, start: 'top top', end: '+=170%', pin: true, scrub: 0.8, anticipatePin: 1 }
        : { trigger: el, start: 'top 80%', end: 'bottom 70%', scrub: 0.8 },
    })
    const seam = el.querySelector('.im-seam-mask')
    const len = seam.getTotalLength()
    gsap.set(seam, { strokeDasharray: len, strokeDashoffset: len })
    tl.fromTo(el, { '--r': '54px' }, { '--r': '1600px', duration: 0.5, ease: 'power2.inOut' }, 0.05)
      .to('.im-workshop-ring', { scale: 8, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.05)
      .fromTo('.im-workshop-media video', { scale: 1.45 }, { scale: 1, duration: 0.6 }, 0.05)
      .to(seam, { strokeDashoffset: 0, duration: 0.9 }, 0)
      .fromTo('.im-workshop-text .ch', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.004, duration: 0.1, ease: 'power3.out' }, 0.18)
      .fromTo('.im-workshop-text p', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.1 }, 0.42)
      .fromTo('.im-nails i', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.016, duration: 0.05, ease: 'back.out(3)' }, 0.48)
  })
  return (
    <section className="im-workshop" id="workshop" data-land="0.6" ref={ref} aria-labelledby="im-workshop-h">
      <svg className="im-seam" viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <mask id="im-seam-m" maskUnits="userSpaceOnUse"><path className="im-seam-mask" d="M-20 300 C 240 140, 420 380, 720 230 S 1200 90, 1460 200" /></mask>
        </defs>
        <path className="im-seam-line" mask="url(#im-seam-m)" d="M-20 300 C 240 140, 420 380, 720 230 S 1200 90, 1460 200" />
      </svg>
      <figure className="im-workshop-media">
        <video ref={vid} muted loop playsInline preload="none" aria-hidden="true" />
        <span className="im-workshop-ring" aria-hidden="true" />
      </figure>
      <div className="im-workshop-text">
        <h2 id="im-workshop-h" className="im-display"><Chars text="From classic Chesterfields to the piece no one has drawn yet." /></h2>
        <p>Every piece is meticulously handcrafted by skilled artisans, button by button and nail by nail, in the finest Italian leather.</p>
        <div className="im-nails" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} />)}</div>
      </div>
    </section>
  )
}

/* ---------- 5. Commissions: folios stack one over the next ---------- */
function Services() {
  const ref = useRef(null)
  useScene(ref, (el) => {
    const cards = gsap.utils.toArray('.im-folio', el)
    cards.forEach((c, k) => {
      gsap.fromTo(c.querySelector('img'), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 20%', scrub: true } })
      if (k === cards.length - 1) return
      const st = { trigger: cards[k + 1], start: 'top bottom', end: 'top 18%', scrub: true }
      gsap.to(c.querySelector('.im-folio-in'), { scale: 0.9, ease: 'none', scrollTrigger: st })
      gsap.fromTo(c.querySelector('.im-folio-dim'), { opacity: 0 }, { opacity: 0.5, ease: 'none', scrollTrigger: { ...st } })
    })
    gsap.fromTo('.im-services-head .ch', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.02, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 70%' } })
  })
  return (
    <section className="im-services" id="services" ref={ref} aria-labelledby="im-services-h">
      <div className="im-services-head">
        <h2 id="im-services-h" className="im-display"><Chars text="More than a furniture house" /></h2>
        <p className="im-lede">A leather design studio, with four ways in.</p>
      </div>
      <ol className="im-folios">
        {SERVICES.map((s, k) => (
          <li className="im-folio" key={s.name} style={{ '--k': k }}>
            <div className="im-folio-in">
              <img loading="lazy" decoding="async" src={s.img} srcSet={srcset(s.img)} sizes="(max-width: 760px) 100vw, 60vw" alt="" />
              <div className="im-folio-text">
                <span className="im-folio-no" aria-hidden="true">{ROMAN[k]}</span>
                <h3>{s.name}</h3>
                <p>{s.line}</p>
                <a className="im-link im-link-cream" href={wa(`Good day, I would like to ask about ${s.name.toLowerCase()}.`)} target="_blank" rel="noreferrer">Ask about it <Arrow /></a>
              </div>
              <span className="im-folio-dim" aria-hidden="true" />
            </div>
          </li>
        ))}
      </ol>
      <p className="im-guarantee">Every frame and every spring carries a lifetime guarantee.</p>
    </section>
  )
}

/* ---------- 6. The leather room: a swatch book fans open ---------- */
function Leathers() {
  const ref = useRef(null)
  const [on, setOn] = useState(2)
  useScene(ref, (el) => {
    const d = desktop()
    const fan = d ? [-30, -10, 10, 30] : [-16, -5, 5, 16]
    const narrow = window.innerWidth < 500
    const spread = d ? [-150, -50, 50, 150] : narrow ? [-96, -32, 32, 96] : [-140, -46, 46, 140]
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: d
        ? { trigger: el, start: 'top top', end: '+=140%', pin: true, scrub: 0.8, anticipatePin: 1 }
        : { trigger: el, start: 'top 70%', end: 'center 45%', scrub: 0.8 },
    })
    tl.fromTo('.im-swatch', { rotate: 0, x: 0, y: 80 }, { rotate: (i) => fan[i], x: (i) => spread[i], y: 0, duration: 0.6, stagger: 0.04, ease: 'power2.out' }, 0.05)
      .fromTo('.im-leathers-text > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.04, duration: 0.2 }, 0.1)
      .fromTo('.im-chips i', { scale: 0 }, { scale: 1, stagger: 0.012, duration: 0.1, ease: 'back.out(2)' }, 0.45)
  })
  // Light rakes across the hide under the pointer.
  const light = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--lx', `${((e.clientX - r.left) / r.width) * 100}%`)
    e.currentTarget.style.setProperty('--ly', `${((e.clientY - r.top) / r.height) * 100}%`)
  }
  const h = HIDES[on]
  return (
    <section className="im-leathers" id="leathers" data-land="0.7" ref={ref} aria-labelledby="im-leathers-h">
      <div className="im-leathers-text">
        <h2 id="im-leathers-h" className="im-display">Over four hundred colours and textures</h2>
        <p className="im-lede">Italian hides in every colour and texture, from waxed pull-ups to brushed nubuck. Four of them, to begin.</p>
        <p className="im-hide-now" aria-live="polite"><strong>{h.name}</strong> <em>{h.kind}</em></p>
        <div className="im-hide-pick" role="group" aria-label="Choose a leather">
          {HIDES.map((x, k) => (
            <button key={x.name} type="button" aria-pressed={k === on} className={k === on ? 'is-on' : ''} onClick={() => setOn(k)}>
              <i style={{ background: x.chip }} aria-hidden="true" />{x.name}
            </button>
          ))}
        </div>
        <div className="im-chips" aria-hidden="true">
          {CHIPS.map((c) => <i key={c} style={{ background: c }} />)}
          <span>and some four hundred more</span>
        </div>
        <a className="im-link" href={wa(`Good day, I would like to talk to a leather expert about ${h.name.toLowerCase()} leather.`)} target="_blank" rel="noreferrer">Talk to a leather expert <Arrow /></a>
      </div>
      <div className="im-book" role="radiogroup" aria-label="Leather">
        {HIDES.map((x, k) => (
          <button
            key={x.name} type="button" role="radio" aria-checked={k === on}
            className={`im-swatch${k === on ? ' is-on' : ''}`}
            onClick={() => setOn(k)} onPointerEnter={() => setOn(k)} onPointerMove={light} onFocus={() => setOn(k)}
            data-cursor={x.name}
          >
            <span className="im-swatch-face">
              <span className="im-swatch-hide" style={{ backgroundImage: `url(${x.img})` }} />
              <span className="im-swatch-light" />
              <span className="im-swatch-eye" />
              <span className="im-swatch-label">{x.name}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

/* ---------- 7. The salon: seen first through a keyhole ---------- */
function Salon() {
  const ref = useRef(null)
  useScene(ref, (el) => {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: el, start: 'top top', end: '+=220%', pin: true, scrub: 0.8, anticipatePin: 1 },
    })
    tl.fromTo(el, { '--k': 26 }, { '--k': 1400, duration: 0.6, ease: 'power3.in' }, 0.08)
      .fromTo('.im-salon-img', { scale: 1.5 }, { scale: 1, duration: 0.75, ease: 'power2.out' }, 0.08)
      .to('.im-plate', { opacity: 0, duration: 0.16 }, 0.22)
      .to('.im-salon-hint', { opacity: 0, duration: 0.06 }, 0.06)
      .fromTo('.im-salon-copy .ch', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.005, duration: 0.1, ease: 'power3.out' }, 0.6)
      .fromTo('.im-salon-copy > :not(h2)', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.03, duration: 0.08 }, 0.72)
      .to({}, { duration: 0.18 }, 0.86)
  })
  return (
    <section className="im-salon im-dark" id="salon" data-land="0.95" ref={ref} aria-labelledby="im-salon-h">
      <div className="im-salon-door" aria-hidden="true"><span /><span /><span /><span /></div>
      <div className="im-salon-view">
        <img loading="lazy" decoding="async" className="im-salon-img" src="/media/rl-hotel.webp" srcSet={srcset('/media/rl-hotel.webp')} sizes="100vw" alt="A grand hotel lounge furnished with tobacco leather club chairs and a deep-buttoned leather sofa" />
        <div className="im-salon-shade" />
      </div>
      <svg className="im-plate" viewBox="0 0 100 160" aria-hidden="true">
        <defs>
          <linearGradient id="im-brass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f0d79c" /><stop offset="0.45" stopColor="#a8854a" /><stop offset="1" stopColor="#5c4420" />
          </linearGradient>
        </defs>
        <path fillRule="evenodd" fill="url(#im-brass)" d={`M50 2a42 42 0 0 1 42 42v72a42 42 0 0 1-42 42a42 42 0 0 1-42-42v-72a42 42 0 0 1 42-42Z${KEYHOLE}`} />
        <circle cx="50" cy="12" r="2.4" fill="#5c4420" /><circle cx="50" cy="152" r="2.4" fill="#5c4420" />
      </svg>
      <p className="im-salon-hint" aria-hidden="true">Look closer</p>
      <div className="im-salon-copy">
        <h2 id="im-salon-h" className="im-display"><Chars text="For homes, hotels and yachts." /></h2>
        <p>Upholstered walls and doors, banquettes and club chairs, for homes, hotels, yachts and cigar lounges.</p>
        <a className="im-link im-link-cream" href={wa('Good day, I would like to discuss a hospitality or yacht project.')} target="_blank" rel="noreferrer">Discuss a project <Arrow /></a>
      </div>
    </section>
  )
}

/* ---------- 8. The study: a brass route from Beirut ---------- */
function Study() {
  const ref = useRef(null)
  useScene(ref, (el) => {
    const path = el.querySelector('.im-route path')
    const len = path.getTotalLength()
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.im-route-wrap', start: 'top 85%', end: 'bottom 60%', scrub: 0.8 } })
    tl.to(path, { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0)
      .fromTo('.im-gulf-list li', { opacity: 0.15, x: -16 }, { opacity: 1, x: 0, stagger: 0.12, duration: 0.3 }, 0.05)
    gsap.fromTo('.im-study-img img', { yPercent: -12, scale: 1.2 }, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.im-study-img', start: 'top bottom', end: 'bottom top', scrub: true } })
    gsap.fromTo('.im-study-text .ch', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.02, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 70%' } })
  })
  return (
    <section className="im-study" id="study" ref={ref} aria-labelledby="im-study-h">
      <div className="im-study-text">
        <h2 id="im-study-h" className="im-display"><Chars text="From Beirut to the Gulf" /></h2>
        <p className="im-lede">Crafted in our Beirut studio, shipped across the GCC and worldwide.</p>
        <div className="im-route-wrap">
          <svg className="im-route" viewBox="0 0 40 400" preserveAspectRatio="none" aria-hidden="true"><path d="M20 0 C 36 80, 4 140, 20 200 S 36 320, 20 400" /></svg>
          <ul className="im-gulf-list">
            <li className="im-origin">Beirut</li>
            {GCC.map((c) => <li key={c}>{c}</li>)}
            <li className="im-world">and the rest of the world</li>
          </ul>
        </div>
      </div>
      <figure className="im-study-img">
        <img loading="lazy" decoding="async" src="/media/rl-desk.webp" srcSet={srcset('/media/rl-desk.webp')} sizes="(max-width: 760px) 100vw, 45vw" alt="A mahogany desk with a navy leather blotter, a brass lamp and an open leather swatch book" />
      </figure>
    </section>
  )
}

function Gram() {
  const ref = useRef(null)
  useScene(ref, () => {
    gsap.fromTo('.im-gram li', { y: 160, rotate: (i) => [-5, 3, -3, 5, -4, 4][i] }, {
      y: 0, rotate: 0, stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: '.im-gram ul', start: 'top bottom', end: 'top 40%', scrub: 1 },
    })
  })
  return (
    <section className="im-gram" ref={ref} aria-labelledby="im-gram-h">
      <div className="im-sec-head">
        <h2 id="im-gram-h" className="im-h2">From the studio</h2>
        <a className="im-link" href={INSTAGRAM} target="_blank" rel="noreferrer">@imapelleather <Arrow /></a>
      </div>
      <ul>
        {GRAM.map((g) => (
          <li key={g.href}>
            <a href={g.href} target="_blank" rel="noreferrer" data-cursor="View">
              <img loading="lazy" src={g.img} alt={g.alt} width="480" height="640" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Consult() {
  const ref = useRef(null)
  const [f, setF] = useState({ first: '', last: '', email: '', phone: '', msg: '' })
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  useScene(ref, () => {
    gsap.from('.im-consult-intro > *, .im-form > *', { y: 40, opacity: 0, stagger: 0.06, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.im-consult', start: 'top 70%' } })
  })
  const form = useRef(null)
  const body = () => `${f.msg}\n\n${f.first} ${f.last}\n${f.email}${f.phone ? `\n${f.phone}` : ''}`
  const submit = (e) => {
    e.preventDefault()
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Consultation request')}&body=${encodeURIComponent(body())}`
    setSent('email')
  }
  // Most of Imapel's clients write on WhatsApp; the same request goes there in one tap.
  // A real link, so phone popup blockers let it through; it only goes once the form is complete.
  const viaWhatsApp = (e) => {
    if (!form.current.reportValidity()) { e.preventDefault(); return }
    setSent('whatsapp')
  }
  return (
    <section className="im-consult im-dark" id="contact" ref={ref} aria-labelledby="im-consult-h">
      <div className="im-consult-intro">
        <h2 id="im-consult-h" className="im-h2">Reserve your complimentary consultation</h2>
        <p className="im-lede">Tell us about the room and the piece. One of our leather experts will reply within twenty-four hours.</p>
        <address>{ADDRESS.map((l) => <span key={l}>{l}</span>)}</address>
        <p className="im-consult-lines">
          <a href={`tel:${PHONE_MOBILE.replace(/\s/g, '')}`}>{PHONE_MOBILE}</a>
          <a href={`tel:${PHONE_LAND.replace(/\s/g, '')}`}>{PHONE_LAND}</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
      </div>
      <form className="im-form" onSubmit={submit} ref={form}>
        <div className="im-row">
          <label>First name<input required value={f.first} onChange={set('first')} autoComplete="given-name" /></label>
          <label>Last name<input required value={f.last} onChange={set('last')} autoComplete="family-name" /></label>
        </div>
        <div className="im-row">
          <label>Email<input required type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>
          <label>Phone <span className="im-opt">optional</span><input type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" /></label>
        </div>
        <label>Your room and your piece<textarea required rows="4" value={f.msg} onChange={set('msg')} placeholder="A Chesterfield for a panelled study, about 240 cm, in oxblood." /></label>
        <div className="im-send">
          <button type="submit" className="im-btn im-btn-cream" data-magnetic>Request by email</button>
          <a className="im-btn im-btn-line" href={wa(`Good day, I would like to reserve a consultation.\n\n${body()}`)} target="_blank" rel="noreferrer" onClick={viaWhatsApp} data-magnetic>Send on WhatsApp</a>
        </div>
        {sent === 'email' && <p className="im-sent" role="status">Your email app should now open with the request filled in. If it does not, write to {EMAIL}.</p>}
        {sent === 'whatsapp' && <p className="im-sent" role="status">WhatsApp should now open with the request filled in, ready to send to Imapel.</p>}
      </form>
    </section>
  )
}

function Footer() {
  const ref = useRef(null)
  useScene(ref, () => {
    gsap.fromTo('.im-foot-giant span', { yPercent: 105 }, {
      yPercent: 0, stagger: 0.06, ease: 'power3.out',
      scrollTrigger: { trigger: '.im-foot', start: 'top 85%', end: 'top 25%', scrub: 1 },
    })
  })
  return (
    <footer className="im-foot" ref={ref}>
      <p className="im-foot-giant" aria-label="Imapel">{'IMAPEL'.split('').map((c, i) => <span key={i} aria-hidden="true">{c}</span>)}</p>
      <p className="im-foot-sub">Leather <i aria-hidden="true" /> Beirut <i aria-hidden="true" /> Since 1941</p>
      <div className="im-foot-cols">
        <address>{ADDRESS.map((l) => <span key={l}>{l}</span>)}</address>
        <p>
          <a href={`tel:${PHONE_MOBILE.replace(/\s/g, '')}`}>{PHONE_MOBILE}</a>
          <a href={`tel:${PHONE_LAND.replace(/\s/g, '')}`}>{PHONE_LAND}</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
        <p>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram</a>
          <a href={CATALOGUE} target="_blank" rel="noreferrer">2027 catalogue</a>
          <a href="#contact">Consultation</a>
        </p>
      </div>
      <p className="im-foot-note">&copy; {new Date().getFullYear()} Imapel Leather, Beirut. Studio photography and films generated for direction; product and Instagram photographs courtesy of Imapel.</p>
    </footer>
  )
}

export default function App() {
  const [menu, setMenu] = useState(false)
  const [scene] = useState(() => !reduced())
  const [pct, setPct] = useState(0)
  const [open, setOpen] = useState(() => reduced())
  const [room, setRoom] = useState('grounds')
  const [dark, setDark] = useState(true)
  const head = useRef(null)
  const bar = useRef(null)

  // Hold the curtain until the first stretch of the gallop is in.
  useEffect(() => {
    if (open) return
    const t0 = performance.now()
    const horse = loadSeq('horse', HORSE_N)
    const id = setInterval(() => {
      const t = performance.now() - t0
      const need = horse.filter((im, i) => i < 18 || i % 8 === 0)
      const shown = need.filter((im) => im.done).length / need.length
      setPct(shown)
      if ((horse.ready() && t > 1600) || t > 7000) {
        clearInterval(id); setPct(1)
        setTimeout(() => setOpen(true), 350)
      }
    }, 100)
    return () => clearInterval(id)
  }, [])

  useEffect(() => startSmoothScroll(), [])
  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', !open)
    if (open) window.__lenis?.start(); else window.__lenis?.stop()
  }, [open])

  useEffect(() => {
    if (reduced()) return
    // Where each room starts and ends, measured once per layout, so scrolling only compares numbers.
    let ranges = [], footTop = Infinity, cur = { room: '', dark: null }
    const measure = () => {
      ranges = ROOMS.map(([id]) => {
        const el = document.getElementById(id)
        const box = el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el
        const r = box.getBoundingClientRect()
        return [id, r.top + window.scrollY, r.bottom + window.scrollY, el.classList.contains('im-dark')]
      })
      footTop = document.querySelector('.im-foot').getBoundingClientRect().top + window.scrollY
    }
    const locate = (y) => {
      const mid = y + window.innerHeight / 2
      let room = cur.room, dark = cur.dark
      const hit = ranges.find((r) => r[1] <= mid && r[2] > mid)
      if (hit) { room = hit[0]; dark = hit[3] }
      if (mid >= footTop) { room = 'contact'; dark = true }
      if (room !== cur.room) { cur.room = room; setRoom(room) }
      if (dark !== cur.dark) { cur.dark = dark; setDark(dark) }
    }
    const onRefresh = () => { measure(); locate(window.scrollY) }
    ScrollTrigger.addEventListener('refresh', onRefresh)
    requestAnimationFrame(onRefresh)
    const sts = [ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (s) => {
        bar.current.style.transform = `scaleX(${s.progress})`
        head.current.classList.toggle('is-tucked', s.direction === 1 && s.scroll() > 400 && !document.getElementById('im-sheet'))
        locate(s.scroll())
      },
    })]
    // Buttons lean toward the pointer.
    const mags = [...document.querySelectorAll('[data-magnetic]')]
    const offs = mags.map((m) => {
      const mv = (e) => { const r = m.getBoundingClientRect(); gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.32, duration: 0.5, ease: 'power3.out' }) }
      const lv = () => gsap.to(m, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' })
      m.addEventListener('pointermove', mv); m.addEventListener('pointerleave', lv)
      return () => { m.removeEventListener('pointermove', mv); m.removeEventListener('pointerleave', lv) }
    })
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    return () => { sts.forEach((s) => s.kill()); offs.forEach((o) => o()); window.removeEventListener('load', onLoad); ScrollTrigger.removeEventListener('refresh', onRefresh) }
  }, [])

  return (
    <div className={`im${scene ? ' can-scene' : ''}${open ? ' is-open' : ''}`}>
      <a className="im-skip" href="#main">Skip to content</a>
      {scene && <Loader pct={pct} gone={open} />}
      {scene && <Cursor />}
      <div className="im-grain" aria-hidden="true" />
      <span className="im-progress" ref={bar} aria-hidden="true" />

      <header className={`im-head${dark ? ' is-dark' : ''}`} ref={head}>
        <nav className="im-nav im-nav-l" aria-label="Collections">
          <a href="#library">Collection</a>
          <a href="#services">Bespoke</a>
          <a href="#leathers">Leathers</a>
        </nav>
        <a className="im-home" href="#grounds" aria-label="Imapel Leather, home"><Wordmark /></a>
        <nav className="im-nav im-nav-r" aria-label="House">
          <a href="#hall">The house</a>
          <a href={CATALOGUE} target="_blank" rel="noreferrer">2027 catalogue</a>
          <a href="#contact" className="im-nav-cta">Consultation</a>
        </nav>
        <button type="button" className="im-burger" aria-expanded={menu} aria-controls="im-sheet" onClick={() => setMenu(!menu)}>
          <span className="im-sr">{menu ? 'Close menu' : 'Open menu'}</span>
          <i /><i />
        </button>
      </header>
      {menu && (
        <nav id="im-sheet" className="im-sheet" aria-label="Menu" onClick={() => setMenu(false)} data-lenis-prevent>
          {ROOMS.map(([id, name]) => <a key={id} href={`#${id}`}>{name}</a>)}
          <a href={CATALOGUE} target="_blank" rel="noreferrer">2027 catalogue</a>
        </nav>
      )}

      <nav className={`im-rooms${dark ? ' is-dark' : ''}`} aria-label="Rooms of the house">
        {ROOMS.map(([id, name]) => (
          <a key={id} href={`#${id}`} className={room === id ? 'is-on' : ''} aria-current={room === id ? 'location' : undefined}>
            <span>{name}</span><i aria-hidden="true" />
          </a>
        ))}
      </nav>

      <main id="main">
        <Grounds open={open} />
        <Hall open={open} />
        <Library />
        <Workshop />
        <Services />
        <Leathers />
        <Salon />
        <Study />
        <Gram />
        <Consult />
      </main>
      <Footer />

      <a className="im-wa" href={wa('Good day, I have a question about Imapel leather furniture.')} target="_blank" rel="noreferrer" aria-label="Message Imapel on WhatsApp">
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0 0 12.04 2Zm4.52 11.99c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z" /></svg>
      </a>
    </div>
  )
}
