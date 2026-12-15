import './style.css'
import { CONFIG } from './config.js'
import { createScene } from './js/scene.js'
import { isPreview, isUnlocked, mountGate, resolvePreview } from './js/gate.js'
import { mountPromiseGate } from './js/promise-gate.js'
import { hardenPage } from './js/protect.js'
import { mountStory, runBoot } from './js/story.js'
import { mountIntro } from './js/intro.js'
import { mountBirthdayScreen } from './js/birthday-screen.js'
import { mountPhotoMemories } from './js/photo-memories.js'

hardenPage()

const canvas = document.getElementById('bg')
const gateEl = document.getElementById('gate')
let promiseEl = document.getElementById('promise')
if (!promiseEl) {
  promiseEl = document.createElement('div')
  promiseEl.id = 'promise'
  promiseEl.className = 'layer'
  promiseEl.hidden = true
  document.body.appendChild(promiseEl)
}
const storyEl = document.getElementById('story')

const PROMISE_KEY = 'payal-promise-accepted-v1'

document.title = `For ${CONFIG.herName} ♥`

/* drifting hearts + sparkles over the whole site */
function mountAmbient() {
  const layer = document.createElement('div')
  layer.className = 'ambient'
  layer.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < 16; i += 1) {
    const petal = document.createElement('span')
    petal.textContent = i % 4 === 0 ? '✦' : '♥'
    petal.style.setProperty('--x', `${Math.round(Math.random() * 100)}%`)
    petal.style.setProperty('--d', `${15 + Math.random() * 16}s`)
    petal.style.setProperty('--delay', `${-Math.random() * 26}s`)
    petal.style.setProperty('--s', `${8 + Math.random() * 10}px`)
    layer.appendChild(petal)
  }
  document.body.appendChild(layer)
}

mountAmbient()

const scene = createScene(canvas)

function startStory() {
  gateEl.hidden = true
  gateEl.innerHTML = ''
  promiseEl.hidden = true
  promiseEl.innerHTML = ''
  storyEl.hidden = false
  document.body.classList.remove('is-locked')

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)

  if (isPreview()) {
    document.body.classList.add('is-preview')
    const ribbon = document.createElement('div')
    ribbon.className = 'preview-ribbon'
    ribbon.textContent = 'PREVIEW MODE'
    document.body.appendChild(ribbon)
  }

  mountStory(storyEl, { scene })
  scene?.setMode('story')
  runBoot(() => {
    document.body.classList.add('is-booted')
  })
}

/* after the birthday unlock: promise first, story only after she accepts */
function startExperience() {
  gateEl.hidden = true
  gateEl.innerHTML = ''
  mountPhotoMemories(() => {
    startStory()
  })
}

function startExperienceAfterPromise() {
  gateEl.hidden = true
  gateEl.innerHTML = ''

  if (localStorage.getItem(PROMISE_KEY) === 'yes') {
    startExperience()
    return
  }

  document.body.classList.add('is-locked')
  promiseEl.hidden = false
  mountPromiseGate(promiseEl, {
    onAccept: () => {
      localStorage.setItem(PROMISE_KEY, 'yes')
      promiseEl.hidden = true
      promiseEl.innerHTML = ''
      document.body.classList.remove('is-locked')
      startExperience()
    },
  })
}

function runAnimationThenExperience() {
  mountIntro(() => {
    mountBirthdayScreen(() => {
      startExperienceAfterPromise()
    })
  })
}

function boot() {
  resolvePreview().then(() => {
    if (isUnlocked()) {
      runAnimationThenExperience()
    } else {
      document.body.classList.add('is-locked')
      gateEl.hidden = false
      mountGate(gateEl, runAnimationThenExperience)
    }
  })
}

/* Order: pehle time (countdown) chalega. Time khatam hote hi animation aayegi.
   Animation ke baad promise aayega. Promise ke baad main content aayega. */
boot()
