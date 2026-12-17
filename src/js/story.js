import { CONFIG } from '../config.js'

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )

const pad = (n) => String(n).padStart(2, '0')

/* ============================================================
   Confetti
   ============================================================ */
function createConfetti() {
  const canvas = document.createElement('canvas')
  canvas.className = 'confetti'
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  const colors = ['#4de1ff', '#ff4d9d', '#8a5cff', '#ffc46b', '#eaf2ff']
  let parts = []
  let raf = 0
  let dpr = 1

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.25 : 2)
    canvas.width = Math.floor(window.innerWidth * dpr)
    canvas.height = Math.floor(window.innerHeight * dpr)
    canvas.style.width = `${window.innerWidth}px`
    canvas.style.height = `${window.innerHeight}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  size()
  window.addEventListener('resize', size)

  function tick() {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    parts = parts.filter((p) => p.life > 0 && p.y < window.innerHeight + 80)

    for (let i = 0; i < parts.length; i += 1) {
      const p = parts[i]
      p.vy += p.g
      p.vx *= 0.995
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vr
      p.life -= 0.006

      const c = Math.cos(p.rot) * dpr
      const s = Math.sin(p.rot) * dpr
      ctx.setTransform(c, s, -s, c, p.x * dpr, p.y * dpr)
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life))
      ctx.fillStyle = p.c
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
    }

    if (parts.length) raf = requestAnimationFrame(tick)
    else raf = 0
  }

  return {
    clear() {
      parts = []
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      try {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      } catch {
        /* ignore */
      }
    },
    burst(x = window.innerWidth / 2, y = window.innerHeight * 0.4, amount = 90, power = 1) {
      if (reduceMotion) return
      for (let i = 0; i < amount; i += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = (2 + Math.random() * 7) * power
        parts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.4,
          g: 0.09 + Math.random() * 0.08,
          life: 1,
          rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 0.34,
          w: 8 + Math.random() * 14,
          h: 12 + Math.random() * 18,
          c: colors[(Math.random() * colors.length) | 0],
        })
      }
      const cap = window.innerWidth < 640 ? 1400 : 3000
      if (parts.length > cap) parts = parts.slice(-cap)
      if (!raf) raf = requestAnimationFrame(tick)
    },
  }
}

/* ============================================================
   Lightbox
   ============================================================ */
function createLightbox() {
  const box = document.createElement('div')
  box.className = 'lightbox'
  box.hidden = true
  box.innerHTML = `
    <button class="lightbox__close" type="button" aria-label="Close">×</button>
    <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Previous">‹</button>
    <div class="lightbox__body"></div>
    <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Next">›</button>
  `
  document.body.appendChild(box)

  const body = box.querySelector('.lightbox__body')
  let list = []
  let index = 0
  let lastFocus = null

  function draw() {
    const item = list[index]
    if (!item) return
    const media =
      item.type === 'video'
        ? `<video src="${esc(item.src)}" controls playsinline poster="${esc(item.poster || '')}"></video>`
        : `<img src="${esc(item.src)}" alt="${esc(item.caption || '')}" />`
    body.innerHTML = `${media}<p class="lightbox__cap">${esc(item.caption || '')}</p>`
  }

  function open(items, startIndex = 0) {
    list = items
    index = startIndex
    lastFocus = document.activeElement
    box.hidden = false
    draw()
    box.querySelector('.lightbox__close').focus()
  }

  function close() {
    box.hidden = true
    body.innerHTML = ''
    lastFocus?.focus?.()
  }

  function move(step) {
    if (!list.length) return
    index = (index + step + list.length) % list.length
    draw()
  }

  box.querySelector('.lightbox__close').addEventListener('click', close)
  box.querySelector('.lightbox__nav--prev').addEventListener('click', () => move(-1))
  box.querySelector('.lightbox__nav--next').addEventListener('click', () => move(1))
  box.addEventListener('click', (event) => {
    if (event.target === box) close()
  })
  document.addEventListener('keydown', (event) => {
    if (box.hidden) return
    if (event.key === 'Escape') close()
    if (event.key === 'ArrowLeft') move(-1)
    if (event.key === 'ArrowRight') move(1)
  })

  return { open }
}

/* ============================================================
   Markup helpers
   ============================================================ */
function mediaMarkup(media, alt) {
  if (!media) return ''
  if (media.type === 'video') {
    return `<video src="${esc(media.src)}" poster="${esc(media.poster || '')}" muted loop playsinline preload="none"></video>`
  }
  const style = [media.position ? `object-position:${media.position}` : '', media.fit ? `object-fit:${media.fit}` : '']
    .filter(Boolean)
    .join(';')
  const fitAttr = media.fit ? ` data-fit="${esc(media.fit)}"` : ''
  return `<img src="${esc(media.src)}" alt="${esc(alt)}" loading="lazy"${fitAttr}${style ? ` style="${style}"` : ''} />`
}

function cakeSvg() {
  const candles = [116, 138, 160, 182, 204]
    .map(
      (x) => `
        <g>
          <rect x="${x - 2.5}" y="78" width="5" height="30" rx="2.5" fill="#f4dfc7" stroke="#dcc0a3" stroke-width="0.6" />
          <path class="smoke" d="M${x - 4} 72 q4 -8 0 -14 q-4 -6 0 -12" stroke="#b9a694" stroke-width="1.4" fill="none" stroke-linecap="round" />
          <ellipse class="flame" cx="${x}" cy="68" rx="5.5" ry="10" fill="url(#flame)" />
        </g>`,
    )
    .join('')

  return `
    <svg viewBox="0 0 320 280" role="img" aria-label="Birthday cake — tap to make a wish">
      <defs>
        <linearGradient id="tierA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f7e7d5" />
          <stop offset="100%" stop-color="#ecd3bd" />
        </linearGradient>
        <linearGradient id="tierB" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fdf3e6" />
          <stop offset="100%" stop-color="#f2ddc9" />
        </linearGradient>
        <linearGradient id="frost" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#dc9aa1" />
          <stop offset="100%" stop-color="#bd6b74" />
        </linearGradient>
        <radialGradient id="flame" cx="50%" cy="70%" r="60%">
          <stop offset="0%" stop-color="#fff6cf" />
          <stop offset="55%" stop-color="#f2c477" />
          <stop offset="100%" stop-color="#d9835f" />
        </radialGradient>
      </defs>

      <ellipse cx="160" cy="246" rx="130" ry="16" fill="#e8d6c2" opacity="0.85" />
      <ellipse cx="160" cy="242" rx="126" ry="14" fill="url(#frost)" opacity="0.22" />

      <rect x="60" y="168" width="200" height="66" rx="10" fill="url(#tierA)" stroke="#d9bda2" />
      <path d="M60 186 q20 16 40 0 q20 16 40 0 q20 16 40 0 q20 16 40 0 q20 16 40 0 v-24 h-200z" fill="#b4666f" opacity="0.16" />

      <rect x="86" y="120" width="148" height="52" rx="9" fill="url(#tierB)" stroke="#d9bda2" />
      <path d="M86 134 q18 14 37 0 q18 14 37 0 q18 14 37 0 q18 14 37 0 v-20 h-148z" fill="#b08a52" opacity="0.2" />

      <circle cx="120" cy="196" r="4" fill="#b4666f" opacity="0.85" />
      <circle cx="160" cy="204" r="4" fill="#b08a52" opacity="0.85" />
      <circle cx="200" cy="196" r="4" fill="#8fa79b" opacity="0.85" />
      <circle cx="112" cy="146" r="3" fill="#b08a52" opacity="0.75" />
      <circle cx="208" cy="146" r="3" fill="#b4666f" opacity="0.75" />

      ${candles}
    </svg>
  `
}

function wishCakeSvg() {
  /* Make-A-Wish repo (poornastechtalk) wala cake style, website ke liye SVG me:
     neela ribbon sunehre kinare ke saath, sunehri plate, safed cream,
     top par motiyon ki mala aur 9 candles. */
  const candleFills = ['#f7ead0', '#ecd9ac', '#f6ddd8']

  const spots = []
  for (let i = 0; i < 9; i += 1) {
    const a = (-90 + i * 40) * (Math.PI / 180)
    spots.push({ x: 280 + 88 * Math.cos(a), y: 244 + 17 * Math.sin(a), i })
  }
  spots.sort((a, b) => a.y - b.y)

  const candles = spots
    .map((candle) => {
      const x = candle.x.toFixed(1)
      const y = candle.y.toFixed(1)
      const fill = candleFills[candle.i % 3]
      const dur = (1.15 + (candle.i % 3) * 0.3).toFixed(2)
      const delay = (-candle.i * 0.23).toFixed(2)
      return `
        <g class="candle" data-candle="${candle.i}">
          <circle class="flame-glow" cx="${x}" cy="${Number(candle.y - 66).toFixed(1)}" r="21" fill="url(#mwGlow)" />
          <path class="smoke" d="M${Number(candle.x - 4).toFixed(1)} ${Number(candle.y - 60).toFixed(1)} q5 -9 0 -15 q-5 -6 0 -12" stroke="#b9a694" stroke-width="1.5" fill="none" stroke-linecap="round" />
          <rect x="${Number(candle.x - 5.5).toFixed(1)}" y="${Number(candle.y - 54).toFixed(1)}" width="11" height="54" rx="4" fill="${fill}" stroke="#ddc0a2" stroke-width="0.7" />
          <path d="M${Number(candle.x - 5).toFixed(1)} ${Number(candle.y - 44).toFixed(1)} l10 -7 M${Number(candle.x - 5).toFixed(1)} ${Number(candle.y - 32).toFixed(1)} l10 -7 M${Number(candle.x - 5).toFixed(1)} ${Number(candle.y - 20).toFixed(1)} l10 -7" stroke="#d9b48f" stroke-width="1.6" opacity="0.75" />
          <line x1="${x}" y1="${Number(candle.y - 54).toFixed(1)}" x2="${x}" y2="${Number(candle.y - 59).toFixed(1)}" stroke="#3a2c26" stroke-width="1.3" />
          <ellipse class="flame" cx="${x}" cy="${Number(candle.y - 70).toFixed(1)}" rx="6.5" ry="12" fill="url(#mwFlame)" style="animation-duration:${dur}s;animation-delay:${delay}s" />
          <ellipse class="flame" cx="${x}" cy="${Number(candle.y - 67).toFixed(1)}" rx="2.8" ry="5.5" fill="#fff8d8" style="animation-duration:${dur}s;animation-delay:${delay}s" />
        </g>`
    })
    .join('')

  const dripHeights = [26, 16, 30, 20, 34, 18, 28, 15, 32, 22, 27, 17, 31, 21, 25, 16, 29]
  const bottomDrips = dripHeights
    .map((h, i) => {
      const x = 108 + i * 21
      return `<rect x="${x}" y="342" width="12" height="${h}" rx="6" fill="#fdf9ee" />`
    })
    .join('')

  const topDripHeights = [16, 10, 19, 12, 21, 13, 18, 11, 20, 13, 17, 10, 19]
  const topDrips = topDripHeights
    .map((h, i) => {
      const x = 172 + i * 18
      return `<rect x="${x}" y="252" width="10" height="${h}" rx="5" fill="#fdf9ee" />`
    })
    .join('')

  let ribbonDots = ''
  for (let i = 0; i < 15; i += 1) {
    const x = 118 + i * 23
    const nx = (x - 280) / 190
    const y = 420 + (1 - nx * nx) * 9
    ribbonDots += `<circle cx="${x}" cy="${y.toFixed(1)}" r="2.4" fill="#f8e29e" />`
  }

  let pearlSwag = ''
  for (let i = 0; i <= 24; i += 1) {
    const x = 176 + i * 8.7
    const t = i / 24
    const y = 300 + Math.abs(Math.sin(t * Math.PI * 2)) * -10 + 6 * Math.sin(t * Math.PI)
    pearlSwag += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#f4e3b2" stroke="#c9a556" stroke-width="0.6" />`
  }

  return `
    <svg viewBox="0 0 560 520" role="img" aria-label="Birthday cake with nine lit candles">
      <defs>
        <radialGradient id="mwGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffd9a0" stop-opacity="0.85" />
          <stop offset="55%" stop-color="#ffc478" stop-opacity="0.35" />
          <stop offset="100%" stop-color="#ffc478" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="mwFlame" cx="50%" cy="72%" r="62%">
          <stop offset="0%" stop-color="#fff8d8" />
          <stop offset="60%" stop-color="#f4c979" />
          <stop offset="100%" stop-color="#d9865f" />
        </radialGradient>
        <linearGradient id="mwGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f8e29e" />
          <stop offset="100%" stop-color="#caa353" />
        </linearGradient>
      </defs>

      <ellipse cx="280" cy="470" rx="262" ry="38" fill="#54380f" opacity="0.45" />
      <ellipse cx="280" cy="458" rx="268" ry="42" fill="url(#mwGold)" />
      <path d="M236 448 h88 l12 20 H224 Z" fill="#b98f3e" />
      <ellipse cx="280" cy="446" rx="200" ry="28" fill="#e9d29a" />

      <rect x="92" y="332" width="376" height="118" rx="12" fill="#eee2c8" stroke="#d9c9a4" stroke-width="1" />
      <path d="M92 398 H468 V434 Q280 470 92 434 Z" fill="#141a46" />
      <path d="M92 400 H468" stroke="#d6b260" stroke-width="3" />
      <path d="M98 436 Q280 468 462 436" fill="none" stroke="#d6b260" stroke-width="3" />
      ${ribbonDots}
      <ellipse cx="280" cy="332" rx="188" ry="34" fill="#fdf9ee" stroke="#e7dbc0" />
      ${bottomDrips}
      <ellipse cx="262" cy="330" rx="130" ry="20" fill="#fffdf6" opacity="0.8" />

      <rect x="158" y="244" width="244" height="94" rx="10" fill="#f2e7d0" stroke="#d9c9a4" />
      <ellipse cx="280" cy="244" rx="122" ry="24" fill="#fdf9ee" stroke="#e7dbc0" />
      ${topDrips}
      ${pearlSwag}
      <circle cx="210" cy="322" r="3" fill="#d6b260" opacity="0.8" />
      <circle cx="280" cy="328" r="3" fill="#d6b260" opacity="0.8" />
      <circle cx="350" cy="322" r="3" fill="#d6b260" opacity="0.8" />

      ${candles}
    </svg>`
}

