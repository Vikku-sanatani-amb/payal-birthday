/**
 * Intro: "I love you" 22,186 baar, 117 languages me — ek 3D rose.
 * Phases: bud → stem → bloom → quote. Har page load / refresh par chalti hai.
 */
import * as THREE from 'three'
import { LOVE_PHRASES } from './languages.js'

const TOTAL_POINTS = 22186
const STEM_POINTS = 1050
const PETAL_POINTS = TOTAL_POINTS - STEM_POINTS
const FLOATER_POINTS = 240

const COLS = 11
const ROWS = 11
const CELL = 192

const TOTAL_TIME = 25.2
const PHASE = {
  converge: [0, 1.7],
  stem: [1.9, 4.7],
  bloom: [4.9, 10.8],
  quote: [10.9, 17.0],
  finale: [17.0, 25.2],
}

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const lerp = (a, b, t) => a + (b - a) * t
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const range = ([a, b], t) => clamp01((t - a) / (b - a))

function buildAtlas() {
  const canvas = document.createElement('canvas')
  canvas.width = COLS * CELL
  canvas.height = ROWS * CELL
  const ctx = canvas.getContext('2d')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'

  LOVE_PHRASES.forEach((item, i) => {
    const col = i % COLS
    const row = Math.floor(i / COLS)
    const cx = col * CELL + CELL / 2
    const cy = row * CELL + CELL / 2
    const maxW = CELL * 0.9
    let size = CELL * 0.36
    ctx.font = `600 ${size}px "Segoe UI", "Noto Sans", "Arial Unicode MS", sans-serif`
    const w = ctx.measureText(item.text).width
    if (w > maxW) {
      size = size * (maxW / w)
      ctx.font = `600 ${size}px "Segoe UI", "Noto Sans", "Arial Unicode MS", sans-serif`
    }
    ctx.fillText(item.text, cx, cy)
  })

  const tex = new THREE.CanvasTexture(canvas)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = false
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function textMaterial(atlas) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uAtlas: { value: atlas },
      uCols: { value: COLS },
      uRows: { value: ROWS },
      uOpacity: { value: 1 },
      uCut: { value: 999 },
    },
    vertexShader: `
      attribute vec2 aCell;
      attribute vec3 aColor;
      attribute float aSize;
      varying vec2 vCell;
      varying vec3 vColor;
      varying float vLocalY;
      void main() {
        vCell = aCell;
        vColor = aColor;
        vLocalY = position.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (230.0 / max(0.001, -mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D uAtlas;
      uniform float uCols;
      uniform float uRows;
      uniform float uOpacity;
      uniform float uCut;
      varying vec2 vCell;
      varying vec3 vColor;
      varying float vLocalY;
      void main() {
        if (vLocalY > uCut) discard;
        vec2 uv = vec2((vCell.x + gl_PointCoord.x) / uCols, 1.0 - (vCell.y + gl_PointCoord.y) / uRows);
        float a = texture2D(uAtlas, uv).a;
        if (a < 0.12) discard;
        gl_FragColor = vec4(vColor, a * uOpacity);
      }
    `,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NormalBlending,
  })
}

/* ---------- rose geometry ----------
   Petal = curved sheet: midline bends by tilt + curl (radians), width is a
   rounded obovate shape, edges cup inward. Bud me petals axis ke around wrap hote hain.
*/

const PETAL_COUNT = 28

