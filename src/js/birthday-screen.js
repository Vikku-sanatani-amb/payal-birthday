import { CONFIG } from '../config.js'

const pad = (n) => String(n).padStart(2, '0')

/* Suggestion 3: flower animation ke baad bada birthday naam.
   Button dabane par promise screen khulgi. */
export function mountBirthdayScreen(onDone) {
  const root = document.createElement('div')
  root.className = 'bday-screen'
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-label', `Happy Birthday ${CONFIG.herName}`)

  let hearts = ''
  for (let i = 0; i < 16; i += 1) {
    const left = 4 + Math.random() * 92
    const size = 10 + Math.random() * 14
    const dur = 5 + Math.random() * 5
    const delay = -Math.random() * 6
    hearts += `<i style="left:${left.toFixed(1)}%;top:${(55 + Math.random() * 40).toFixed(1)}%;font-size:${size.toFixed(1)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s" aria-hidden="true">${i % 3 === 0 ? '✦' : '♥'}</i>`
  }

  root.innerHTML = `
    <div class="bday-screen__hearts" aria-hidden="true">${hearts}</div>
    <div class="bday-screen__inner">
      <p class="eyebrow">★ Aaj ka din ★</p>
      <p class="bday-screen__small">Happy Birthday</p>
      <h1 class="bday-screen__name">${esc(CONFIG.herName)} <span aria-hidden="true">♥</span></h1>
      <p class="bday-screen__heart" aria-hidden="true">♥</p>
      <p class="bday-screen__tag">${esc(CONFIG.tagline)}</p>
      <p class="bday-screen__date">${pad(CONFIG.birthday.day)} · ${pad(CONFIG.birthday.month)} · ${CONFIG.birthday.year}</p>
      <button class="btn-scroll bday-screen__next" type="button">Aage badho <span aria-hidden="true">→</span></button>
    </div>
  `

  document.body.classList.add('is-locked')
  document.body.appendChild(root)

  const next = root.querySelector('.bday-screen__next')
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
