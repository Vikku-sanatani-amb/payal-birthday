import { CONFIG } from '../config.js'

/**
 * First page after the 23.07 unlock. Each promise has to be typed out in full
 * before the gate approves; the tick alone is never enough.
 */
export function mountPromiseGate(root, { onAccept }) {
  const promise = CONFIG.promise
  const lines = promise.lines

  root.innerHTML = `
    <div class="pledge">
      <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>

      <div class="pledge__card">
        <p class="eyebrow">// 23 · 07 · ${CONFIG.birthday.year}</p>
        <h1 class="pledge__title">${esc(promise.title)}</h1>
        <p class="pledge__intro">${esc(promise.intro)}</p>

        <ol class="pledge__list">
          ${lines
            .map(
              (line, index) => `
              <li class="pledge__item" data-pledge-item>
                <span class="pledge__num">${String(index + 1).padStart(2, '0')}</span>
                <div class="pledge__body">
                  <p class="pledge__text">${esc(line)}</p>
                  <label class="pledge__type">
                    <span class="visually-hidden">Promise ${index + 1} yahan type karo</span>
                    <input
                      class="pledge__input"
                      type="text"
                      data-pledge-type
                      data-index="${index}"
                      autocomplete="off"
                      autocapitalize="off"
                      spellcheck="false"
                      placeholder="poora promise yahan type karo…"
                    />
                  </label>
                  <p class="pledge__status" data-pledge-status aria-live="polite">poora likhna padega</p>
                </div>
              </li>`,
            )
            .join('')}
        </ol>

        <label class="pledge__check">
          <input id="pledge-accept" type="checkbox" data-pledge-check />
          <span class="pledge__box" aria-hidden="true"></span>
          <span class="pledge__label">${esc(promise.accept)}</span>
        </label>

        <div class="pledge__actions">
          <button class="btn-scroll pledge__go" type="button" data-pledge-go disabled>
            ${esc(promise.cta)} <span aria-hidden="true">→</span>
          </button>
          <button class="pledge__later" type="button" data-pledge-later>${esc(promise.later)}</button>
        </div>

        <p class="pledge__msg" data-pledge-msg hidden></p>
        <p class="pledge__sign">— ${esc(CONFIG.yourName)}</p>
      </div>
    </div>
  `

  const check = root.querySelector('[data-pledge-check]')
  const go = root.querySelector('[data-pledge-go]')
  const later = root.querySelector('[data-pledge-later]')
  const msg = root.querySelector('[data-pledge-msg]')
  const inputs = [...root.querySelectorAll('[data-pledge-type]')]
  const items = inputs.map((input) => input.closest('[data-pledge-item]'))

  go.disabled = true

  const typedAll = () => inputs.every((input, index) => matches(input.value, lines[index]))

  function refresh() {
    inputs.forEach((input, index) => {
      const ok = matches(input.value, lines[index])
      items[index].classList.toggle('is-typed', ok)
      const status = items[index].querySelector('[data-pledge-status]')
      status.textContent = ok ? 'sahi likha ✓' : 'poora likhna padega'
    })
    go.disabled = !(check.checked && typedAll())
    if (check.checked && !typedAll()) {
      msg.hidden = false
      msg.textContent = 'Pehle dono promise poore type karo.'
    } else if (msg.textContent === 'Pehle dono promise poore type karo.') {
      msg.hidden = true
      msg.textContent = ''
    }
  }

  inputs.forEach((input) => {
    input.addEventListener('input', refresh)
    input.addEventListener('paste', (event) => event.preventDefault())
  })

  check.addEventListener('change', refresh)

  go.addEventListener('click', () => {
    if (go.disabled || !typedAll() || !check.checked) return
    onAccept()
  })

  later.addEventListener('click', () => {
    msg.hidden = false
    msg.textContent = promise.laterMessage
  })

  refresh()
}

/* forgiving on case, punctuation and extra spaces — but every word must be there */
function normalize(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function matches(value, line) {
  return normalize(value) === normalize(line)
}

function esc(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
}