function buildPetals() {
  const petals = []
  const golden = 2.399963
  for (let i = 0; i < PETAL_COUNT; i += 1) {
    const f = i / (PETAL_COUNT - 1) // 0 = sabse andar wala petal, 1 = sabse bahar wala
    const jitter = (Math.random() - 0.5) * 0.08
    const jitterLen = (Math.random() - 0.5) * 0.1
    const droop = f > 0.72 ? (f - 0.72) / 0.28 : 0 // sabse bahar wale petals neeche latakte hain
    petals.push({
      theta: i * golden + Math.random() * 0.1,
      open: f,
      bud: {
        tilt: 0.6 + f * 0.05,
        curl: -1.0,
        len: 1.05 + f * 0.15,
        width: 0.4 + f * 0.055,
        cup: 0.5,
        r0: 0,
        wrap: 1,
      },
      bloom: {
        tilt: 0.02 + 0.5 * f + droop * 0.3 + jitter,
        curl: 0.42 + 0.45 * f + droop * 0.55,
        len: 1.0 + 0.42 * f + jitterLen,
        width: 0.55 + 0.6 * f,
        cup: 1.0 - 0.35 * f,
        r0: 0.05 + 0.42 * Math.pow(f, 1.2),
        wrap: 0,
      },
    })
  }
  return petals
}

function petalPoint(p, u, v, st, out) {
  const a0 = st.tilt
  const a1 = st.tilt + st.curl * u
  let r
  let y
  if (Math.abs(st.curl) < 1e-4) {
    r = Math.sin(a0) * u
    y = Math.cos(a0) * u
  } else {
    r = (Math.cos(a0) - Math.cos(a1)) / st.curl
    y = (Math.sin(a1) - Math.sin(a0)) / st.curl
  }
  r = r * st.len + st.r0
  y *= st.len

  const profile = Math.sin(Math.PI * (0.05 + 0.95 * u))
  const w = st.width * Math.pow(Math.max(0, profile), 0.62) * (0.55 + 0.45 * u)
  const xl = v * w

  if (st.wrap) {
    // bud: petal axis ke around cylinder ki tarah wrap hota hai
    const rc = Math.max(0.06, r)
    const angle = p.theta + xl / rc
    const rr = rc * (1 + 0.05 * (v * v))
    out[0] = rr * Math.cos(angle)
    out[1] = y + (v * v) * w * 0.05
    out[2] = rr * Math.sin(angle)
    return
  }

  // bloom: edges cup inward (concave petal)
        const cupR = -st.cup * (v * v) * w * 0.55
  const rr = Math.max(0.015, r + cupR)
  const yy = y + (v * v) * w * 0.14

  const ct = Math.cos(p.theta)
  const sn = Math.sin(p.theta)
  out[0] = rr * ct - xl * sn
  out[1] = yy
  out[2] = rr * sn + xl * ct
}

