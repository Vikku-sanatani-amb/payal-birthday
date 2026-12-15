/**
 * Intro: "I love you" 22,186 baar, 117 languages me — ek 3D rose.
 * Timeline (25s + idle):
 *   0–10s  words dot me samaa ke pink flower upar + green stem neeche grow
 *   10–15s ek petal par zoom (English "I love you" + Hindi)
 *   15–22s zoom out
 *   22s+   flower rotate hota rehta hai jab tak user tap na kare
 * Har page load / refresh par chalti hai.
 */
import * as THREE from 'three'
import { LOVE_PHRASES } from './languages.js'

const TOTAL_POINTS = 22186
const STEM_POINTS = 1050
const PETAL_POINTS = TOTAL_POINTS - STEM_POINTS
const FLOATER_POINTS = 420

const COLS = 11
const ROWS = 11
const CELL = 192

const STEM_HEIGHT = 2.3

const TOTAL_TIME = 25
const PHASE = {
  converge: [0, 1.8],
  grow: [1.8, 10.0],
  zoomIn: [10.0, 15.0],
  zoomOut: [15.0, 22.0],
  idle: [22.0, Infinity],
}

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const lerp = (a, b, t) => a + (b - a) * t
const range = ([a, b], t) => clamp01((t - a) / (b - a))
const smooth = (t) => {
  const x = clamp01(t)
  return x * x * (3 - 2 * x)
}
const smoother = (t) => {
  const x = clamp01(t)
  return x * x * x * (x * (x * 6 - 15) + 10)
}
const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3)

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
    ctx.font = `600 ${size}px "Segoe UI", "Noto Sans", "Nirmala UI", "Arial Unicode MS", sans-serif`
    const w = ctx.measureText(item.text).width
    if (w > maxW) {
      size = size * (maxW / w)
      ctx.font = `600 ${size}px "Segoe UI", "Noto Sans", "Nirmala UI", "Arial Unicode MS", sans-serif`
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

/* ---------- flower particle material: poora morph GPU par (JS loop nahi) ---------- */
function flowerMaterial(atlas) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uAtlas: { value: atlas },
      uCols: { value: COLS },
      uRows: { value: ROWS },
      uOpacity: { value: 1 },
      uConv: { value: 0 },
      uBloom: { value: 0 },
      uScale: { value: 1 },
    },
    vertexShader: `
      attribute vec3 aScatter;
      attribute vec3 aBud;
      attribute vec3 aBloom;
      attribute vec2 aCell;
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aDelay;
      uniform float uConv;
      uniform float uBloom;
      uniform float uScale;
      varying vec2 vCell;
      varying vec3 vColor;
      void main() {
        vCell = aCell;
        vColor = aColor;
        float r = clamp((uBloom - aDelay) / max(0.05, 1.0 - aDelay), 0.0, 1.0);
        float o = r * r * (3.0 - 2.0 * r);
        vec3 grown = mix(aBud, aBloom, o) * uScale;
        vec3 p = mix(aScatter, grown, uConv);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = min(38.0, aSize * (150.0 / max(0.001, -mv.z)));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D uAtlas;
      uniform float uCols;
      uniform float uRows;
      uniform float uOpacity;
      varying vec2 vCell;
      varying vec3 vColor;
      void main() {
        vec2 uv = vec2((vCell.x + gl_PointCoord.x) / uCols, 1.0 - (vCell.y + gl_PointCoord.y) / uRows);
        float a = texture2D(uAtlas, uv).a;
        if (a < 0.14) discard;
        gl_FragColor = vec4(vColor, a * uOpacity);
      }
    `,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NormalBlending,
  })
}

