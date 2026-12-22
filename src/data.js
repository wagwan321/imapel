// Facts from imapel.com and @imapelleather on Instagram (December 2026). Stock tags change; confirm before launch.
// WhatsApp: the Instagram bio link opens the Imapel Leather business account on +961 76 377 770.
export const PHONE_MOBILE = '+961 76 377 770'
export const PHONE_LAND = '+961 1 269 969'
export const EMAIL = 'info@imapel.com'
export const ADDRESS = ['Imapel Leather Building', 'Dora Seaside Highway', 'Beirut, Lebanon']
export const CATALOGUE = 'https://www.imapel.com/s/Imapel-Leather_Catalogue-2027.pdf'
export const INSTAGRAM = 'https://www.instagram.com/imapelleather/'
export const wa = (text) => `https://wa.me/96176377770?text=${encodeURIComponent(text)}`

const CDN = 'https://images.squarespace-cdn.com/content/v1/677e9cfa08d77633cbb749ab'

export const PIECES = [
  { name: 'Go Modern', tag: 'Only two left', img: `${CDN}/591252c7-f97d-42f2-9c03-7236f7b6c645/3.jpeg?format=1000w`, href: 'https://www.instagram.com/reel/C-pTZ_MNzbq/' },
  { name: 'XO Leather Chair', img: `${CDN}/da6152ea-35e4-47bb-8f7d-fba26a8be36d/2.jpg?format=1000w`, href: 'https://www.instagram.com/reel/C-cbZSQt_IR/' },
  { name: 'Designer Chair', img: `${CDN}/c93329d6-e61f-4d24-87c7-0c6b6e0d55b8/4.jpeg?format=1000w`, href: 'https://www.instagram.com/reel/C-SWcDitefK/' },
  { name: 'Modern Leather Chair', tag: 'Last piece', img: `${CDN}/3eaf6977-1545-446b-9308-cd96a68552d2/1.jpeg?format=1000w`, href: 'https://www.instagram.com/p/DEkQfyRPr8j/' },
]

// The six latest posts on @imapelleather (December 2026).
const IG = 'https://www.instagram.com/p'
export const GRAM = [
  { img: '/media/gram/ig1.jpg', href: `${IG}/DhNKNXqgms7/`, alt: 'An oxblood Chesterfield sofa in a panelled study under a horse portrait' },
  { img: '/media/gram/ig2.jpg', href: `${IG}/DhFb6_lgmeZ/`, alt: 'A hand resting on the arm of a cognac leather sofa' },
  { img: '/media/gram/ig3.jpg', href: `${IG}/Dg7Iuzqgjs3/`, alt: 'A navy leather club armchair beside a black horse' },
  { img: '/media/gram/ig4.jpg', href: `${IG}/DgpHJ3HAgWz/`, alt: 'A channel-tufted tan leather armchair by a fireplace' },
  { img: '/media/gram/ig5.jpg', href: `${IG}/DghYsiIAj8t/`, alt: 'A hunter green leather sofa beneath equestrian paintings' },
  { img: '/media/gram/ig6.jpg', href: `${IG}/DgcPLuJgpsT/`, alt: 'A diamond-tufted leather wing chair in the desert with horses' },
]

export const SERVICES = [
  { name: 'Bespoke furniture', line: 'Custom-designed leather sofas, armchairs and sectionals, made to suit your style and your comfort.', img: '/media/rl-library.webp' },
  { name: 'Architectural upholstery', line: 'Upholstered walls and doors, banquettes and fitted seating for homes, hotels and yachts.', img: '/media/rl-yacht.webp' },
  { name: 'Reupholstery', line: 'New life for the furniture you already love, recovered by hand in the leather of your choice.', img: '/media/rl-nailhead.webp' },
  { name: 'Wholesale leather supply', line: 'Premium Italian leather for the trade, with fast shipping across the GCC.', img: '/media/rl-swatches.webp' },
]

export const HIDES = [
  { name: 'Oxblood', kind: 'Full grain, pull-up', img: '/media/hide1-m.webp', chip: '#5a1a1c' },
  { name: 'Onyx', kind: 'Nubuck, brushed', img: '/media/hide2-m.webp', chip: '#1c1b1a' },
  { name: 'Tobacco', kind: 'Waxed, crackle finish', img: '/media/hide3-m.webp', chip: '#7a4a26' },
  { name: 'Peacock', kind: 'Aniline, deep teal', img: '/media/hide4-m.webp', chip: '#2f5d62' },
]

// The wider range, shown as chips only.
export const CHIPS = ['#2a1210', '#5a1a1c', '#7d2a24', '#9a4a2c', '#b0703c', '#c79a62', '#d9c2a0', '#ece3d2', '#8b8478', '#4b4a45', '#1c1b1a', '#1d2a3f', '#2b3f5c', '#2f5d62', '#27423a', '#3e5a3a', '#6b6a3a', '#7a4a26', '#5b3a26', '#3a2a22']

export const GCC = ['Saudi Arabia', 'Qatar', 'Oman', 'United Arab Emirates', 'Bahrain', 'Kuwait']
// From the Instagram story highlights.
export const RANGE = 'Sofas, armchairs, Chesterfields, chairs, benches and cigar lounge furniture.'
