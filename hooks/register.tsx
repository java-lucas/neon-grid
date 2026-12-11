import type { Register, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'

// Neon grid: a near-black room, a faint dotted grid, and a glowing
// dot-matrix bar of green, blue, pink and purple light across the top.

const GREEN = '#3ddc5c'
const BLUE = '#3b82f6'
const PINK = '#ec4899'
const PURPLE = '#a855f7'
const GREY = '#9aa0aa'

const { theme, problems } = makeColors({
  label: 'Neon grid',
  only: 'dark',
  roles: { accent: GREEN, danger: '#ff4d6d', success: '#2dd4a0', warning: '#fbbf24', pro: PURPLE },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#111215',
        'surface-1': '#16171b',
        'surface-2': '#1a1b1f',
        'surface-3': '#1e1f24',
        'text-primary': '#eef0f4',
        'text-secondary': '#c3c7cf',
        'text-muted': '#9ba0aa',
      },
    },
  },
})

// ---- The backdrop scene, built once ----

// A small seeded random, so the dot pattern is the same every time.
function seeded(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

type Segment = { color: string; from: number; to: number; density: number; cls: string }

const BAR_X = 160
const BAR_Y = 110
const BAR_W = 1280
const BAR_H = 150
const STEP = 12
const DOT = 5

const SEGMENTS: Segment[] = [
  { color: GREEN, from: 0, to: 0.3, density: 0.42, cls: 'g' },
  { color: BLUE, from: 0.3, to: 0.42, density: 0.4, cls: 'b' },
  { color: PINK, from: 0.42, to: 0.64, density: 0.42, cls: 'p' },
  { color: PURPLE, from: 0.64, to: 0.78, density: 0.38, cls: 'v' },
  { color: GREY, from: 0.78, to: 1, density: 0.22, cls: 'n' },
]

function buildBar(): string {
  const rand = seeded(20261211)
  const cols = Math.floor(BAR_W / STEP)
  const rows = Math.floor(BAR_H / STEP)
  const parts: string[] = []

  for (const seg of SEGMENTS) {
    const x0 = BAR_X + Math.round(seg.from * BAR_W)
    const x1 = BAR_X + Math.round(seg.to * BAR_W)
    const c0 = Math.ceil((x0 - BAR_X) / STEP)
    const c1 = Math.min(cols, Math.floor((x1 - BAR_X) / STEP))
    const lit = seg.cls === 'n' ? '' : ' filter="url(#glow)"'

    // Soft halo behind the segment, which breathes.
    parts.push(
      `<rect class="halo ${seg.cls}" x="${x0}" y="${BAR_Y}" width="${x1 - x0}" height="${BAR_H}" rx="6" fill="${seg.color}" filter="url(#halo)"/>`,
    )
    // The segment's outline.
    parts.push(
      `<rect x="${x0 + 1}" y="${BAR_Y + 1}" width="${x1 - x0 - 2}" height="${BAR_H - 2}" rx="5" fill="${seg.color}" fill-opacity="0.06" stroke="${seg.color}" stroke-opacity="0.85" stroke-width="2"/>`,
    )

    let d = ''
    for (let c = c0; c <= c1 - 1; c++) {
      const x = BAR_X + c * STEP + 4
      for (let r = 0; r < rows; r++) {
        // A few diagonal streaks, like the light runs in a matrix sign.
        const streak = (c + r) % 9 === 0 || (c - r + 40) % 13 === 0
        if (rand() < seg.density + (streak ? 0.35 : 0)) {
          const y = BAR_Y + r * STEP + 4
          d += `M${x} ${y}h${DOT}v${DOT}h-${DOT}z`
        }
      }
    }
    parts.push(`<path class="dots ${seg.cls}" d="${d}" fill="${seg.color}"${lit}/>`)
  }

  return parts.join('')
}

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<defs>
<pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1.3" fill="#2a2d34"/></pattern>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="halo" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="26"/></filter>
<radialGradient id="glowA" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${GREEN}" stop-opacity="0.22"/><stop offset="1" stop-color="${GREEN}" stop-opacity="0"/></radialGradient>
<radialGradient id="glowB" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${PURPLE}" stop-opacity="0.24"/><stop offset="1" stop-color="${PURPLE}" stop-opacity="0"/></radialGradient>
<radialGradient id="glowC" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${PINK}" stop-opacity="0.16"/><stop offset="1" stop-color="${PINK}" stop-opacity="0"/></radialGradient>
<linearGradient id="sweep" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="0.5" stop-color="#ffffff" stop-opacity="0.16"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
<clipPath id="barclip"><rect x="${BAR_X}" y="${BAR_Y}" width="${BAR_W}" height="${BAR_H}" rx="6"/></clipPath>
</defs>
<style>
.halo { opacity: 0.32; animation: breathe 7s ease-in-out infinite; }
.halo.b { animation-delay: -1.5s; }
.halo.p { animation-delay: -3s; }
.halo.v { animation-delay: -4.5s; }
.halo.n { opacity: 0.06; animation: none; }
.dots.n { opacity: 0.55; }
.orb { animation: drift 24s ease-in-out infinite alternate; }
.orb.two { animation-duration: 31s; animation-delay: -9s; }
.orb.three { animation-duration: 37s; animation-delay: -17s; }
.sweep { transform: translateX(-400px); animation: sweep 9s ease-in-out infinite; }
@keyframes breathe { 0%, 100% { opacity: 0.26; } 50% { opacity: 0.5; } }
@keyframes drift { from { transform: translate(0px, 0px); } to { transform: translate(60px, -40px); } }
@keyframes sweep { 0% { transform: translateX(-400px); } 60%, 100% { transform: translateX(1700px); } }
</style>
<rect x="-400" y="-400" width="2400" height="1700" fill="#0f1013"/>
<rect x="-400" y="-400" width="2400" height="1700" fill="url(#grid)"/>
<ellipse class="orb" cx="180" cy="820" rx="520" ry="380" fill="url(#glowA)"/>
<ellipse class="orb two" cx="1460" cy="760" rx="560" ry="420" fill="url(#glowB)"/>
<ellipse class="orb three" cx="900" cy="120" rx="620" ry="260" fill="url(#glowC)"/>
${buildBar()}
<g clip-path="url(#barclip)"><rect class="sweep" x="0" y="${BAR_Y}" width="260" height="${BAR_H}" fill="url(#sweep)"/></g>
</svg>`

// ---- How the conversation's rows look ----

const STYLE: ThemeStyle = {
  Text: { color: '#e9ecf1' },
  Heading: { color: GREEN, fontWeight: 'bold' },
  UserMessage: {
    backgroundColor: '#13201a',
    borderColor: GREEN,
    borderWidth: 1,
    radius: 14,
    paddingX: 14,
    paddingY: 10,
    shadow: { x: 0, y: 0, blur: 22, color: '#3ddc5c66' },
  },
  AssistantMessage: {
    backgroundColor: '#16151c',
    borderColor: '#a855f766',
    borderWidth: 1,
    radius: 14,
    paddingX: 14,
    paddingY: 10,
    shadow: { x: 0, y: 0, blur: 24, color: '#a855f740' },
  },
  ToolUse: {
    color: '#c3c7cf',
    backgroundColor: '#14161c',
    borderColor: '#3b82f680',
    borderWidth: 1,
    radius: 8,
    paddingX: 8,
    shadow: { x: 0, y: 0, blur: 14, color: '#3b82f640' },
  },
}

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'neon-grid', glass: { blur: 18, tint: '#111215', opacity: 0.74 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set
    try {
      set = await $.theme.set({ ...BASE, style: STYLE })
    } catch (error) {
      // An older app that doesn't take `style`: keep the colours and backdrop.
      $.ui.log(String(error))
      set = await $.theme.set(BASE)
    }
    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="A glowing dot-matrix bar of green, blue, pink and purple light over a dotted grid" isInteractive />
  })
}