/* ---------- stem/leaf material: top se neeche reveal (uCut) ---------- */
function stemMaterial(atlas) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uAtlas: { value: atlas },
      uCols: { value: COLS },
      uRows: { value: ROWS },
      uOpacity: { value: 1 },
      uCut: { value: 1.0 },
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
        gl_PointSize = min(30.0, aSize * (150.0 / max(0.001, -mv.z)));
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
        if (vLocalY < uCut) discard;
        vec2 uv = vec2((vCell.x + gl_PointCoord.x) / uCols, 1.0 - (vCell.y + gl_PointCoord.y) / uRows);
        float a = texture2D(uAtlas, uv).a;
        if (a < 0.14) discard;
        gl_FragColor = vec4(vColor, a * uOpacity);
      }
    `,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NormalBlending,
  })
}

/* ---------- rose geometry ---------- */
const PETAL_COUNT = 28

function buildPetals() {
  const petals = []
  const golden = 2.399963
  for (let i = 0; i < PETAL_COUNT; i += 1) {
    const f = i / (PETAL_COUNT - 1)
    const jitter = (Math.random() - 0.5) * 0.08
    const jitterLen = (Math.random() - 0.5) * 0.1
    const droop = f > 0.72 ? (f - 0.72) / 0.28 : 0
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
    const rc = Math.max(0.06, r)
    const angle = p.theta + xl / rc
    const rr = rc * (1 + 0.05 * v * v)
    out[0] = rr * Math.cos(angle)
    out[1] = y + v * v * w * 0.05
    out[2] = rr * Math.sin(angle)
    return
  }

  const cupR = -st.cup * v * v * w * 0.55
  const rr = Math.max(0.015, r + cupR)
  const yy = y + v * v * w * 0.14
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
    const lightChance = 0.16 + (1 - p.open) * 0.4
    const idx = Math.random() < lightChance ? Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 4)
    return tintPalette[idx]
  })

  const weights = petals.map((p) => p.bloom.len * p.bloom.width)
  const weightSum = weights.reduce((a, b) => a + b, 0)
  const quotas = weights.map((w) => Math.round((w / weightSum) * count))

  const point = [0, 0, 0]
  const phraseCount = LOVE_PHRASES.length
  const rim = [1.0, 0.86, 0.95]
  let i = 0

  for (let pi = petals.length - 1; pi >= 0; pi -= 1) {
    const p = petals[pi]
    const quota = quotas[pi]
    for (let k = 0; k < quota && i < count; k += 1) {
      const u = Math.pow(Math.random(), 0.9)
      let v = Math.random() * 2 - 1
      if (Math.random() < 0.3) v = Math.sign(v || 1) * (0.84 + Math.random() * 0.16)

      petalPoint(p, u, v, p.bud, point)
      bud[i * 3] = point[0]
      bud[i * 3 + 1] = point[1]
      bud[i * 3 + 2] = point[2]

      petalPoint(p, u, v, p.bloom, point)
      bloom[i * 3] = point[0]
      bloom[i * 3 + 1] = point[1]
      bloom[i * 3 + 2] = point[2]

      // pehle phase me words screen ke aas-paas cloud me hote hain, phir dot me samaa jate hain
      const theta = Math.random() * Math.PI * 2
      const radius = 1.5 + Math.pow(Math.random(), 0.7) * 3.6
      const sy = (Math.random() - 0.5) * 4.6
      scatter[i * 3] = Math.cos(theta) * radius
      scatter[i * 3 + 1] = sy
      scatter[i * 3 + 2] = Math.sin(theta) * radius * 0.55 - 0.6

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

      sizes[i] = 0.62 + Math.random() * 0.62 + edge * 0.28

      // bloom: neeche/andar se upar/bahar ki taraf khilta hai
      const hNorm = clamp01(bloom[i * 3 + 1] / 1.5)
      delays[i] = clamp01(0.06 + hNorm * 0.42 + Math.random() * 0.2)
      i += 1
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3))
  geometry.setAttribute('aBud', new THREE.BufferAttribute(bud, 3))
  geometry.setAttribute('aBloom', new THREE.BufferAttribute(bloom, 3))
  geometry.setAttribute('aCell', new THREE.BufferAttribute(cells, 2))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geometry.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1))

  const material = flowerMaterial(atlas)
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false

  return { points, material, petals }
}

/* ---------- stem: top (y=0, dot) se neeche grow ---------- */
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
  const height = STEM_HEIGHT

  const stemX = (t) => Math.sin(t * Math.PI * 1.1) * 0.15
  const stemZ = (t) => Math.sin(t * Math.PI * 2.2) * 0.06

  // t: 0 = top (dot), 1 = bottom. Leaves angle: 0 = right, PI = left; positive = neeche latakta
  const leaves = [
    { t: 0.24, angle: 0.42, len: 0.62, width: 0.29 },
    { t: 0.47, angle: Math.PI - 0.3, len: 0.52, width: 0.27 },
    { t: 0.7, angle: Math.PI + 0.5, len: 0.72, width: 0.32 },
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
      y = -t * height
      const radius = 0.058 * (1 - 0.38 * (1 - t))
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
      const baseX = stemX(leaf.t)
      const baseY = -leaf.t * height
      const baseZ = stemZ(leaf.t)
      x = baseX + along * ca - b * hw * sa * 0.45
      y = baseY - along * sa + b * hw * ca * 0.3
      z = baseZ + 0.05 + Math.sin(a * Math.PI) * 0.07 + b * hw * 0.15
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
    sizes[i] = 0.42 + Math.random() * 0.46
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aCell', new THREE.BufferAttribute(cells, 2))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

  const material = stemMaterial(atlas)
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false

  return { points, material }
}

/* words ka cloud jo dot me samaa jata hai */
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
    const r = 1.1 + Math.pow(Math.random(), 0.7) * 2.6
    base[i * 3] = Math.cos(a) * r
    base[i * 3 + 1] = (Math.random() - 0.5) * 3.2
    base[i * 3 + 2] = Math.sin(a) * r * 0.6 - 0.4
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
    sizes[i] = 0.5 + Math.random() * 0.55
    phases[i] = Math.random() * Math.PI * 2
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aCell', new THREE.BufferAttribute(cells, 2))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

  const material = flowerMaterial(atlas)
  material.uniforms.uConv.value = 1
  material.uniforms.uBloom.value = 1
  material.uniforms.uScale.value = 1
  geometry.setAttribute('aScatter', geometry.attributes.position)
  geometry.setAttribute('aBud', geometry.attributes.position)
  geometry.setAttribute('aBloom', geometry.attributes.position)
  geometry.setAttribute('aDelay', new THREE.BufferAttribute(new Float32Array(count), 1))

  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false

  return { points, material, base, positions, phases, count, geometry, attr: geometry.attributes.position }
}

function makeStars() {
  const count = 260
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
    opacity: 0.7,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  return new THREE.Points(geometry, material)
}

function makeDot() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.22, 'rgba(255,170,215,0.95)')
  grad.addColorStop(0.5, 'rgba(255,95,162,0.42)')
  grad.addColorStop(1, 'rgba(255,95,162,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(canvas)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.setScalar(0.5)
  return sprite
}

/* zoom wale petal par likha text (crisp, readable) */
function makeHeroText(text, widthWorld, opts = {}) {
  const W = 1024
  const H = opts.h || 256
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  let size = H * (opts.sizeFactor || 0.56)
  const font = (s) => `700 ${s}px "Segoe UI", "Noto Sans", "Nirmala UI", "Arial Unicode MS", sans-serif`
  ctx.font = font(size)
  const w = ctx.measureText(text).width
  const maxW = W * 0.9
  if (w > maxW) {
    size = size * (maxW / w)
    ctx.font = font(size)
  }

  ctx.shadowColor = 'rgba(70, 0, 35, 0.95)'
  ctx.shadowBlur = 26
  ctx.fillStyle = '#ffffff'
  ctx.fillText(text, W / 2, H / 2)
  ctx.shadowBlur = 10
  ctx.fillText(text, W / 2, H / 2)

  const tex = new THREE.CanvasTexture(canvas)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = false
  tex.colorSpace = THREE.SRGBColorSpace

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity: 0,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(widthWorld, (widthWorld * H) / W, 1)
  return sprite
}

export function mountIntro(onDone) {
  const root = document.createElement('div')
  root.id = 'intro'
  root.className = 'intro'
  root.innerHTML = `
    <canvas class="intro__canvas"></canvas>
    <div class="intro__hud">
      <div class="intro__stat"><span>sentences</span><b data-sentences>0</b><i>/ 22,186</i></div>
      <div class="intro__stat"><span>languages</span><b data-langs>0</b><i>/ ${LOVE_PHRASES.length}</i></div>
    </div>
    <div class="intro__clock">00:00</div>
    <div class="intro__progress"><i></i></div>
    <div class="intro__tap" aria-hidden="true">tap anywhere to continue</div>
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
    }, 650)
  }

  root.querySelector('[data-skip]').addEventListener('click', (e) => {
    e.stopPropagation()
    finish()
  })

  let started = false

  const start = () => {
    if (started || finished) return
    started = true

    const canvas = root.querySelector('.intro__canvas')
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      finish()
      return
    }
    renderer.setClearColor(0x05060f, 1)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 100)
    const tanHalf = () => Math.tan((camera.fov * Math.PI) / 360)

    let atlas
    try {
      atlas = buildAtlas()
    } catch {
      finish()
      return
    }

    const stars = makeStars()
    scene.add(stars)

    const dot = makeDot()
    scene.add(dot)

    const flower = makeFlower(atlas)
    const stem = makeStem(atlas)
    const floaters = makeFloaters(atlas)

    const flowerGroup = new THREE.Group()
    flowerGroup.add(flower.points)
    scene.add(flowerGroup)
    scene.add(stem.points)
    scene.add(floaters.points)

    // ---------- hero petal: English "I love you" + Hindi ----------
    const heroPetal = flower.petals[Math.round(0.86 * (flower.petals.length - 1))]
    const heroLocal = [0, 0, 0]
    petalPoint(heroPetal, 0.56, 0, heroPetal.bloom, heroLocal)
    // petal ke bahar ki taraf thoda offset
    const hN = Math.hypot(heroLocal[0], 0.3, heroLocal[2]) || 1
    const heroPos = [
      heroLocal[0],
      heroLocal[1],
      heroLocal[2],
    ]
    const HERO_LIFT = 0.045
    const enIdx = LOVE_PHRASES.findIndex((p) => p.lang === 'English')
    const hiIdx = LOVE_PHRASES.findIndex((p) => p.lang === 'Hindi')
    const enText = LOVE_PHRASES[enIdx >= 0 ? enIdx : 0].text
    const hiText = LOVE_PHRASES[hiIdx >= 0 ? hiIdx : 1].text
    const heroEn = makeHeroText(enText, 0.74, { h: 256, sizeFactor: 0.56 })
    const heroHi = makeHeroText(hiText, 0.78, { h: 256, sizeFactor: 0.5 })
    heroEn.position.set(heroPos[0] + (heroPos[0] / hN) * HERO_LIFT, heroPos[1] + 0.16, heroPos[2] + (heroPos[2] / hN) * HERO_LIFT + 0.02)
    heroHi.position.set(heroPos[0] + (heroPos[0] / hN) * HERO_LIFT, heroPos[1] - 0.04, heroPos[2] + (heroPos[2] / hN) * HERO_LIFT + 0.02)
    flowerGroup.add(heroEn)
    flowerGroup.add(heroHi)

    const ROT_LOCK = -heroPetal.theta + 0.1
    const ROT_START = ROT_LOCK - 0.85

    // hero point world position jab rotation lock ho
    const cosL = Math.cos(ROT_LOCK)
    const sinL = Math.sin(ROT_LOCK)
    const heroWorld = new THREE.Vector3(
      heroPos[0] * cosL + heroPos[2] * sinL,
      heroPos[1],
      -heroPos[0] * sinL + heroPos[2] * cosL,
    )

    const resize = () => {
      const w = root.clientWidth || window.innerWidth
      const h = root.clientHeight || window.innerHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()

    const sentencesEl = root.querySelector('[data-sentences]')
    const langsEl = root.querySelector('[data-langs]')
    const clockEl = root.querySelector('.intro__clock')
    const progressEl = root.querySelector('.intro__progress i')
    const tapEl = root.querySelector('.intro__tap')

    // Dev / preview ke liye: `?intro=12` intro ko us second se shuru karta hai,
    // `?intro=12&freeze=1` us frame par rok deta hai.
    let elapsed = 0
    let frozen = false
    try {
      const params = new URLSearchParams(window.location.search)
      const jump = parseFloat(params.get('intro') || '')
      if (Number.isFinite(jump) && jump > 0 && jump < 60) elapsed = jump
      frozen = params.get('freeze') === '1'
    } catch {
      /* ignore */
    }

    // tap anywhere (idle rotation ke baad) → intro band
    const onTap = () => {
      if (elapsed >= PHASE.idle[0] - 0.3) finish()
    }
    root.addEventListener('pointerdown', onTap)

    let last = performance.now()
    let lastSent = -1
    let lastLangs = -1
    let lastClock = ''
    let tapShown = false

    const camPos = new THREE.Vector3()
    const camLook = new THREE.Vector3()
    const zoomPos = new THREE.Vector3()
    const zoomLook = new THREE.Vector3()
    const fullLook = new THREE.Vector3(0, -0.34, 0)

    // zoom view: petal ke saamne se, text ke hisaab se distance (portrait/landscape dono me fit)
    const outN = new THREE.Vector3(heroWorld.x, heroWorld.y * 0.35 + 0.22, heroWorld.z).normalize()
    zoomLook.copy(heroWorld).addScaledVector(outN, 0.02)
    zoomLook.y += 0.06

    const posArr = floaters.positions
    const floatAttr = floaters.attr

    const frame = (now) => {
      if (finished) return
      raf = requestAnimationFrame(frame)

      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!frozen) elapsed += dt
      const t = elapsed

      // ---------- converge: cloud → dot ----------
      const conv = smoother(range(PHASE.converge, t))
      flower.material.uniforms.uConv.value = conv

      // floaters dot me samaa jate hain
      const suck = smoother(range([0.15, PHASE.converge[1] + 0.05], t))
      const floatAlpha = range([0, 0.35], t) * (1 - range([PHASE.converge[1] - 0.55, PHASE.converge[1] + 0.15], t))
      if (floatAlpha > 0.002) {
        const rf = lerp(1, 0.02, suck)
        const swirl = suck * 2.6
        const cs = Math.cos(swirl)
        const sn = Math.sin(swirl)
        for (let i = 0; i < floaters.count; i += 1) {
          const i3 = i * 3
          const bx = floaters.base[i3] * rf
          const by = floaters.base[i3 + 1] * rf
          const bz = floaters.base[i3 + 2] * rf
          posArr[i3] = bx * cs - bz * sn
          posArr[i3 + 1] = by + Math.sin(t * 1.1 + floaters.phases[i]) * 0.06 * (1 - suck)
          posArr[i3 + 2] = bx * sn + bz * cs
        }
        floatAttr.needsUpdate = true
      }
      floaters.material.uniforms.uOpacity.value = floatAlpha

      // ---------- grow: 10s tak pink upar, green neeche ----------
      const growT = range(PHASE.grow, t)
      const scaleGrow = easeOut(clamp01(growT / 0.45))
      flower.material.uniforms.uScale.value = Math.max(0.002, scaleGrow)
      flower.material.uniforms.uBloom.value = smoother(range([0.08, 1.0], growT))

      const stemT = smoother(range([0.02, 0.92], growT))
      stem.material.uniforms.uCut.value = -stemT * STEM_HEIGHT - 0.03
      stem.material.uniforms.uOpacity.value = 1

      // flower rotation: grow ke saath hero petal front par aata hai
      let rot
      if (t < PHASE.grow[1]) {
        rot = lerp(ROT_START, ROT_LOCK, smoother(clamp01(t / PHASE.grow[1])))
      } else if (t < PHASE.zoomOut[0]) {
        rot = ROT_LOCK
      } else if (t < PHASE.idle[0]) {
        rot = ROT_LOCK + smoother(range(PHASE.zoomOut, t)) * 0.5
      } else {
        rot = ROT_LOCK + 0.5 + (t - PHASE.idle[0]) * 0.32
      }
      flowerGroup.rotation.y = rot
      stem.points.rotation.y = rot
      floaters.points.rotation.y = rot
      stars.rotation.y = t * 0.005

      // ---------- dot glow ----------
      const dotIn = easeOut(range([0, 0.5], t))
      const dotPulse = 1 + 0.1 * Math.sin(t * 3.2)
      const dotOut = 1 - smooth(range([PHASE.grow[0] + 0.3, PHASE.grow[0] + 1.4], t)) * 0.86
      const dotBurst = 0.38 + 0.62 * smooth(range([0.2, PHASE.converge[1] + 0.2], t))
      dot.material.opacity = dotIn * dotOut
      dot.scale.setScalar(0.22 + dotBurst * 0.72 * dotPulse)
      dot.position.set(0, 0.03, 0)

      // ---------- camera ----------
      const aspect = camera.aspect || 1
      const th = tanHalf()
      const fullDist = Math.max(2.15 / th, 1.85 / (th * aspect))
      const nearDist = Math.max(1.1, 0.7 / (th * aspect))
      const zoomDist = Math.max(0.36 / th, 0.5 / (th * aspect))
      zoomPos.copy(heroWorld).addScaledVector(outN, zoomDist)
      const growCam = smoother(clamp01(growT * 1.05))
      const fullPos = camPos.set(0, lerp(0.08, 0.45, growCam), lerp(nearDist, fullDist, growCam))
      const fullTargetY = lerp(0.02, fullLook.y, growCam)

      const inP = smoother(range([PHASE.zoomIn[0], 13.4], t))
      const outP = smoother(range(PHASE.zoomOut, t))
      const zoomAmt = t < PHASE.zoomOut[0] ? inP : 1 - outP

      // full view position thoda background me
      const camX = Math.sin(t * 0.28) * 0.35 * (1 - zoomAmt)
      const basePos = new THREE.Vector3(camX + fullPos.x, fullPos.y, fullPos.z)
      const targetPos = basePos.lerp(zoomPos, zoomAmt)
      camera.position.copy(targetPos)
      camLook.set(0, fullTargetY, 0).lerp(zoomLook, zoomAmt)
      camera.lookAt(camLook)

      // ---------- hero text opacity ----------
      const heroIn = smooth(range([12.5, 13.5], t))
      const heroOut = 1 - smooth(range([PHASE.zoomOut[0] + 0.1, PHASE.zoomOut[0] + 1.8], t))
      const heroOp = heroIn * heroOut
      heroEn.material.opacity = heroOp
      heroHi.material.opacity = heroOp
      heroEn.visible = heroOp > 0.002
      heroHi.visible = heroOp > 0.002

      // zoom par baaki flower halka dim, taaki petal ka text saaf dikhe
      flower.material.uniforms.uOpacity.value = 1 - 0.55 * zoomAmt
      stem.material.uniforms.uOpacity.value = 1 - 0.5 * zoomAmt

      // ---------- HUD (sirf badalne par DOM update) ----------
      const sent = Math.round(lerp(0, TOTAL_POINTS, easeOut(range([0.15, 5.2], t))))
      if (sent !== lastSent) {
        lastSent = sent
        sentencesEl.textContent = sent.toLocaleString('en-US')
      }
      const langCount = Math.round(lerp(0, LOVE_PHRASES.length, easeOut(range([0.3, 3.4], t))))
      if (langCount !== lastLangs) {
        lastLangs = langCount
        langsEl.textContent = String(langCount)
      }
      const shown = Math.min(PHASE.idle[0], t)
      const clock = `${String(Math.floor(shown / 60)).padStart(2, '0')}:${String(Math.floor(shown % 60)).padStart(2, '0')}`
      if (clock !== lastClock) {
        lastClock = clock
        clockEl.textContent = clock
      }
      progressEl.style.transform = `scaleX(${clamp01(shown / PHASE.idle[0])})`

      const tapOn = t >= PHASE.idle[0] - 0.5
      if (tapOn !== tapShown) {
        tapShown = tapOn
        tapEl.classList.toggle('is-on', tapOn)
      }

      renderer.render(scene, camera)
    }

    cleanupScene = () => {
      root.removeEventListener('pointerdown', onTap)
      flower.points.geometry.dispose()
      flower.material.dispose()
      stem.points.geometry.dispose()
      stem.material.dispose()
      floaters.geometry.dispose()
      floaters.material.dispose()
      heroEn.material.map.dispose()
      heroEn.material.dispose()
      heroHi.material.map.dispose()
      heroHi.material.dispose()
      dot.material.map.dispose()
      dot.material.dispose()
      stars.geometry.dispose()
      if (stars.material.map) stars.material.map.dispose()
      stars.material.dispose()
      atlas.dispose()
    }

    raf = requestAnimationFrame(frame)
  }

  requestAnimationFrame(() => start())
}
