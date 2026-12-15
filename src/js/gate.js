import { CONFIG } from '../config.js'
import { PHOTOS_ENDPOINT, baseHeaders } from './api.js'

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
const SIGNAL_BARS = 12

export function getParams() {
  return new URLSearchParams(window.location.search)
}

/** Key from the query string (?key=) or from the path (/key=...). */
export function getPreviewKey() {
  const query = getParams().get('key')
  if (query) return query
  const match = window.location.pathname.match(/\/key=([^/?#]+)\/?$/i)
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return match[1]
  }
}

let previewOk = false

/**
 * Key code me kahin nahi hai — Supabase Edge Function server par check karta hai.
 * Function down / network fail ho to preview nahi khulta (safe fallback).
 */
export async function resolvePreview() {
  /* Sirf is computer par (localhost) preview seedha khulega.
     Live site ka domain localhost nahi hai, isliye wahan ye nahi chalega. */
  const host = window.location.hostname
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1') {
    previewOk = true
    return true
  }

  const key = getPreviewKey()
  if (!key) {
    previewOk = false
    return false
  }

  try {
    const res = await fetch(`${PHOTOS_ENDPOINT}?check=1`, {
      headers: { ...baseHeaders(), 'x-preview-key': key.trim() },
      cache: 'no-store',
    })
    const data = await res.json()
    previewOk = data?.ok === true
  } catch {
    previewOk = false
  }

  return previewOk
}

export function isPreview() {
  return previewOk
}

/** Real clock, unless preview mode supplies ?now=2027-07-23T00:05 for testing. */
export function nowMs() {
  if (isPreview()) {
    const raw = getParams().get('now')
    if (raw) {
      const t = Date.parse(raw)
      if (!Number.isNaN(t)) return t
    }
  }
  return Date.now()
}

/** 23 July 00:00 IST as an absolute instant. */
export function unlockMs() {
  const { year, month, day } = CONFIG.birthday
  return Date.UTC(year, month - 1, day, 0, 0, 0) - IST_OFFSET_MS
}

export function isUnlocked() {
  return isPreview() || nowMs() >= unlockMs()
}

const pad = (n) => String(Math.max(0, n)).padStart(2, '0')

function dateLabel() {
  const { month, day, year } = CONFIG.birthday
  return `${pad(day)}.${pad(month)}.${year}`
}

function parts(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

export function mountGate(root, onUnlocked) {
  const bars = Array.from({ length: SIGNAL_BARS }, () => '<i></i>').join('')

  root.innerHTML = `
    <div class="vault">
      <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>

      <div class="vault__hud" aria-hidden="true">
        <span>TX · 2307</span>
        <span class="vault__hud-live"><em></em> SIGNAL LOCKED</span>
      </div>

      <div class="vault__orb" aria-hidden="true"><i></i><i></i><i></i></div>
      <span class="vault__ghost" aria-hidden="true">${pad(CONFIG.birthday.day)}.${pad(CONFIG.birthday.month)}</span>

      <div class="vault__inner">
        <p class="eyebrow">// encrypted transmission</p>
        <h1 class="vault__title">A surprise is<br /><span class="grad">loading</span></h1>
        <p class="vault__for">for <strong>${CONFIG.herName}</strong></p>

        <div class="countdown" role="timer">
          <div class="unit"><b data-unit="days">00</b><i>days</i></div>
          <div class="unit"><b data-unit="hours">00</b><i>hrs</i></div>
          <div class="unit"><b data-unit="minutes">00</b><i>min</i></div>
          <div class="unit"><b data-unit="seconds">00</b><i>sec</i></div>
        </div>

        <p class="vault__meta">unlocks <span>${dateLabel()} · 00:00 IST</span></p>

        <div class="signal" aria-hidden="true">
          <span class="signal__label">signal</span>
          <span class="signal__bars">${bars}</span>
        </div>

        <p class="vault__teaser">${CONFIG.tagline}</p>
        <div class="vault__rule" aria-hidden="true"><i></i></div>
        <p class="vault__foot">private transmission · one recipient only</p>
      </div>

      <div class="vault__marquee" aria-hidden="true">
        <div>${dateLabel()} · 00:00 IST · FOR ${CONFIG.herName} · PRIVATE TRANSMISSION · ${dateLabel()} · 00:00 IST · FOR ${CONFIG.herName} · PRIVATE TRANSMISSION ·</div>
      </div>
    </div>
  `

  const nodes = {
    days: root.querySelector('[data-unit="days"]'),
    hours: root.querySelector('[data-unit="hours"]'),
    minutes: root.querySelector('[data-unit="minutes"]'),
    seconds: root.querySelector('[data-unit="seconds"]'),
  }
  const barNodes = root.querySelectorAll('.signal__bars i')

  let timer = 0
  let unlocked = false
  let last = {}

  const fillSignal = (daysLeft) => {
    const progress = 1 - Math.min(1, daysLeft / 365)
    const lit = Math.max(1, Math.round(progress * SIGNAL_BARS))
    barNodes.forEach((bar, i) => bar.classList.toggle('on', i < lit))
  }

  const tick = () => {
    const remaining = unlockMs() - nowMs()
    if (remaining <= 0) {
      if (unlocked) return
      unlocked = true
      window.clearInterval(timer)
      onUnlocked()
      return
    }

    const p = parts(remaining)
    Object.keys(nodes).forEach((key) => {
      const value = pad(p[key])
      if (last[key] !== value) {
        nodes[key].textContent = value
        last[key] = value
      }
    })

    fillSignal(p.days)
  }

  tick()
  timer = window.setInterval(tick, 1000)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick()
  })

  return () => window.clearInterval(timer)
}
