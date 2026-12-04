import * as THREE from 'three'

/* warm accent palette for the light theme */
const MOODS = [0xb4666f, 0xb08a52, 0x8fa79b, 0xc98d84, 0xb08a52, 0x8fa79b]

function radialTexture(stops) {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  stops.forEach(([offset, color]) => g.addColorStop(offset, color))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createScene(canvas) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const compact = window.innerWidth < 720

  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !compact, alpha: true })
  } catch (error) {
    console.warn('[scene] WebGL unavailable, using static gradient', error)
    return { setMode() {}, setMood() {}, setScroll() {}, destroy() {} }
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.4 : 1.75))
  renderer.setClearColor(0xfbf5ec, 0)

  const scene = new THREE.Scene()

  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 220)
  camera.position.set(0, 1.1, 12)

  /* ---------- floating warm dust ---------- */
  const count = compact ? 420 : 900
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)

  const rose = new THREE.Color(0xb4666f)
  const gold = new THREE.Color(0xb08a52)
  const sage = new THREE.Color(0x8fa79b)
  const mixed = new THREE.Color()

  for (let i = 0; i < count; i += 1) {
    const radius = 6 + Math.random() * 42
    const angle = Math.random() * Math.PI * 2
    positions[i * 3] = Math.cos(angle) * radius
    positions[i * 3 + 1] = (Math.random() - 0.35) * 28
    positions[i * 3 + 2] = Math.sin(angle) * radius - 18

    const roll = Math.random()
    if (roll > 0.86) mixed.copy(sage)
    else if (roll > 0.56) mixed.copy(gold)
    else mixed.copy(rose)

    colors[i * 3] = mixed.r
    colors[i * 3 + 1] = mixed.g
    colors[i * 3 + 2] = mixed.b
  }

  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  dustGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  const dustMat = new THREE.PointsMaterial({
    size: compact ? 0.3 : 0.22,
    map: radialTexture([
      [0, 'rgba(255,255,255,1)'],
      [0.5, 'rgba(255,255,255,0.6)'],
      [1, 'rgba(255,255,255,0)'],
    ]),
    vertexColors: true,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    sizeAttenuation: true,
  })

  const dust = new THREE.Points(dustGeo, dustMat)
  scene.add(dust)

  /* ---------- celestial ornament ---------- */
  const ornament = new THREE.Group()
  ornament.position.set(0, 1.85, -1)

  const goldMat = (opacity) =>
    new THREE.MeshBasicMaterial({ color: 0xb08a52, transparent: true, opacity, depthWrite: false })

  const ringSpecs = [
    { radius: 2.3, tilt: 1.25, opacity: 0.42, speed: 0.16 },
    { radius: 2.85, tilt: 1.52, opacity: 0.28, speed: -0.12 },
    { radius: 3.5, tilt: 1.1, opacity: 0.18, speed: 0.08 },
  ]

  const rings = []
  ringSpecs.forEach((spec) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(spec.radius, 0.0075, 6, 220), goldMat(spec.opacity))
    ring.rotation.x = spec.tilt
    ring.rotation.y = spec.tilt * 0.4
    ornament.add(ring)
    rings.push({ mesh: ring, speed: spec.speed })
  })

  const outer = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.004, 6, 240), goldMat(0.1))
  outer.rotation.x = 1.42
  outer.rotation.y = 0.35
  ornament.add(outer)

  const coreMat = new THREE.MeshBasicMaterial({ color: 0xb4666f, transparent: true, opacity: 0.5 })
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 32), coreMat)
  ornament.add(core)

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(7.5, 7.5),
    new THREE.MeshBasicMaterial({
      map: radialTexture([
        [0, 'rgba(231,195,193,0.55)'],
        [0.35, 'rgba(220,195,156,0.25)'],
        [1, 'rgba(220,195,156,0)'],
      ]),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  )
  halo.position.z = -0.6
  ornament.add(halo)

  scene.add(ornament)

  /* ---------- state ---------- */
  const state = {
    mode: 'vault',
    mood: 0,
    targetMood: 0,
    pointerX: 0,
    pointerY: 0,
    scroll: 0,
    ornamentScale: 1,
    running: true,
  }

  const palette = new THREE.Color(MOODS[0])
  const target = new THREE.Color(MOODS[0])

  function resize() {
    const width = window.innerWidth
    const height = window.innerHeight
    renderer.setSize(width, height, false)
    camera.aspect = width / Math.max(1, height)
    camera.updateProjectionMatrix()
    if (reduceMotion) render()
  }

  function render() {
    renderer.render(scene, camera)
  }

  let lastPaint = 0

  function frame(now = performance.now()) {
    if (!state.running) return
    requestAnimationFrame(frame)

    /* the dust drifts slowly — 30fps leaves the GPU free for scrolling */
    if (now - lastPaint < 32) return
    lastPaint = now

    const t = now * 0.001

    ornament.rotation.y = t * 0.05
    ornament.position.y = 1.85 + Math.sin(t * 0.5) * 0.1
    rings.forEach((ring, index) => {
      ring.mesh.rotation.z = t * ring.speed + index
    })
    outer.rotation.z = -t * 0.04
    core.rotation.y = t * 0.2
    halo.scale.setScalar(1 + Math.sin(t * 0.7) * 0.04)

    dust.rotation.y = t * 0.008
    dust.rotation.x = state.scroll * 0.35
    dust.position.y = Math.sin(t * 0.22) * 0.4

    state.mood += (state.targetMood - state.mood) * 0.035
    const from = MOODS[Math.floor(state.mood) % MOODS.length]
    const to = MOODS[Math.ceil(state.mood) % MOODS.length]
    target.set(from).lerp(new THREE.Color(to), state.mood % 1)
    palette.lerp(target, 0.05)
    coreMat.color.copy(palette)

    const wanted = state.mode === 'vault' || state.targetMood === 0 ? 1 : 0.001
    state.ornamentScale += (wanted - state.ornamentScale) * 0.07
    ornament.scale.setScalar(state.ornamentScale)

    const depth = (state.mode === 'vault' ? 11.5 : 13.5) + state.scroll * 3
    camera.position.x += (state.pointerX * 0.9 - camera.position.x) * 0.025
    camera.position.y += (1.1 + state.pointerY * 0.5 - camera.position.y) * 0.025
    camera.position.z += (depth - camera.position.z) * 0.02
    camera.lookAt(0, 0.15, 0)

    render()
  }

  const onPointer = (event) => {
    state.pointerX = (event.clientX / window.innerWidth) * 2 - 1
    state.pointerY = (event.clientY / window.innerHeight) * 2 - 1
  }

  const onVisibility = () => {
    if (document.hidden) {
      state.running = false
    } else if (!reduceMotion && !state.running) {
      state.running = true
      requestAnimationFrame(frame)
    }
  }

  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', onPointer, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  resize()

  if (reduceMotion) render()
  else requestAnimationFrame(frame)

  return {
    setMode(mode) {
      state.mode = mode
    },
    setMood(index) {
      state.targetMood = Math.max(0, Math.min(MOODS.length - 1, index))
    },
    setScroll(progress) {
      state.scroll = Math.max(0, Math.min(1, progress))
    },
    destroy() {
      state.running = false
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', onVisibility)
      renderer.dispose()
    },
  }
}