function heroTitle() {
  return `Happy Birthday,<br /><span class="grad">${esc(CONFIG.herName)}</span>`
}

/* ============================================================
   Story
   ============================================================ */
export function mountStory(root, { scene }) {
  const confetti = createConfetti()
  const lightbox = createLightbox()

  const timelineDeck = CONFIG.timeline
    .filter((stop) => stop.media)
    .map((stop) => ({
      type: stop.media.type || 'image',
      src: stop.media.src,
      poster: stop.media.poster,
      caption: `${stop.date} — ${stop.title}`,
    }))

  const wallShots = [
    ...CONFIG.gallery.map((shot) => ({ src: shot.src, caption: shot.caption || '', position: shot.position })),
    ...CONFIG.timeline
      .filter((stop) => stop.media && stop.media.type !== 'video' && !stop.media.fit)
      .map((stop) => ({ src: stop.media.src, caption: `${stop.date} — ${stop.title}`, position: stop.media.position })),
  ].filter((shot, index, all) => all.findIndex((other) => other.src === shot.src) === index)

  const daysSince = (iso) => Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86400000))

  const countersMarkup = CONFIG.counters
    .map(
      (counter) => `<div class="counter reveal reveal--pop">
        <b data-date="${esc(counter.date)}">${daysSince(counter.date)}</b>
        <span>din</span>
        <em>${esc(counter.label)}</em>
      </div>`,
    )
    .join('')

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const nextBirthday = () => {
    const now = new Date()
    let target = new Date(CONFIG.birthday.year, CONFIG.birthday.month - 1, CONFIG.birthday.day)
    if (target - now < 0) target = new Date(now.getFullYear() + 1, CONFIG.birthday.month - 1, CONFIG.birthday.day)
    return Math.max(0, Math.ceil((target - now) / 86400000))
  }

  const wallMarkup = wallShots
    .map(
      (shot, index) => `
        <button class="wall__item reveal reveal--zoom" style="--d:${(index * 0.06).toFixed(2)}s;--pos:${esc(shot.position || 'center')}" type="button" data-wall="${index}" aria-label="Open photo">
          <img src="${esc(shot.src)}" alt="${esc(shot.caption)}" loading="lazy" draggable="false" />
        </button>`,
    )
    .join('')

  const quotesMarkup = CONFIG.quotes
    .map(
      (quote, index) => `
        <p class="quote reveal reveal--up" style="--d:${(index * 0.1).toFixed(2)}s">“${esc(quote)}”</p>
        ${index < CONFIG.quotes.length - 1 ? '<span class="quote__dot" aria-hidden="true">✦</span>' : ''}`,
    )
    .join('')

  const notesMarkup = CONFIG.miniMemories
    .map(
      (memory, index) => `
        <li class="note reveal reveal--tilt" style="--d:${(index * 0.06).toFixed(2)}s">
          <span class="note__num">${String(index + 1).padStart(2, '0')}</span>
          <h3>${esc(memory.title)}</h3>
          <p>${esc(memory.note)}</p>
        </li>`,
    )
    .join('')

  const futureMarkup = CONFIG.future
    .map(
      (wish, index) => `
        <div class="future__card reveal reveal--clip" style="--d:${(index * 0.07).toFixed(2)}s">
          <h3>${esc(wish.title)}</h3>
          <p>${esc(wish.note)}</p>
        </div>`,
    )
    .join('')

  const galleryDeck = CONFIG.gallery.map((shot) => ({
    type: 'image',
    src: shot.src,
    caption: shot.caption || '',
  }))

  if (CONFIG.featureVideo) {
    galleryDeck.push({
      type: 'video',
      src: CONFIG.featureVideo.src,
      poster: CONFIG.featureVideo.poster,
      caption: CONFIG.featureVideo.caption || '',
    })
  }

  const stopsMarkup = CONFIG.timeline
    .map(
      (stop, index) => `
        <article class="stop reveal ${index % 2 === 0 ? 'reveal--left' : 'reveal--right'}" data-deck-index="${index}">
          <div class="stop__card">
            <div class="stop__media">
              ${mediaMarkup(stop.media, stop.title)}
              <button class="stop__zoom" type="button" data-zoom="${index}" aria-label="Open ${esc(stop.title)}"></button>
            </div>
            <div class="stop__body">
              <p class="stop__date">${esc(stop.date)}</p>
              <h3 class="stop__title">${esc(stop.title)}</h3>
              <p class="stop__caption">${esc(stop.caption)}</p>
            </div>
          </div>
        </article>`,
    )
    .join('')

  const ringShots = CONFIG.gallery

  const ringMarkup = ringShots
    .map(
      (shot, index) => `
        <figure class="ring__item" data-ring="${index}" style="--i:${index};--step:${(360 / Math.max(1, ringShots.length)).toFixed(2)}deg;--pos:${esc(shot.position || 'center')}">
          <img src="${esc(shot.src)}" alt="${esc(shot.caption || 'Memory')}" loading="lazy" draggable="false" />
          <figcaption>${esc(shot.caption || '')}</figcaption>
        </figure>`,
    )
    .join('')

  const reasonCrops = ['center 28%', 'center 42%', 'center 58%', 'center 34%', 'center 50%', 'center 38%']

  const reasonsMarkup = CONFIG.reasons
    .map((reason, index) => {
      const shot = reason.image
        ? { src: reason.image, position: reason.position || 'center' }
        : {
            src: wallShots[index % wallShots.length].src,
            position: reasonCrops[index % reasonCrops.length],
          }
      return `
        <article class="reason reveal reveal--tilt" style="--d:${(index * 0.06).toFixed(2)}s">
          <div class="reason__media">
            <img src="${esc(shot.src)}" alt="${esc(reason.title)}" loading="lazy" draggable="false" style="object-position:${shot.position}" />
          </div>
          <div class="reason__body">
            <span class="reason__num">${pad(index + 1)}</span>
            <h3>${esc(reason.title)}</h3>
            <p>${esc(reason.body)}</p>
          </div>
        </article>`
    })
    .join('')

  const cinema = CONFIG.featureVideo
    ? `<div class="cinema reveal reveal--clip"><div class="cinema__frame">
         <video src="${esc(CONFIG.featureVideo.src)}" poster="${esc(CONFIG.featureVideo.poster || '')}" controls preload="none" playsinline></video>
       </div></div>`
    : `<div class="cinema reveal reveal--clip"><div class="cinema__frame">
         <div class="cinema__empty">
           <span class="cinema__glyph" aria-hidden="true">▷</span>
           <p>video slot — add src in config</p>
         </div>
       </div></div>`

  root.innerHTML = `
    <section class="chapter hero" data-mood="0">
      <div class="hero__aura" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="hero__inner">
        <p class="eyebrow reveal reveal--up">// tx 2307 · ${pad(CONFIG.birthday.day)}.${pad(CONFIG.birthday.month)}.${CONFIG.birthday.year}</p>
        <h1 class="hero__title reveal reveal--up" style="--d:0.08s">${heroTitle()}</h1>
        <div class="hero__chips reveal reveal--zoom" style="--d:0.18s">
          <span>${pad(CONFIG.birthday.day)} · ${pad(CONFIG.birthday.month)} · ${CONFIG.birthday.year}</span>
          <span>for ${esc(CONFIG.herName.toLowerCase())}</span>
          <span>scroll ↓</span>
        </div>
        <p class="hero__line reveal reveal--up" style="--d:0.26s">${esc(CONFIG.tagline)}</p>
        <button class="btn-scroll reveal reveal--up" style="--d:0.34s" type="button" data-scroll="story-timeline">enter the story <span aria-hidden="true">↓</span></button>
      </div>
    </section>

    <section class="chapter chapter--full prologue" data-mood="0">
      <div class="wrap prologue__inner">
        <p class="eyebrow reveal reveal--up">prologue</p>
        <p class="prologue__line reveal reveal--up" style="--d:0.1s">${esc(CONFIG.prologue.line)}</p>
        <span class="prologue__rule reveal reveal--zoom" style="--d:0.3s" aria-hidden="true"></span>
        <p class="prologue__sub reveal reveal--up" style="--d:0.4s">${esc(CONFIG.prologue.sub)}</p>
      </div>
    </section>

    <section class="chapter" data-mood="3">
      <div class="wrap">
        <div class="section-head reveal reveal--left">
          <span class="ghost" aria-hidden="true">01</span>
          <p class="eyebrow">humara hisaab</p>
          <h2>Kitne din ho gaye</h2>
          <p>Har din ginti ka hai.</p>
        </div>
        <p class="counters__today reveal reveal--up">aaj · <span data-today>${todayLabel}</span></p>
        <div class="counters">${countersMarkup}</div>
        <div class="bday reveal reveal--up">
          <span class="bday__label">tumhare agle birthday tak</span>
          <b data-bday>${nextBirthday()}</b>
          <span class="bday__unit">din</span>
        </div>
      </div>
    </section>

    <section class="chapter" id="story-timeline" data-mood="1">
      <div class="wrap">
        <div class="section-head reveal reveal--left">
          <span class="ghost" aria-hidden="true">02</span>
          <p class="eyebrow">timeline</p>
          <h2>Hamari kahani</h2>
          <p>Chhoti chhoti dates, badi badi yaadein.</p>
        </div>
        <div class="timeline">${stopsMarkup}</div>
      </div>
    </section>

    <section class="chapter" data-mood="2">
      <div class="wrap">
        <div class="section-head reveal reveal--up">
          <span class="ghost" aria-hidden="true">03</span>
          <p class="eyebrow">photo wall</p>
          <h2>Kuch tasveerein</h2>
          <p>Har photo ke peeche ek din hai.</p>
        </div>
        <div class="wall">${wallMarkup}</div>
      </div>
    </section>

    <section class="strip-band" aria-hidden="true">
      <div class="strip-band__track">
        ${[...wallShots, ...wallShots]
          .map((shot) => `<img src="${esc(shot.src)}" alt="" loading="lazy" style="--pos:${esc(shot.position || 'center')}" />`)
          .join('')}
      </div>
    </section>

    <section class="chapter" data-mood="2">
      <div class="wrap">
        <div class="section-head reveal reveal--up">
          <span class="ghost" aria-hidden="true">04</span>
          <p class="eyebrow">gallery</p>
          <h2>Humari tasveerein</h2>
          <p>Ghumao, dekho, yaad karo.</p>
        </div>
        <div class="ring reveal reveal--zoom" tabindex="0" role="group" aria-label="Photo carousel — drag or use arrow keys">
          <div class="ring__stage">${ringMarkup}</div>
        </div>
        <p class="ring__hint">drag karo · click karke bada dekho</p>
      </div>
    </section>

    <section class="chapter" data-mood="3">
      <div class="wrap">
        <div class="section-head reveal reveal--clip">
          <span class="ghost" aria-hidden="true">05</span>
          <p class="eyebrow">cinema</p>
          <h2>Ek special clip</h2>
        </div>
        ${cinema}
      </div>
    </section>

    <section class="chapter chapter--full quotes" data-mood="5">
      <div class="wrap quotes__inner">${quotesMarkup}</div>
    </section>

    <section class="chapter" data-mood="4">
      <div class="wrap">
        <div class="section-head reveal reveal--zoom">
          <span class="ghost" aria-hidden="true">06</span>
          <p class="eyebrow">six reasons</p>
          <h2>Kyun tum special ho</h2>
          <p>Chhe chhoti chhoti wajah.</p>
        </div>
        <div class="reasons">${reasonsMarkup}</div>
      </div>
    </section>

    <section class="chapter" data-mood="4">
      <div class="wrap">
        <div class="section-head reveal reveal--tilt">
          <span class="ghost" aria-hidden="true">07</span>
          <p class="eyebrow">chhoti yaadein</p>
          <h2>Jo yaad reh gayi</h2>
          <p>Badi baatein bhool jate hain, chhoti yaadein reh jaati hain.</p>
        </div>
        <ul class="notes">${notesMarkup}</ul>
      </div>
    </section>

    <section class="chapter" data-mood="2">
      <div class="wrap">
        <div class="section-head reveal reveal--up">
          <p class="eyebrow">open when</p>
          <h2>Jab mann kare padhna</h2>
          <p>Tap karke kholna.</p>
        </div>
        <div class="open">
          ${CONFIG.openWhen
            .map(
              (card, index) => `
              <button class="open__card reveal reveal--tilt" style="--d:${(index * 0.08).toFixed(2)}s" type="button" aria-expanded="false">
                <span class="open__title">${esc(card.title)}</span>
                <span class="open__note">${esc(card.note)}</span>
                <span class="open__plus" aria-hidden="true">+</span>
              </button>`,
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="chapter" data-mood="5">
      <div class="wrap">
        <div class="section-head reveal reveal--pop">
          <span class="ghost" aria-hidden="true">08</span>
          <p class="eyebrow">wish</p>
          <h2>Ek wish maango</h2>
          <p>Cake ko dabaa kar rakho aur candles bujhao.</p>
        </div>
        <div class="wish reveal reveal--pop">
          <button class="wish__cake" type="button" aria-label="Tap the cake and blow the candles" aria-pressed="false">
            ${wishCakeSvg()}
          </button>
          <div class="wish__text">
            <p class="wish__title">Make a wish</p>
            <p class="wish__note" data-wish-note>Cake ko dabaa kar rakho, wish maango, phir chhodo.</p>
            <div class="wish__meter" role="img" aria-label="Wind meter — dabaa kar rakho to hawa bharegi">
              <i data-wish-meter></i>
            </div>
            <span class="wish__hint">dabaa kar rakho · phir chhod do</span>
          </div>
        </div>
      </div>
    </section>

    <section class="chapter" data-mood="2">
      <div class="wrap">
        <div class="section-head reveal reveal--up">
          <span class="ghost" aria-hidden="true">09</span>
          <p class="eyebrow">letter</p>
          <h2>Tumhare liye</h2>
        </div>
        <article class="letter reveal reveal--paper">
          <p class="letter__text" data-letter></p>
        </article>
      </div>
    </section>

    <section class="chapter" data-mood="0">
      <div class="wrap">
        <div class="section-head reveal reveal--clip">
          <span class="ghost" aria-hidden="true">10</span>
          <p class="eyebrow">aage kya</p>
          <h2>Aage ke liye</h2>
          <p>Ye sab abhi baaki hai.</p>
        </div>
        <div class="future">${futureMarkup}</div>
      </div>
    </section>

    <section class="chapter" data-mood="1">
      <div class="wrap">
        <div class="promise reveal reveal--paper">
          <p class="eyebrow">last · ek sawaal</p>
          <h2 class="promise__title">Next time?</h2>
          <p class="promise__line">Promise yaad hai? Main nahi bhoola.</p>
          <div class="promise__ask">
            <label class="promise__q" for="meet-date">${esc(CONFIG.promise.question)}</label>
            <div class="promise__row">
              <input id="meet-date" class="promise__date" type="date" />
              <button class="btn-scroll" type="button" data-meet>pakka</button>
            </div>
            <p class="promise__thanks" data-meet-thanks hidden></p>
          </div>
        </div>
      </div>
    </section>

    <section class="chapter" data-mood="0">
      <div class="wrap">
        <div class="section-head reveal reveal--up">
          <p class="eyebrow">share</p>
          <h2>Ye site pasand aayi?</h2>
          <p>Apne doston ko bhi ye chhoti si duniya dikhao.</p>
        </div>
        <div class="sharebox reveal reveal--up">
          <p class="sharebox__title">Kisi ko bhejna hai? ♥</p>
          <p class="sharebox__line">Ek dabao — WhatsApp, ya kahin bhi. Koi app download nahi karna padega.</p>
          <div class="sharebox__btns">
            <button class="sharebox__btn sharebox__btn--main" type="button" data-share-main>Share karo ♥</button>
            <button class="sharebox__btn sharebox__btn--wa" type="button" data-share-wa>WhatsApp par bhejo</button>
            <button class="sharebox__btn" type="button" data-share-copy>Link copy karo</button>
          </div>
          <p class="sharebox__toast" data-share-toast hidden>Link copy ho gaya ✓ Ab kahin bhi paste kar do.</p>
        </div>
      </div>
    </section>

    <section class="chapter chapter--tight outro" data-mood="0">
      <div class="wrap">
        <p class="outro__heart reveal reveal--zoom" aria-hidden="true">♥</p>
        <p class="eyebrow reveal reveal--up">${pad(CONFIG.birthday.day)}.${pad(CONFIG.birthday.month)}.${CONFIG.birthday.year} · for ${esc(CONFIG.herName)}</p>
        <p class="outro__line reveal reveal--up" style="--d:0.1s">— ${esc(CONFIG.yourName)}</p>
        <button class="btn-scroll outro__top reveal reveal--up" style="--d:0.2s" type="button" data-scroll="top">back to start ↑</button>
      </div>
    </section>
  `

  /* ---------- keep the day counts fresh (midnight rollover + tab return) ---------- */
  const refreshDates = () => {
    const now = new Date()
    root.querySelectorAll('[data-date]').forEach((node) => {
      node.textContent = String(daysSince(node.dataset.date))
    })
    const todayNode = root.querySelector('[data-today]')
    if (todayNode) {
      todayNode.textContent = now.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    }
    const bdayNode = root.querySelector('[data-bday]')
    if (bdayNode) bdayNode.textContent = String(nextBirthday())
  }

  window.setInterval(refreshDates, 60000)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshDates()
  })

  /* ---------- scroll-driven reveal, mood and parallax ---------- */
  const revealables = Array.from(root.querySelectorAll('.reveal'))
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('in')
          revealObserver.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.01 },
    )
    revealables.forEach((node) => revealObserver.observe(node))
  } else {
    revealables.forEach((node) => node.classList.add('in'))
  }

  const chapters = Array.from(root.querySelectorAll('.chapter[data-mood]'))
  const heroInner = root.querySelector('.hero__inner')
  const ghosts = Array.from(root.querySelectorAll('.ghost'))
  const mediaImgs = Array.from(root.querySelectorAll('.stop__media img:not([data-fit])'))
  const stopEls = Array.from(root.querySelectorAll('.stop'))
  const cinemaEl = root.querySelector('.cinema')
  const ringEl = root.querySelector('.ring')
  const timelineEl = root.querySelector('.timeline')
  const letterEl = root.querySelector('[data-letter]')

  const progressBar = document.createElement('div')
  progressBar.className = 'scroll-progress'
  document.body.appendChild(progressBar)

  let lastMood = -1
  let letterStarted = false
  let ticking = false

  function scrollEffects() {
    ticking = false
    const vh = window.innerHeight
    const y = window.scrollY
    const max = document.documentElement.scrollHeight - vh
    const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0

    /* read all geometry first, then write styles — avoids a forced layout per element */
    const chapterRects = chapters.map((chapter) => chapter.getBoundingClientRect())
    const timelineRect = timelineEl ? timelineEl.getBoundingClientRect() : null
    const stopRects = stopEls.map((stop) => stop.getBoundingClientRect())
    const cinemaRect = cinemaEl ? cinemaEl.getBoundingClientRect() : null
    const ringRect = ringEl ? ringEl.getBoundingClientRect() : null
    const letterRect = !letterStarted && letterEl ? letterEl.getBoundingClientRect() : null
    const ghostRects = ghosts.map((ghost) => ghost.getBoundingClientRect())
    const frameRects = mediaImgs.map((img) => img.parentElement.getBoundingClientRect())

    progressBar.style.width = `${(ratio * 100).toFixed(2)}%`
    scene?.setScroll(ratio)

    let best = -1
    let bestDistance = Infinity
    chapterRects.forEach((rect, index) => {
      const distance = Math.abs(rect.top + rect.height / 2 - vh / 2)
      if (distance < bestDistance) {
        bestDistance = distance
        best = index
      }
    })
    if (best >= 0) {
      const mood = Number(chapters[best].dataset.mood) || 0
      if (mood !== lastMood) {
        lastMood = mood
        scene?.setMood(mood)
      }
    }

    if (!letterStarted) {
      if (letterRect && letterRect.top < vh * 0.82) {
        letterStarted = true
        startLetterTyping()
      }
    }

    /* timeline line fills, active memory glows, cinema + gallery react to focus */
    if (timelineEl && timelineRect) {
      const fill = (vh - timelineRect.top) / (vh + timelineRect.height)
      timelineEl.style.setProperty('--line', reduceMotion ? '1' : Math.max(0, Math.min(1, fill)).toFixed(3))
    }

    stopEls.forEach((stop, index) => {
      const rect = stopRects[index]
      const center = rect.top + rect.height / 2
      stop.classList.toggle('is-active', center > vh * 0.3 && center < vh * 0.7)
    })

    if (cinemaEl && cinemaRect) {
      const rect = cinemaRect
      const closeness = 1 - Math.min(1, Math.abs(rect.top + rect.height / 2 - vh / 2) / (vh * 0.75))
      cinemaEl.style.setProperty('--glow', Math.max(0, closeness).toFixed(3))
    }

    if (ringEl && ringRect) {
      const rect = ringRect
      const closeness = 1 - Math.min(1, Math.abs(rect.top + rect.height / 2 - vh / 2) / (vh * 0.9))
      ringEl.style.setProperty('--gallery', (0.94 + Math.max(0, closeness) * 0.06).toFixed(3))
    }

    if (reduceMotion) return

    if (heroInner && y < vh * 1.5) {
      heroInner.style.transform = `translate3d(0, ${(y * 0.18).toFixed(1)}px, 0)`
      heroInner.style.opacity = String(Math.max(0, 1 - (y / vh) * 0.85))
    }

    ghosts.forEach((ghost, index) => {
      const rect = ghostRects[index]
      if (rect.bottom < -200 || rect.top > vh + 200) return
      const offset = (rect.top + rect.height / 2 - vh / 2) / vh
      ghost.style.transform = `translate3d(${(-offset * 46).toFixed(1)}px, 0, 0)`
    })

    mediaImgs.forEach((img, index) => {
      const frame = frameRects[index]
      if (frame.bottom < -200 || frame.top > vh + 200) return
      const offset = (frame.top + frame.height / 2 - vh / 2) / vh
      img.style.transform = `translate3d(0, ${(offset * 30).toFixed(1)}px, 0) scale(1.12)`
    })
  }

  function queueScroll() {
    if (ticking) return
    ticking = true
    requestAnimationFrame(scrollEffects)
  }

  window.addEventListener('scroll', queueScroll, { passive: true })
  window.addEventListener('resize', queueScroll)
  // run once synchronously so the first screen is correct even in a background tab
  scrollEffects()
  window.setTimeout(scrollEffects, 300)

  /* ---------- scroll buttons ---------- */
  root.querySelectorAll('[data-scroll]').forEach((button) => {
    button.addEventListener('click', () => {
      const target = button.dataset.scroll
      if (target === 'top') {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
        return
      }
      document.getElementById(target)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
    })
  })

  /* ---------- timeline lightbox ---------- */
  root.querySelectorAll('[data-zoom]').forEach((button) => {
    button.addEventListener('click', () => {
      lightbox.open(timelineDeck, Number(button.dataset.zoom))
    })
  })

  root.querySelectorAll('[data-wall]').forEach((button) => {
    button.addEventListener('click', () => {
      lightbox.open(
        wallShots.map((shot) => ({ type: 'image', src: shot.src, caption: shot.caption })),
        Number(button.dataset.wall),
      )
    })
  })

  /* ---------- card tilt ---------- */
  const canTilt = !reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (canTilt) {
    root.querySelectorAll('.stop__card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - 0.5
        const y = (event.clientY - rect.top) / rect.height - 0.5
        card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-3px)`
      })
      card.addEventListener('pointerleave', () => {
        card.style.transform = ''
      })
    })
  }

  /* ---------- ring carousel ---------- */
  const ring = root.querySelector('.ring')
  const stage = ring?.querySelector('.ring__stage')
  const items = ring ? Array.from(ring.querySelectorAll('.ring__item')) : []
  const step = 360 / Math.max(1, items.length)
  let angle = 0
  let dragging = false
  let startX = 0
  let startAngle = 0
  let moved = 0

  function applyRing() {
    if (stage) stage.style.transform = `rotateY(${-angle}deg)`
  }

  function layoutRing() {
    if (!ring) return
    const count = Math.max(1, items.length)
    const spread = Math.max(0, count - 6) * 26
    const radius = Math.max(210, Math.min(ring.clientWidth * 0.44 + spread, 760))
    /* perspective ko radius ke saath badhao, warna aage wala card padosi ko dhak leta hai */
    ring.style.setProperty('--ring-persp', `${Math.round(radius * 2.8)}px`)
    const chord = 2 * radius * Math.sin(Math.PI / count)
    const cardWidth = Math.max(110, Math.min(330, chord * 1.15))
    items.forEach((item) => {
      item.style.setProperty('--radius', `${radius}px`)
      item.style.setProperty('--card-w', `${cardWidth.toFixed(1)}px`)
    })
    applyRing()
  }

  if (ring && items.length) {
    layoutRing()
    window.addEventListener('resize', layoutRing)

    ring.addEventListener('dragstart', (event) => event.preventDefault())

    ring.addEventListener('pointerdown', (event) => {
      event.preventDefault()
      dragging = true
      moved = 0
      startX = event.clientX
      startAngle = angle
      ring.classList.add('is-dragging')
      ring.setPointerCapture?.(event.pointerId)
    })

    ring.addEventListener('pointermove', (event) => {
      if (!dragging) return
      const dx = event.clientX - startX
      moved = Math.max(moved, Math.abs(dx))
      angle = startAngle - dx * 0.35
      applyRing()
    })

    const release = () => {
      if (!dragging) return
      dragging = false
      ring.classList.remove('is-dragging')
      angle = Math.round(angle / step) * step
      applyRing()
    }

    ring.addEventListener('pointerup', release)
    ring.addEventListener('pointercancel', release)
    ring.addEventListener('pointerleave', release)

    ring.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        angle -= step
        applyRing()
      }
      if (event.key === 'ArrowRight') {
        angle += step
        applyRing()
      }
    })

    items.forEach((item, index) => {
      item.addEventListener('click', () => {
        if (moved > 8) return
        lightbox.open(galleryDeck, index)
      })
    })
  }

  /* ---------- flip cards ---------- */
  root.querySelectorAll('[data-flip]').forEach((card) => {
    const toggle = () => {
      const on = card.classList.toggle('is-on')
      card.setAttribute('aria-pressed', String(on))
    }
    card.addEventListener('click', toggle)
  })

  /* ---------- cake / wish — Make-A-Wish style ----------
     Cake ko dabaa kar rakho: hawa (wind) bhartegi, lau hilengi.
     Chhodo to candles bujh jayengi — zyada zor se zyada candles.
     Baaki candles ke liye dobara dabaa kar rakho. */
  const wish = root.querySelector('.wish')
  if (wish) {
    const cakeButton = wish.querySelector('.wish__cake')
    const note = wish.querySelector('[data-wish-note]')
    const meterFill = wish.querySelector('[data-wish-meter]')
    const hint = wish.querySelector('.wish__hint')
    const candleEls = Array.from(wish.querySelectorAll('.candle'))
    const thresholds = [10, 20, 30, 40, 50, 60, 70, 80, 90]

    let wind = 0
    let holding = false
    let lastTs = 0
    let windTimer = 0

    const applyWind = () => {
      wish.style.setProperty('--wind', wind.toFixed(1))
      if (meterFill) meterFill.style.width = `${wind.toFixed(1)}%`
    }

    const tickWind = () => {
      if (!holding) return
      const now = performance.now()
      const dt = lastTs ? Math.min(0.1, (now - lastTs) / 1000) : 0
      lastTs = now
      wind = Math.min(100, wind + dt * 90)
      applyWind()
      if (note && wind > 15 && wind < 100) note.textContent = 'Keep holding… wish maangte raho ✨'
      if (wind >= 100 && note) note.textContent = 'Poori taakat! Ab chhod do 🕯️'

      /* dabaa kar rakhne se hi candles bujh jayengi (chhodne ka wait nahi) */
      let justOut = 0
      candleEls.forEach((candleEl) => {
        const index = Number(candleEl.dataset.candle) || 0
        if (wind >= thresholds[index] && !candleEl.classList.contains('is-out')) {
          candleEl.classList.add('is-out')
          justOut += 1
        }
      })
      if (justOut > 0) {
        const outNow = wish.querySelectorAll('.candle.is-out').length
        if (outNow === candleEls.length) {
          if (note) note.textContent = 'WISH MADE. ✨ Ab main dua karunga ki ye poori ho.'
          if (hint) hint.textContent = 'wish made'
          cakeButton.setAttribute('aria-label', 'All candles are out. Wish made.')
          holding = false
          stopWindTimer()
          wish.classList.remove('is-holding')
          startParty()
        } else if (note) {
          note.textContent = `${outNow} candles bujh gayi. Baaki ${candleEls.length - outNow} ke liye dabaa kar rakho.`
        }
      }
    }

    const startWindTimer = () => {
      stopWindTimer()
      lastTs = performance.now()
      windTimer = window.setInterval(tickWind, 50)
    }

    const stopWindTimer = () => {
      if (windTimer) window.clearInterval(windTimer)
      windTimer = 0
    }

    /* party papers: dugne papers, aur user tap/scroll kare tab tak rukke nahi.
       Phone par cake dabate waqt ungli thodi hilne se bhi touchmove aata hai —
       isliye party rukne wale listeners ungli uthne ke baad hi lagte hain. */
    let partyTimer = 0
    let partyOn = false
    let partyStopArmed = false

    const armPartyStop = () => {
      if (partyStopArmed) return
      partyStopArmed = true
      window.addEventListener('pointerdown', stopParty, true)
      window.addEventListener('wheel', stopParty, true)
      window.addEventListener('touchmove', stopParty, true)
      window.addEventListener('keydown', stopParty, true)
    }

    const disarmPartyStop = () => {
      partyStopArmed = false
      window.removeEventListener('pointerdown', stopParty, true)
      window.removeEventListener('wheel', stopParty, true)
      window.removeEventListener('touchmove', stopParty, true)
      window.removeEventListener('keydown', stopParty, true)
    }

    const stopParty = () => {
      partyOn = false
      confetti.clear()
      if (partyTimer) window.clearInterval(partyTimer)
      partyTimer = 0
      disarmPartyStop()
    }

    const startParty = () => {
      stopParty()
      partyOn = true

      const small = window.innerWidth < 640
      const fire = () => {
        const rect = wish.getBoundingClientRect()
        if (small) {
          confetti.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.32, 360, 1.15)
          confetti.burst(rect.left + rect.width * 0.22, rect.top + rect.height * 0.25, 180, 1)
          confetti.burst(rect.left + rect.width * 0.78, rect.top + rect.height * 0.25, 180, 1)
          confetti.burst(window.innerWidth * 0.15, window.innerHeight * 0.3, 120, 1.1)
          confetti.burst(window.innerWidth * 0.85, window.innerHeight * 0.3, 120, 1.1)
        } else {
          confetti.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.32, 600, 1.25)
          confetti.burst(rect.left + rect.width * 0.22, rect.top + rect.height * 0.25, 320, 1)
          confetti.burst(rect.left + rect.width * 0.78, rect.top + rect.height * 0.25, 320, 1)
          confetti.burst(window.innerWidth * 0.15, window.innerHeight * 0.3, 240, 1.1)
          confetti.burst(window.innerWidth * 0.85, window.innerHeight * 0.3, 240, 1.1)
        }
      }

      fire()
      partyTimer = window.setInterval(fire, 900)
      /* rukne wale listeners release() me lagte hain, taaki ungli uthne se pehle
         halka touchmove party ko band na kar de */
    }

    const release = () => {
      const wasHolding = holding
      if (wasHolding) {
        holding = false
        stopWindTimer()
        wish.classList.remove('is-holding')
      }

      const outCount = wish.querySelectorAll('.candle.is-out').length
      const allOut = outCount === candleEls.length

      if (allOut) {
        if (note) note.textContent = 'WISH MADE. ✨ Ab main dua karunga ki ye poori ho.'
        if (hint) hint.textContent = 'wish made'
        cakeButton.setAttribute('aria-label', 'All candles are out. Wish made.')
        if (!partyOn) startParty()
        armPartyStop()
      } else if (!wasHolding) {
        return
      } else if (outCount > 0) {
        if (note) {
          note.textContent = `${outCount} candles bujh gayi. Baaki ${candleEls.length - outCount} ke liye phir dabaa kar rakho.`
        }
      } else if (wind >= 8) {
        if (note) note.textContent = 'So close — one more try. Thoda aur dabaa kar rakho.'
      } else if (note) {
        note.textContent = 'Cake ko dabaa kar rakho, wish maango, phir chhodo.'
      }

      wind = 0
      window.setTimeout(() => {
        if (!holding) applyWind()
      }, 350)
    }

    cakeButton.addEventListener('pointerdown', (event) => {
      if (wish.querySelectorAll('.candle.is-out').length === candleEls.length) return
      event.preventDefault()
      try {
        cakeButton.setPointerCapture?.(event.pointerId)
      } catch {
        /* capture na mile to bhi hold chalega */
      }
      holding = true
      wish.classList.add('is-holding')
      startWindTimer()
    })
    cakeButton.addEventListener('pointerup', release)
    cakeButton.addEventListener('pointercancel', release)
    cakeButton.addEventListener('contextmenu', (event) => event.preventDefault())

    cakeButton.addEventListener('keydown', (event) => {
      if (event.code !== 'Space' && event.key !== ' ') return
      if (wish.querySelectorAll('.candle.is-out').length === candleEls.length) return
      event.preventDefault()
      if (holding) return
      holding = true
      wish.classList.add('is-holding')
      startWindTimer()
    })
    cakeButton.addEventListener('keyup', (event) => {
      if (event.code !== 'Space' && event.key !== ' ') return
      event.preventDefault()
      release()
    })
  }


  /* ---------- share (suggestion 5) ---------- */
  const shareMain = root.querySelector('[data-share-main]')
  const shareWa = root.querySelector('[data-share-wa]')
  const shareCopy = root.querySelector('[data-share-copy]')
  const shareToast = root.querySelector('[data-share-toast]')
  if (shareMain || shareWa || shareCopy) {
    const shareUrl = window.location.origin + window.location.pathname
    const shareText = 'Tumhare liye ek chhoti si surprise duniya ♥'

    const showToast = () => {
      if (!shareToast) return
      shareToast.hidden = false
      window.setTimeout(() => {
        shareToast.hidden = true
      }, 3500)
    }
    const copyLink = async () => {
      try {
        await navigator.clipboard.writeText(shareUrl)
      } catch {
        const t = document.createElement('textarea')
        t.value = shareUrl
        document.body.appendChild(t)
        t.select()
        document.execCommand('copy')
        t.remove()
      }
      showToast()
    }

    shareMain?.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: `For ${CONFIG.herName} ♥`, text: shareText, url: shareUrl })
        } catch {
          /* user ne band kar diya */
        }
      } else {
        copyLink()
      }
    })
    shareWa?.addEventListener('click', () => {
      window.open('https://wa.me/?text=' + encodeURIComponent(shareText + '\n' + shareUrl), '_blank')
    })
    shareCopy?.addEventListener('click', copyLink)
  }

  /* ---------- open-when cards ---------- */
  root.querySelectorAll('.open__card').forEach((card) => {
    card.addEventListener('click', () => {
      const open = card.classList.toggle('is-open')
      card.setAttribute('aria-expanded', String(open))
    })
  })

  /* ---------- the last promise + date ---------- */
  const pickDate = root.querySelector('[data-meet]')
  if (pickDate) {
    const input = root.querySelector('#meet-date')
    const thanks = root.querySelector('[data-meet-thanks]')
    const savedDate = localStorage.getItem('meet-date')

    const showDate = (value) => {
      if (!thanks) return
      thanks.hidden = false
      thanks.textContent = `${CONFIG.promise.thanks} ${new Date(value).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })}`
    }

    if (savedDate && input) {
      input.value = savedDate
      showDate(savedDate)
    }

    pickDate.addEventListener('click', () => {
      if (!input || !input.value) {
        if (thanks) {
          thanks.hidden = false
          thanks.textContent = 'Pehle date chuno 🙃'
        }
        input?.focus()
        return
      }
      localStorage.setItem('meet-date', input.value)
      showDate(input.value)
      confetti.burst(window.innerWidth / 2, window.innerHeight * 0.5, 80, 1)
    })
  }

  /* ---------- letter typewriter (called from the scroll handler) ---------- */
  function startLetterTyping() {
    const letterNode = root.querySelector('[data-letter]')
    if (!letterNode) return
    const text = CONFIG.letter

    if (reduceMotion) {
      letterNode.textContent = text
      return
    }

    let index = 0
    const caret = document.createElement('span')
    caret.className = 'letter__caret'
    letterNode.appendChild(caret)

    const type = () => {
      index += 1
      letterNode.textContent = text.slice(0, index)
      letterNode.appendChild(caret)
      if (index < text.length) {
        window.setTimeout(type, text[index] === '\n' ? 90 : 18)
      } else {
        window.setTimeout(() => caret.remove(), 2200)
      }
    }
    type()
  }

  /* ---------- secret easter egg ---------- */
  const trigger = String(CONFIG.secret?.trigger || '').toLowerCase()
  if (trigger) {
    let buffer = ''
    const panel = document.createElement('div')
    panel.className = 'secret'
    panel.hidden = true
    panel.innerHTML = `
      <div class="secret__card" role="dialog" aria-modal="true" aria-label="Secret message">
        ${CONFIG.secret.photo ? `<img src="${esc(CONFIG.secret.photo)}" alt="" />` : ''}
        <p class="eyebrow">// secret unlocked</p>
        <p>${esc(CONFIG.secret.message)}</p>
        <button class="btn-scroll" type="button" data-secret-close>close</button>
      </div>
    `
    document.body.appendChild(panel)
    const close = () => {
      panel.hidden = true
    }
    panel.querySelector('[data-secret-close]').addEventListener('click', close)
    panel.addEventListener('click', (event) => {
      if (event.target === panel) close()
    })

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') close()
      if (event.key.length !== 1) return
      buffer = (buffer + event.key.toLowerCase()).slice(-24)
      if (buffer.endsWith(trigger)) {
        panel.hidden = false
        confetti.burst(window.innerWidth / 2, window.innerHeight * 0.35, 70, 0.9)
      }
    })
  }

  /* ---------- music ---------- */
  if (CONFIG.music) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'music-btn'
    button.setAttribute('aria-label', 'Toggle music')
    button.innerHTML = '♪'
    document.body.appendChild(button)

    let audio = null
    let frame = null
    let playing = false

    const start = () => {
      if (CONFIG.music.type === 'file') {
        if (!audio) {
          audio = new Audio(CONFIG.music.src)
          audio.loop = true
          audio.volume = 0.55
        }
        audio.play().catch(() => {})
      } else if (CONFIG.music.type === 'youtube' && !frame) {
        frame = document.createElement('iframe')
        frame.src = `https://www.youtube-nocookie.com/embed/${CONFIG.music.id}?autoplay=1&loop=1&playlist=${CONFIG.music.id}&controls=0`
        frame.allow = 'autoplay'
        frame.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;border:0;left:-10px;top:-10px'
        document.body.appendChild(frame)
      }
    }

    const stop = () => {
      audio?.pause()
      if (frame) {
        frame.remove()
        frame = null
      }
    }

    button.addEventListener('click', () => {
      playing = !playing
      button.classList.toggle('is-playing', playing)
      if (playing) start()
      else stop()
    })
  }

  return { confetti }
}

