import { CONFIG } from '../config.js'

/* Suggestion 4: promise ke baad, main site se pehle apni photos ki strip.
   Preview wali sirf 2 photos — Pehli nazar aur Pehli mulaqat.
   Ungli ghaseet kar (swipe), mouse ghaseet kar, ya neeche wale dot dabaa kar
   side me dusri photo dekhi ja sakegi. */
export function mountPhotoMemories(onDone) {
  const byTitle = (name) =>
    CONFIG.timeline.find((stop) => stop.title === name && stop.media && stop.media.type !== 'video')

  const picked = [byTitle('Pehli baar dekha'), byTitle('Pehli baar akele mile')].filter(Boolean)

  const shots = (picked.length ? picked : CONFIG.timeline.filter((stop) => stop.media && stop.media.type !== 'video'))
    .slice(0, 2)
    .map((stop) => ({
      src: stop.media.src,
      title: stop.title,
      date: stop.date,
      position: stop.media.position || 'center',
    }))

  const root = document.createElement('div')
  root.className = 'memories'
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-label', 'Kuch yaadein, tumhare saath')

  root.innerHTML = `
    <div class="memories__inner">
      <p class="eyebrow">promise ke baad</p>
      <h2 class="memories__title">Kuch yaadein, tumhare saath <span aria-hidden="true">♥</span></h2>
      <p class="memories__sub">Har photo ke peeche ek din hai.<br />Ungli ghaseet kar aur dusri photo dekho.</p>
      <div class="memories__strip memories__strip--two">
        ${shots
          .map(
            (shot, index) => `
          <figure class="polaroid" data-shot="${index}">
            <img src="${esc(shot.src)}" alt="${esc(shot.title)}" draggable="false" style="object-position:${esc(shot.position)}" />
            <figcaption>${esc(shot.title)}</figcaption>
            <small>${esc(shot.date)}</small>
          </figure>`,
          )
          .join('')}
      </div>
      <div class="memories__nav" role="tablist" aria-label="Photos">
        ${shots
          .map(
            (shot, index) => `
            <button class="memories__dot${index === 0 ? ' is-on' : ''}" type="button" data-dot="${index}" aria-label="Photo ${index + 1}: ${esc(shot.title)}"></button>`,
          )
          .join('')}
      </div>
      <p class="memories__swipe" aria-hidden="true">← ghaseet kar dekho →</p>
      <button class="btn-scroll memories__next" type="button">Poori site dekho <span aria-hidden="true">→</span></button>
    </div>
  `

  document.body.classList.add('is-locked')
  document.body.appendChild(root)

  const strip = root.querySelector('.memories__strip')
  const cards = Array.from(root.querySelectorAll('.polaroid'))
  const dots = Array.from(root.querySelectorAll('[data-dot]'))
  let active = 0

  const setActive = (index) => {
    active = Math.max(0, Math.min(cards.length - 1, index))
    dots.forEach((dot, i) => dot.classList.toggle('is-on', i === active))
  }

  const goTo = (index) => {
    const card = cards[index]
    if (!card || !strip) return
    setActive(index)
    const left = card.offsetLeft - (strip.clientWidth - card.clientWidth) / 2
    strip.scrollTo({ left, behavior: 'smooth' })
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => goTo(Number(dot.dataset.dot)))
  })

  if (strip) {
    let ticking = false
    strip.addEventListener(
      'scroll',
      () => {
        if (ticking) return
        ticking = true
        requestAnimationFrame(() => {
          ticking = false
          const center = strip.scrollLeft + strip.clientWidth / 2
          let best = 0
          let bestDist = Infinity
          cards.forEach((card, i) => {
            const cardCenter = card.offsetLeft + card.clientWidth / 2
            const dist = Math.abs(cardCenter - center)
            if (dist < bestDist) {
              bestDist = dist
              best = i
            }
          })
          setActive(best)
        })
      },
      { passive: true },
    )

    root.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        goTo(active + 1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goTo(active - 1)
      }
    })
  }

  const next = root.querySelector('.memories__next')
  next?.addEventListener('click', () => {
    root.classList.add('is-done')
    window.setTimeout(() => {
      root.remove()
      document.body.classList.remove('is-locked')
      onDone()
    }, 550)
  })
  next?.focus()
}

function esc(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
}