function makeFlower(atlas) {
  const petals = buildPetals()
  const count = PETAL_POINTS

  const positions = new Float32Array(count * 3)
  const bud = new Float32Array(count * 3)
  const bloom = new Float32Array(count * 3)
  const scatter = new Float32Array(count * 3)
  const cells = new Float32Array(count * 2)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const delays = new Float32Array(count)

  const tintPalette = [
    [1.0, 0.74, 0.88],
    [1.0, 0.55, 0.76],
    [1.0, 0.4, 0.66],
    [0.9, 0.22, 0.5],
    [1.0, 0.62, 0.8],
    [0.82, 0.15, 0.42],
  ]
  const petalTints = petals.map((p) => {
    // andar wale petals aksar halke, bahar wale gehre — har petal ka apna tint
    const lightChance = 0.16 + (1 - p.open) * 0.4
    const idx = Math.random() < lightChance ? Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 4)
    return tintPalette[idx]
  })

  // har petal ka area ke hisaab se points
  const weights = petals.map((p) => p.bloom.len * p.bloom.width)
  const weightSum = weights.reduce((a, b) => a + b, 0)
  const quotas = weights.map((w) => Math.round((w / weightSum) * count))

  const point = [0, 0, 0]
  const phraseCount = LOVE_PHRASES.length
  const rim = [1.0, 0.86, 0.95]
  let i = 0

  // outer petals pehle, inner petals baad me — taaki rose ka core upar dikhe
  for (let pi = petals.length - 1; pi >= 0; pi -= 1) {
    const p = petals[pi]
    const quota = quotas[pi]
    for (let k = 0; k < quota && i < count; k += 1) {
      const u = Math.pow(Math.random(), 0.9)
      let v = Math.random() * 2 - 1
      // kuch points petal ke kinaro par — wahi bright outline banate hain
      if (Math.random() < 0.3) v = Math.sign(v || 1) * (0.84 + Math.random() * 0.16)

      petalPoint(p, u, v, p.bud, point)
      bud[i * 3] = point[0]
      bud[i * 3 + 1] = point[1]
      bud[i * 3 + 2] = point[2]

      petalPoint(p, u, v, p.bloom, point)
      bloom[i * 3] = point[0]
      bloom[i * 3 + 1] = point[1]
      bloom[i * 3 + 2] = point[2]

      // pehle phase me bud ke aas paas baadal se bud banta hai
      const sr = 1.6 + Math.random() * 2.4
      const sa = Math.random() * Math.PI * 2
      scatter[i * 3] = Math.cos(sa) * sr
      scatter[i * 3 + 1] = 0.5 + (Math.random() - 0.35) * 3.6
      scatter[i * 3 + 2] = Math.sin(sa) * sr

      positions[i * 3] = bud[i * 3]
      positions[i * 3 + 1] = bud[i * 3 + 1]
      positions[i * 3 + 2] = bud[i * 3 + 2]

      const phrase = Math.floor(Math.random() * phraseCount)
      cells[i * 2] = phrase % COLS
      cells[i * 2 + 1] = Math.floor(phrase / COLS)

      const tint = petalTints[pi]
      const edge = Math.max(
        Math.abs(v) > 0.72 ? (Math.abs(v) - 0.72) / 0.28 : 0,
        u > 0.84 ? (u - 0.84) / 0.16 : 0,
      )
      const bright = 0.7 + Math.random() * 0.42
      colors[i * 3] = Math.min(1, lerp(tint[0] * bright, rim[0], edge * 0.72))
      colors[i * 3 + 1] = Math.min(1, lerp(tint[1] * bright, rim[1], edge * 0.72))
      colors[i * 3 + 2] = Math.min(1, lerp(tint[2] * bright, rim[2], edge * 0.72))

      sizes[i] = 0.95 + Math.random() * 0.95 + edge * 0.4
      delays[i] = clamp01((1 - p.open) * 0.22 + Math.random() * 0.26)
      i += 1
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aCell', new THREE.BufferAttribute(cells, 2))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

  const material = textMaterial(atlas)
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false

  return { points, material, positions, bud, bloom, scatter, delays, count, geometry }
}

function makeStem(atlas) {
  const count = STEM_POINTS
  const positions = new Float32Array(count * 3)
  const cells = new Float32Array(count * 2)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)

  const greens = [
    [0.22, 0.86, 0.52],
    [0.42, 1.0, 0.66],
    [0.13, 0.58, 0.37],
  ]
  const phraseCount = LOVE_PHRASES.length
  const height = 2.35

  const stemX = (t) => Math.sin(t * Math.PI * 1.1) * 0.16
  const stemZ = (t) => Math.sin(t * Math.PI * 2.2) * 0.06

  // teen chhote patte: upar right, beech me left, neeche left-down
  const leaves = [
    { h: 0.7, angle: 0.3, len: 0.62, width: 0.29 },
    { h: 0.47, angle: Math.PI - 0.22, len: 0.52, width: 0.27 },
    { h: 0.22, angle: Math.PI + 0.32, len: 0.72, width: 0.32 },
  ]
  const leafStart = Math.floor(count * 0.66)
  const leafCount = count - leafStart
  const perLeaf = Math.floor(leafCount / leaves.length)

  for (let i = 0; i < count; i += 1) {
    let x
    let y
    let z
    if (i < leafStart) {
      const t = Math.random()
      y = t * height
      const radius = 0.058 * (1 - 0.38 * t)
      const rr = Math.sqrt(Math.random()) * radius
      const ra = Math.random() * Math.PI * 2
      x = stemX(t) + Math.cos(ra) * rr
      z = stemZ(t) + Math.sin(ra) * rr
    } else {
      const li = Math.min(leaves.length - 1, Math.floor((i - leafStart) / perLeaf))
      const leaf = leaves[li]
      const a = Math.pow(Math.random(), 0.85)
      const b = Math.random() * 2 - 1
      const hw = leaf.width * Math.pow(Math.sin(Math.PI * Math.pow(a, 0.75)), 0.7)
      const along = a * leaf.len
      const ca = Math.cos(leaf.angle)
      const sa = Math.sin(leaf.angle)
      const baseX = stemX(leaf.h)
      const baseZ = stemZ(leaf.h)
      // leaf slightly curved along its length
      x = baseX + along * ca - b * hw * sa
      y = leaf.h * height + along * sa + b * hw * ca + 0.04
      z = baseZ + 0.05 + Math.sin(a * Math.PI) * 0.06
    }
    positions[i * 3] = x
    positions[i * 3 + 1] = y
    positions[i * 3 + 2] = z

    const phrase = Math.floor(Math.random() * phraseCount)
    cells[i * 2] = phrase % COLS
    cells[i * 2 + 1] = Math.floor(phrase / COLS)

    const g = greens[Math.floor(Math.random() * greens.length)]
    const bright = 0.68 + Math.random() * 0.48
    colors[i * 3] = g[0] * bright
    colors[i * 3 + 1] = g[1] * bright
    colors[i * 3 + 2] = g[2] * bright
    sizes[i] = 0.58 + Math.random() * 0.62
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aCell', new THREE.BufferAttribute(cells, 2))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

  const material = textMaterial(atlas)
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false

  return { points, material }
}

/* bud ke aas-paas udte hue words (reel jaise) — bloom shuru hote hi bud me samaa jaate hain */
function makeFloaters(atlas) {
  const count = FLOATER_POINTS
  const base = new Float32Array(count * 3)
  const positions = new Float32Array(count * 3)
  const cells = new Float32Array(count * 2)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)

  const phraseCount = LOVE_PHRASES.length
  const tints = [
    [1.0, 0.55, 0.78],
    [1.0, 0.8, 0.9],
    [0.55, 1.0, 0.75],
  ]

  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2
    const r = 0.95 + Math.pow(Math.random(), 0.7) * 1.7
    base[i * 3] = Math.cos(a) * r
    base[i * 3 + 1] = 0.55 + (Math.random() - 0.4) * 2.0
    base[i * 3 + 2] = Math.sin(a) * r
    positions[i * 3] = base[i * 3]
    positions[i * 3 + 1] = base[i * 3 + 1]
    positions[i * 3 + 2] = base[i * 3 + 2]

    const phrase = Math.floor(Math.random() * phraseCount)
    cells[i * 2] = phrase % COLS
    cells[i * 2 + 1] = Math.floor(phrase / COLS)

    const c = tints[Math.floor(Math.random() * tints.length)]
    const bright = 0.7 + Math.random() * 0.45
    colors[i * 3] = c[0] * bright
    colors[i * 3 + 1] = c[1] * bright
    colors[i * 3 + 2] = c[2] * bright
    sizes[i] = 0.8 + Math.random() * 0.9
    phases[i] = Math.random() * Math.PI * 2
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aCell', new THREE.BufferAttribute(cells, 2))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

  const material = textMaterial(atlas)
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false

  return { points, material, base, positions, phases, count, geometry }
}

