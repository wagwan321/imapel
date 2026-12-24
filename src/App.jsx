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
const ROMAN = ['I', 'II', 'III', 'IV']
const ROOMS = [
  ['grounds', 'The grounds'], ['hall', 'The house'], ['library', 'The collection'], ['workshop', 'The workshop'],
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

// Each studio photograph ships at full size and at half size; the browser picks what the screen needs.
const TALL = ['rl-desk', 'rl-nailhead', 'rl-tufting']
function srcset(path) {
  const n = path.match(/rl-[a-z]+/)?.[0]
  if (!n) return undefined
  const w = TALL.includes(n) ? 1400 : 2400
  return `${path.replace('.webp', '-m.webp')} ${w / 2}w, ${path} ${w}w`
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

/* ---------- 1. The house: the gallop becomes a painting, the painting becomes the library ---------- */
// The horse film fills the first screen. Scrolling pulls the camera back until the film is the
// painting over the library fireplace; the house tells its story in that room, then the room
// dims to a showroom where the pieces turn one by one. One pin, one continuous shot.
const ROOM_W = 2400, ROOM_H = 1350
// The canvas inside the gilt frame over the fireplace, in the library photograph's own pixels.
const CANVAS = { x: 1081, y: 233, w: 240, h: 176 }
const portraitPhone = () => window.innerWidth < 700 && window.innerHeight > window.innerWidth
function House() {
  const ref = useRef(null)
  const room = useRef(null)
  const vid = useRef(null)
  const [on, setOn] = useState(0)
  const [m] = useState(portraitPhone)
  const [still] = useState(reduced)

  useEffect(() => {
    const v = vid.current
    if (!v || still) return
    v.muted = true
    v.play().catch(() => {})
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !v.__rest) v.play().catch(() => {}); else v.pause() })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  useScene(ref, (el) => {
    const r = room.current, v = vid.current
    // Camera: where the painting sits on screen at the start (filling it) and at rest (in the room).
    let g = {}
    const fit = () => {
      const vw = window.innerWidth, vh = el.clientHeight
      const k = Math.max(vw / ROOM_W, vh / ROOM_H)
      const W = ROOM_W * k, H = ROOM_H * k, L = (vw - W) / 2, T = (vh - H) / 2
      Object.assign(r.style, { width: `${W}px`, height: `${H}px`, left: `${L}px`, top: `${T}px` })
      const px = (CANVAS.x + CANVAS.w / 2) * k, py = (CANVAS.y + CANVAS.h / 2) * k, pw = CANVAS.w * k, ph = CANVAS.h * k
      const tall = vw < 700 && vh > vw
      g = {
        L, T, px, py,
        s0: tall ? (vw * 0.76) / pw : Math.max(vw / pw, vh / ph) * 1.03,
        from: tall ? [vw / 2, vh * 0.25] : [vw / 2, vh / 2],
        to: [L + px, T + py],
      }
    }
    const cam = { z: 0 }
    const shoot = () => {
      const z = cam.z, S = Math.pow(g.s0, 1 - z)
      const cx = g.from[0] + (g.to[0] - g.from[0]) * z, cy = g.from[1] + (g.to[1] - g.from[1]) * z
      r.style.transform = `translate3d(${cx - g.L - S * g.px}px, ${cy - g.T - S * g.py}px, 0) scale(${S})`
    }
    fit(); shoot()
    const refit = () => { fit(); shoot() }
    ScrollTrigger.addEventListener('refreshInit', refit)

    // The pieces turn on a curved gallery.
    const cards = gsap.utils.toArray('.im-flow-card', el)
    const step = () => Math.min(window.innerWidth * (desktop() ? 0.27 : 0.62), 440)
    const place = (pos) => {
      cards.forEach((c, k) => {
        const o = k - pos, a = Math.abs(o)
        gsap.set(c, { x: o * step(), z: -a * 320, rotateY: clamp(-o * 34, -62, 62), opacity: clamp(1.9 - a, 0, 1), zIndex: 10 - Math.round(a) })
      })
      setOn((x) => { const k = clamp(Math.round(pos), 0, PIECES.length - 1); return x === k ? x : k })
    }
    place(0)

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: el, start: 'top top', end: '+=340%', pin: true, scrub: 0.4, anticipatePin: 1,
        onUpdate: (st) => {
          place(clamp((st.progress - 0.58) / 0.34, 0, 1) * (PIECES.length - 1))
          // Once the showroom has dimmed the room, the painting rests.
          const rest = st.progress > 0.53
          if (rest !== !!v.__rest) { v.__rest = rest; if (rest) v.pause(); else v.play().catch(() => {}) }
        },
      },
    })
    // 1. The first screen steps aside and the camera pulls back into the library.
    tl.to('.im-open > *', { y: -40, autoAlpha: 0, stagger: 0.008, duration: 0.05, ease: 'power2.in' }, 0)
      .to('.im-cue', { opacity: 0, duration: 0.03 }, 0)
      .to(cam, { z: 1, duration: 0.22, ease: 'sine.inOut', onUpdate: shoot }, 0.01)
      .fromTo('.im-glaze', { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.1)
      .fromTo('.im-open-shade', { opacity: 1 }, { opacity: 0, duration: 0.06 }, 0.02)
    // 2. In the room, the house tells its story.
      .fromTo('.im-story-shade', { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.22)
      .fromTo('.im-story', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.005 }, 0.235)
      .fromTo('.im-story h2 .ln > span', { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, stagger: 0.02, duration: 0.05, ease: 'power3.out' }, 0.24)
      .fromTo('.im-story p', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.05 }, 0.27)
      .fromTo('.im-story li', { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.015, duration: 0.05, ease: 'power3.out' }, 0.3)
      .to('.im-story', { opacity: 0, y: -30, duration: 0.04, ease: 'power2.in' }, 0.45)
      .to('.im-story-shade', { opacity: 0, duration: 0.04 }, 0.47)
    // 3. The room dims to a showroom and the pieces come in.
      .fromTo('.im-dim', { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.46)
      .fromTo(r, { opacity: 1 }, { opacity: 0, duration: 0.03 }, 0.51)
      .fromTo('.im-show', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.005 }, 0.495)
      .fromTo('.im-library-head > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.01, duration: 0.05 }, 0.5)
      .fromTo('.im-flow', { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' }, 0.52)
      .fromTo('.im-flow-caption', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.56)
      .fromTo('.im-library-end', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.04 }, 0.92)
    el.querySelectorAll('[data-count]').forEach((n) => {
      const o = { v: 0 }
      tl.to(o, { v: +n.dataset.count, duration: 0.08, ease: 'power2.out', onUpdate: () => { n.textContent = Math.round(o.v) } }, 0.31)
    })
    return () => ScrollTrigger.removeEventListener('refreshInit', refit)
  })

  const p = PIECES[on]
  return (
    <section className="im-house im-dark" id="grounds" ref={ref} aria-labelledby="im-house-h">
      <div className="im-stage">
        <div className="im-room" ref={room}>
          <img className="im-room-img" src="/media/rl-library.webp" alt="" aria-hidden="true" />
          <div className="im-painting">
            <video ref={vid} className="im-film" src={m ? '/film/horse-m.mp4' : '/film/horse.mp4'} poster={m ? '/film/horse-m.jpg' : '/film/horse.jpg'} muted loop playsInline autoPlay={!still} preload="auto" aria-hidden="true" />
            <span className="im-glaze" aria-hidden="true" />
          </div>
        </div>
        <div className="im-dim" aria-hidden="true" />
        <div className="im-open-shade" aria-hidden="true" />
        <div className="im-story-shade" aria-hidden="true" />
        <div className="im-open">
          <h1 id="im-house-h" className="im-open-h">Leather furniture, <em>made by hand</em> in Beirut since 1941.</h1>
          <p className="im-open-p">Sofas, armchairs, Chesterfields and bespoke commissions for homes, hotels and cigar lounges, shipped across the GCC and worldwide.</p>
          <div className="im-ctas">
            <a className="im-btn im-btn-cream" href="#library" data-magnetic>See the collection</a>
            <a className="im-link im-link-cream" href="#contact">Book a consultation <Arrow /></a>
          </div>
        </div>
        <p className="im-cue" aria-hidden="true">Scroll to enter the house <span /></p>
      </div>

      <div className="im-story" id="hall" data-scene="grounds" data-land="0.36">
        <h2 className="im-display">
          <span className="ln"><span>Born in Beirut.</span></span>{' '}
          <span className="ln"><span><em>No middlemen involved.</em></span></span>
        </h2>
        <p>Since 1941, Imapel has been where luxury meets personalisation. With roots in Beirut and Muscat, the house makes bespoke leather furniture by hand, in the finest Italian leather.</p>
        <ul className="im-hall-3">
          <li><strong><span data-count={YEARS}>{YEARS}</span> years</strong><span>Making leather furniture since 1941</span></li>
          <li><strong><span data-count="400">400</span> and more</strong><span>Leather colours and textures</span></li>
          <li><strong>For life</strong><span>Guarantee on frames and springs</span></li>
        </ul>
      </div>

      <div className="im-show" id="library" data-scene="grounds" data-land="0.6" aria-labelledby="im-library-h">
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
      </div>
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
        if (!v.src) { v.poster = window.innerWidth < 900 ? '/media/rl-tufting-m.webp' : '/media/rl-tufting.webp'; v.src = window.innerWidth < 1100 ? '/media/rl-tufting-m.mp4' : '/media/rl-tufting.mp4' }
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
        ? { trigger: el, start: 'top top', end: '+=120%', pin: true, scrub: 0.4, anticipatePin: 1 }
        : { trigger: el, start: 'top 80%', end: 'bottom 70%', scrub: 0.4 },
    })
    const seam = el.querySelector('.im-seam-mask')
    const len = seam.getTotalLength()
    gsap.set(seam, { strokeDasharray: len, strokeDashoffset: len })
    tl.fromTo(el, { '--r': '54px' }, { '--r': '1600px', duration: 0.5, ease: 'power2.inOut' }, 0.05)
      .fromTo('.im-workshop-night', { opacity: 1 }, { opacity: 0, duration: 0.14, ease: 'power1.inOut' }, 0.06)
      .to('.im-workshop-ring', { scale: 8, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.05)
      .fromTo('.im-workshop-media video', { scale: 1.45 }, { scale: 1, duration: 0.6 }, 0.05)
      .to(seam, { strokeDashoffset: 0, duration: 0.9 }, 0)
      .fromTo('.im-workshop-text .ch', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.004, duration: 0.1, ease: 'power3.out' }, 0.18)
      .fromTo('.im-workshop-text p', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.1 }, 0.42)
      .fromTo('.im-nails i', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.016, duration: 0.05, ease: 'back.out(3)' }, 0.48)
  })
  return (
    <section className="im-workshop" id="workshop" data-land="0.6" data-night="200" ref={ref} aria-labelledby="im-workshop-h">
      <i className="im-workshop-night" aria-hidden="true" />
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
        ? { trigger: el, start: 'top top', end: '+=140%', pin: true, scrub: 0.4, anticipatePin: 1 }
        : { trigger: el, start: 'top 70%', end: 'center 45%', scrub: 0.4 },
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
      scrollTrigger: { trigger: el, start: 'top top', end: '+=150%', pin: true, scrub: 0.4, anticipatePin: 1 },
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
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.im-route-wrap', start: 'top 85%', end: 'bottom 60%', scrub: 0.4 } })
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
  const [open, setOpen] = useState(() => reduced())
  const [room, setRoom] = useState('grounds')
  const [dark, setDark] = useState(true)
  const head = useRef(null)
  const bar = useRef(null)

  // No curtain: the first screen comes in on the first frame.
  useEffect(() => {
    if (!open) requestAnimationFrame(() => setOpen(true))
  }, [])
  useEffect(() => startSmoothScroll(), [])
  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', !open)
    if (open) window.__lenis?.start(); else window.__lenis?.stop()
  }, [open])

  useEffect(() => {
    if (reduced()) return
    // The scroll position where each room begins, measured once per layout, so scrolling only compares numbers.
    // A room inside a pinned scene (data-scene) begins partway through that scene's pin.
    let marks = [], footTop = Infinity, cur = { room: '', dark: null }
    const measure = () => {
      // A room takes over when it reaches the header; one that opens in darkness keeps the header dark a moment longer.
      const head = 70
      marks = ROOMS.flatMap(([id]) => {
        const el = document.getElementById(id)
        const host = el.dataset.scene ? document.getElementById(el.dataset.scene) : el
        const pin = ScrollTrigger.getAll().find((t) => t.trigger === host && t.pin)
        const top = pin ? pin.start : el.getBoundingClientRect().top + window.scrollY
        const at = id === 'grounds' ? -Infinity : el.dataset.scene && pin ? pin.start + (pin.end - pin.start) * (parseFloat(el.dataset.land) - 0.12) : top - head
        const dark = !!el.closest('.im-dark')
        const night = parseFloat(el.dataset.night || 0)
        return night ? [[id, at, true], [id, top + night, dark]] : [[id, at, dark]]
      }).sort((x, y) => x[1] - y[1])
      footTop = document.querySelector('.im-foot').getBoundingClientRect().top + window.scrollY
    }
    const locate = (y) => {
      let room = cur.room, dark = cur.dark
      for (const m of marks) if (m[1] <= y) { room = m[0]; dark = m[2] }
      if (y + window.innerHeight / 2 >= footTop) { room = 'contact'; dark = true }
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
    // Rooms stack as you go deeper: the one you leave darkens under the one sliding over it.
    const rooms = [...document.querySelectorAll('#main > section, #main > .pin-spacer > section'), document.querySelector('.im-foot')]
    for (let i = 1; i < rooms.length - 1; i++) {
      const cur = rooms[i], next = rooms[i + 1]
      const veil = document.createElement('i')
      veil.className = 'im-sink'
      veil.setAttribute('aria-hidden', 'true')
      cur.appendChild(veil)
      next.classList.add('im-rises')
      sts.push(ScrollTrigger.create({ trigger: next, start: 'top bottom', end: 'top 15%', onUpdate: (s) => { veil.style.opacity = (s.progress * 0.62).toFixed(3) } }))
      sts.push({ kill: () => veil.remove() })
    }
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    return () => { sts.forEach((s) => s.kill()); offs.forEach((o) => o()); window.removeEventListener('load', onLoad); ScrollTrigger.removeEventListener('refresh', onRefresh) }
  }, [])

  return (
    <div className={`im${scene ? ' can-scene' : ''}${open ? ' is-open' : ''}`}>
      <a className="im-skip" href="#main">Skip to content</a>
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
        <House />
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
