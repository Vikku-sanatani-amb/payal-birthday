/* Intro: love-words-flower wala as-is animation.
   Source: https://github.com/Argupta99/creative-code-reels (Arpita Tech AI)
   File: public/love-flower.html — pura standalone build, fonts andar hi hain.
   Order: countdown (time) khatam -> ye animation -> promise -> main content.
   Animation 25 second chalti hai. Phir apne aap hat jati hai.
   Us beech me haath se zoom bhi ho sakta hai. */

const FLOWER_SECONDS = 25

export function mountIntro(onDone) {
  const root = document.createElement('div')
  root.id = 'intro'
  root.className = 'intro'

  const frame = document.createElement('iframe')
  frame.className = 'intro__frame'
  frame.title = 'I love you flower'
  frame.src = '/love-flower.html?play=1'

  const skip = document.createElement('button')
  skip.type = 'button'
  skip.className = 'intro__skip'
  skip.setAttribute('data-skip', '')
  skip.textContent = 'Skip ›'

  const loader = document.createElement('div')
  loader.className = 'intro__loader'
  loader.setAttribute('aria-hidden', 'true')
  loader.innerHTML = '<span>♥</span><p>Ek chhota sa surprise ban raha hai…</p>'

  root.appendChild(frame)
  root.appendChild(loader)
  root.appendChild(skip)
  document.body.classList.add('has-intro')
  document.body.appendChild(root)

  /* iframe ka scene (canvas) ban jane tak kaali screen ki jagah loader.
     load event ke baad bhi WebGL scene banne me waqt lagta hai, isliye
     canvas ka intezaar karte hain — aur zyada se zyada 6.5s tak. */
  let revealed = false
  const reveal = () => {
    if (revealed) return
    revealed = true
    root.classList.add('is-ready')
    window.clearInterval(poll)
  }
  const poll = window.setInterval(() => {
    try {
      if (frame.contentDocument && frame.contentDocument.querySelector('canvas')) {
        window.clearInterval(poll)
        window.setTimeout(reveal, 900)
      }
    } catch {
      /* abhi ready nahi */
    }
  }, 150)
  window.setTimeout(reveal, 6500)

  let finished = false
  let timer = 0

  const finish = () => {
    if (finished) return
    finished = true
    if (timer) window.clearTimeout(timer)
    root.classList.add('is-done')
    document.body.classList.remove('has-intro')
    window.setTimeout(() => {
      root.hidden = true
      root.innerHTML = ''
      onDone()
    }, 650)
  }

  skip.addEventListener('click', (e) => {
    e.stopPropagation()
    finish()
  })

  /* 25 second baad apne aap skip. User zoom kare to bhi timer nahi badlega. */
  timer = window.setTimeout(() => finish(), FLOWER_SECONDS * 1000)
}