function makeStars() {
  const count = 360
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 26
    positions[i * 3 + 1] = (Math.random() - 0.5) * 16
    positions[i * 3 + 2] = -4 - Math.random() * 12
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.35, 'rgba(255,220,235,0.55)')
  grad.addColorStop(1, 'rgba(255,220,235,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 32, 32)
  const tex = new THREE.CanvasTexture(canvas)

  const material = new THREE.PointsMaterial({
    size: 0.09,
    map: tex,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  return new THREE.Points(geometry, material)
}

export function mountIntro(onDone) {
  const root = document.createElement('div')
  root.id = 'intro'
  root.className = 'intro'
  root.innerHTML = `
    <canvas class="intro__canvas"></canvas>
    <div class="intro__quotes" aria-hidden="true"></div>
    <div class="intro__hud">
      <div class="intro__stat"><span>sentences</span><b data-sentences>0</b><i>/ 22,186</i></div>
      <div class="intro__stat"><span>languages</span><b data-langs>0</b><i>/ ${LOVE_PHRASES.length}</i></div>
    </div>
    <div class="intro__phases" aria-hidden="true">
      <span data-phase="bud"><em></em>bud</span>
      <span data-phase="stem"><em></em>stem</span>
      <span data-phase="bloom"><em></em>bloom</span>
      <span data-phase="quote"><em></em>quote</span>
    </div>
    <div class="intro__clock">00:00</div>
    <div class="intro__progress"><i></i></div>
    <div class="intro__end">
      <p class="intro__caption">Love has no language,<br />yet every language knows how to express it.</p>
      <span class="intro__for">for Payal <em aria-hidden="true">♥</em></span>
    </div>
    <button type="button" class="intro__skip" data-skip>Skip ›</button>
  `

  document.body.classList.add('has-intro')
  document.body.appendChild(root)

  let finished = false
  let raf = 0
  let renderer = null
  let cleanupScene = () => {}

  const finish = () => {
    if (finished) return
    finished = true
    cancelAnimationFrame(raf)
    root.classList.add('is-done')
    document.body.classList.remove('has-intro')
    cleanupScene()
    window.setTimeout(() => {
      try {
        if (renderer) renderer.dispose()
      } catch {
        /* ignore */
      }
      root.hidden = true
      root.innerHTML = ''
      onDone()
    }, 600)
  }

  root.querySelector('[data-skip]').addEventListener('click', finish)

  let started = false

  const start = () => {
    if (started || finished) return
    started = true

    const canvas = root.querySelector('.intro__canvas')
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' })
    } catch {
      finish()
      return
    }
    renderer.setClearColor(0x05060f, 1)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)

    let atlas
    try {
      atlas = buildAtlas()
    } catch {
      finish()
      return
    }

    const stars = makeStars()
    scene.add(stars)

    const flower = makeFlower(atlas)
    const stem = makeStem(atlas)
    const floaters = makeFloaters(atlas)
    scene.add(stem.points)
    scene.add(flower.points)
    scene.add(floaters.points)

    const STEM_BASE = -1.95
    const STEM_HEIGHT = 2.35

    const resize = () => {
      const w = root.clientWidth || window.innerWidth
      const h = root.clientHeight || window.innerHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    const sentencesEl = root.querySelector('[data-sentences]')
    const langsEl = root.querySelector('[data-langs]')
    const clockEl = root.querySelector('.intro__clock')
    const progressEl = root.querySelector('.intro__progress i')
    const phaseEls = {
      bud: root.querySelector('[data-phase="bud"]'),
      stem: root.querySelector('[data-phase="stem"]'),
      bloom: root.querySelector('[data-phase="bloom"]'),
      quote: root.querySelector('[data-phase="quote"]'),
    }
    const quotesEl = root.querySelector('.intro__quotes')
    const endEl = root.querySelector('.intro__end')

    const spawnQuote = () => {
      const phrase = LOVE_PHRASES[Math.floor(Math.random() * LOVE_PHRASES.length)]
      const span = document.createElement('span')
      span.textContent = phrase.text
      span.style.left = `${Math.round(-8 + Math.random() * 88)}%`
      span.style.top = `${Math.round(4 + Math.random() * 78)}%`
      span.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 34)}deg`)
      span.style.setProperty('--size', `${Math.round(2.6 + Math.random() * 6.4)}rem`)
      span.style.setProperty('--dur', `${(1.5 + Math.random() * 0.9).toFixed(2)}s`)
      quotesEl.appendChild(span)
      window.setTimeout(() => span.remove(), 2600)
    }

    // Dev / preview ke liye: `?intro=12` intro ko us second se shuru karta hai,
    // `?intro=12&freeze=1` us frame par rok deta hai.
    let elapsed = 0
    let frozen = false
    try {
      const params = new URLSearchParams(window.location.search)
      const jump = parseFloat(params.get('intro') || '')
      if (Number.isFinite(jump) && jump > 0 && jump < TOTAL_TIME) elapsed = jump
      frozen = params.get('freeze') === '1'
    } catch {
      /* ignore */
    }

    let last = performance.now()
    let quoteTimer = 0
    let lastClock = ''
    let lastPhase = ''

    const posAttr = flower.geometry.attributes.position
    const posArr = posAttr.array
    const floatAttr = floaters.geometry.attributes.position
    const floatArr = floatAttr.array

    const frame = (now) => {
      if (finished) return
      raf = requestAnimationFrame(frame)

      const realDt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (!frozen) elapsed += realDt
      const t = elapsed

      // ---------- stem growth: neeche se upar reveal hota hai ----------
      const stemT = easeInOut(range(PHASE.stem, t))
      stem.points.scale.y = 1
      stem.points.position.y = STEM_BASE
      stem.material.uniforms.uCut.value = stemT * STEM_HEIGHT + 0.05

      // flower sits on top of the stem
      const flowerY = STEM_BASE + STEM_HEIGHT * stemT + 0.1
      flower.points.position.y = flowerY
      floaters.points.position.y = flowerY

      // ---------- converge: cloud → bud ----------
      const conv = easeOut(range(PHASE.converge, t))

      // ---------- bloom ----------
      const bloomP = range(PHASE.bloom, t)

      for (let i = 0; i < flower.count; i += 1) {
        const i3 = i * 3
        const d = flower.delays[i]
        const raw = clamp01((bloomP - d) / Math.max(0.05, 1 - d))
        const o = easeInOut(raw)

        const bx = flower.bud[i3] + (flower.bloom[i3] - flower.bud[i3]) * o
        const by = flower.bud[i3 + 1] + (flower.bloom[i3 + 1] - flower.bud[i3 + 1]) * o
        const bz = flower.bud[i3 + 2] + (flower.bloom[i3 + 2] - flower.bud[i3 + 2]) * o

        posArr[i3] = flower.scatter[i3] + (bx - flower.scatter[i3]) * conv
        posArr[i3 + 1] = flower.scatter[i3 + 1] + (by - flower.scatter[i3 + 1]) * conv
        posArr[i3 + 2] = flower.scatter[i3 + 2] + (bz - flower.scatter[i3 + 2]) * conv
      }
      posAttr.needsUpdate = true

      // ---------- floating words around the bud ----------
      const suck = easeInOut(range([PHASE.bloom[0], PHASE.bloom[0] + 1.6], t))
      const floatAlpha = (0.35 + 0.65 * range([0.2, 1.6], t)) * (1 - range([PHASE.bloom[0] + 1.0, PHASE.bloom[0] + 1.9], t))
      const rf = lerp(1, 0.08, suck)
      for (let i = 0; i < floaters.count; i += 1) {
        const i3 = i * 3
        const ph = floaters.phases[i]
        floatArr[i3] = floaters.base[i3] * rf + Math.sin(t * 0.7 + ph) * 0.07
        floatArr[i3 + 1] = floaters.base[i3 + 1] + Math.sin(t * 0.9 + ph * 1.7) * 0.09 - 0.55
        floatArr[i3 + 2] = floaters.base[i3 + 2] * rf + Math.cos(t * 0.6 + ph) * 0.07
      }
      floatAttr.needsUpdate = true
      floaters.material.uniforms.uOpacity.value = floatAlpha

      // ---------- camera ----------
      const openT = easeInOut(range([PHASE.bloom[0], 13.0], t))
      camera.fov = 40
      camera.updateProjectionMatrix()
      // bud close-up se shuru, bloom par door hoke poora flower frame me
      const tanHalf = Math.tan((camera.fov * Math.PI) / 360)
      const budZ = Math.max(3.3, 0.45 / (tanHalf * camera.aspect))
      const bloomZ = Math.max(5.8, 1.95 / (tanHalf * camera.aspect))
      const camZ = lerp(budZ, bloomZ, openT)
      const lookY = flowerY + lerp(0.55, 0.72, openT)
      const camX = Math.sin(t * 0.22) * 0.7
      const camY = lookY + lerp(0.18, 0.75, openT)
      camera.position.set(camX, camY, camZ)
      camera.lookAt(0, lookY, 0)

      flower.points.rotation.y = 0.16 + t * 0.12
      stem.points.rotation.y = flower.points.rotation.y
      floaters.points.rotation.y = flower.points.rotation.y
      stars.rotation.y = t * 0.006

      // ---------- opacity dips during quotes, fades at the very end ----------
      const quoteOn = t > PHASE.quote[0] && t < PHASE.quote[1]
      let dim = 1
      if (quoteOn) {
        const wave = Math.sin(range(PHASE.quote, t) * Math.PI)
        dim = 1 - 0.58 * wave
      }
      const endFade = 1 - range([TOTAL_TIME - 0.7, TOTAL_TIME], t)
      flower.material.uniforms.uOpacity.value = dim * endFade
      stem.material.uniforms.uOpacity.value = (0.85 * dim + 0.15) * endFade

      // ---------- HUD ----------
      const sent = Math.round(lerp(0, TOTAL_POINTS, easeOut(range([0.2, 5.4], t))))
      sentencesEl.textContent = sent.toLocaleString('en-US')
      const langCount = Math.round(lerp(0, LOVE_PHRASES.length, easeOut(range([0.4, 3.6], t))))
      langsEl.textContent = String(langCount)

      const secs = Math.min(TOTAL_TIME, t)
      const clock = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(Math.floor(secs % 60)).padStart(2, '0')}`
      if (clock !== lastClock) {
        clockEl.textContent = clock
        lastClock = clock
      }
      progressEl.style.transform = `scaleX(${clamp01(t / TOTAL_TIME)})`

      let phase = 'bud'
      if (t >= PHASE.quote[0]) phase = 'quote'
      else if (t >= PHASE.bloom[0]) phase = 'bloom'
      else if (t >= PHASE.stem[0]) phase = 'stem'
      if (phase !== lastPhase) {
        lastPhase = phase
        Object.keys(phaseEls).forEach((key) => phaseEls[key].classList.toggle('on', key === phase))
      }

      // ---------- quote phase ----------
      if (t >= PHASE.quote[0] - 0.4 && t <= PHASE.quote[1]) {
        quoteTimer -= realDt
        if (quoteTimer <= 0) {
          spawnQuote()
          quoteTimer = 0.22 + Math.random() * 0.22
        }
      }

      // ---------- end caption (reel wali lines) ----------
      endEl.style.opacity = String(range([TOTAL_TIME - 5.4, TOTAL_TIME - 3.8], t))

      renderer.render(scene, camera)

      if (t >= TOTAL_TIME) finish()
    }

    cleanupScene = () => {
      window.removeEventListener('resize', resize)
      window.clearTimeout(quoteTimer)
      flower.geometry.dispose()
      flower.material.dispose()
      stem.points.geometry.dispose()
      stem.material.dispose()
      floaters.geometry.dispose()
      floaters.material.dispose()
      stars.geometry.dispose()
      if (stars.material.map) stars.material.map.dispose()
      stars.material.dispose()
      atlas.dispose()
    }

    raf = requestAnimationFrame(frame)
  }

  // canvas ko layout milne ke baad start karo
  requestAnimationFrame(() => start())
}