/* ============================================================
   Boot sequence
   ============================================================ */
export function runBoot(done) {
  if (reduceMotion) {
    done()
    return
  }

  const lines = [
    '> initialising core…',
    '> decrypting memories…',
    '> loading 1 heart…',
    '> ACCESS GRANTED',
  ]

  const overlay = document.createElement('div')
  overlay.className = 'boot'
  overlay.innerHTML = `<div class="boot__lines" aria-live="polite">${lines
    .map((line) => `<span class="boot__line">${line}</span>`)
    .join('')}</div>`
  document.body.appendChild(overlay)

  const nodes = Array.from(overlay.querySelectorAll('.boot__line'))
  let finished = false

  const finish = () => {
    if (finished) return
    finished = true
    overlay.classList.add('is-gone')
    window.setTimeout(() => overlay.remove(), 550)
    done()
  }

  overlay.addEventListener('click', finish)
  document.addEventListener('keydown', function onKey() {
    document.removeEventListener('keydown', onKey)
    finish()
  })

  nodes.forEach((node, index) => {
    window.setTimeout(() => {
      node.classList.add('in')
      if (index === nodes.length - 1) {
        node.classList.add('done')
        window.setTimeout(finish, 700)
      }
    }, 520 * index)
  })

  window.setTimeout(finish, 3200)
}
