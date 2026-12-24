import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(ScrollTrigger)
// A phone's address bar sliding in and out must not re-measure every scene mid-scroll.
ScrollTrigger.config({ ignoreMobileResize: true })
// Dozens of letters animate at once: keep them out of their own GPU layers (the big moving images ask for theirs in CSS).
gsap.config({ force3D: false })

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis = null

// Weighted, inertial scrolling that drives every ScrollTrigger on the page.
export function startSmoothScroll() {
  if (lenis) return () => {}
  const calm = reduced()
  let tick = null
  if (!calm) {
    lenis = new Lenis({ lerp: 0.13, wheelMultiplier: 1, smoothWheel: true })
    window.__lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
  }
  const onClick = (e) => {
    const a = e.target.closest('a[href^="#"]')
    if (!a) return
    const id = a.getAttribute('href')
    if (id.length < 2) return
    const el = document.querySelector(id)
    if (!el) return
    e.preventDefault()
    // A pinned room is entered at the moment it reads best (data-land), not at its black first frame.
    // A room can live inside another room's pinned scene (data-scene): land partway through that pin.
    const host = el.dataset.scene ? document.getElementById(el.dataset.scene) : el
    const pin = ScrollTrigger.getAll().find((t) => t.trigger === host && t.pin)
    const land = parseFloat(el.dataset.land || 0)
    const top = el.getBoundingClientRect().top + window.scrollY
    const head = el.querySelector('h2')
    // Unpinned rooms land with their heading a third of the way down, never above the room itself.
    const y = el.id === 'grounds' ? 0
      : pin ? pin.start + (pin.end - pin.start) * land
      : head ? Math.max(top - 70, head.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3) : top - 70
    if (lenis) lenis.scrollTo(Math.max(0, y), { duration: 1.6 })
    else window.scrollTo({ top: Math.max(0, y), behavior: 'auto' })
  }
  document.addEventListener('click', onClick)
  return () => {
    document.removeEventListener('click', onClick)
    if (tick) gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export { gsap, ScrollTrigger }
