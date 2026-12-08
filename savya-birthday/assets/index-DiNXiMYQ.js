(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={herName:`Savya`,fullName:`Savya Pal`,fromName:`Mamu`,birthday:{year:2026,month:12,day:25},previewKey:`savya-2026`,tagline:`Ek chhoti si duniya, sirf tumhare liye.`,wish:{heading:`Tumhare liye, chhoti si jaan`,paragraphs:[`Savya, tum aayi aur ghar ki har cheez thodi si pyaari ho gayi. Tumhari hansi, tumhari masti, tumhari neend — sab kuch hum sab ka favourite hai.`,`Is birthday par humari ek hi dua hai: tum hamesha itni hi khush raho, itni hi muskao. Aur haan — mamu ke paas tumhare liye hamesha ek extra toffee hai.`],sign:`— Mamu`},gallery:[{file:`savya-01.jpg`,caption:`pink gown wali shopping`},{file:`savya-02.jpg`,caption:`nayi si duniya me`},{file:`savya-03.jpg`,caption:`aasman dekh rahi hai`},{file:`savya-04.jpg`,caption:`star wala suit`},{file:`savya-05.jpg`,caption:`yeh wali smile`},{file:`savya-06.jpg`,caption:`pari jaisi dress`},{file:`savya-07.jpg`,caption:`mamu ki godh me`},{file:`savya-08.jpg`,caption:`bas dekhta rehta hoon`},{file:`savya-09.jpg`,caption:`hum dono`},{file:`savya-10.jpg`,caption:`sabse pyaari jodi`},{file:`savya-11.jpg`,caption:`sheher ki sair`},{file:`savya-12.jpg`,caption:`chhoti si jaan`},{file:`savya-13.jpg`,caption:`pehla mahina`},{file:`savya-14.jpg`,caption:`nani ki bahon me`},{file:`savya-15.jpg`,caption:`mummy ki godh`},{file:`savya-16.jpg`,caption:`do pyaari aankhein`},{file:`savya-17.jpg`,caption:`mummy ke saath`},{file:`savya-18.jpg`,caption:`sabse safe jagah`},{file:`savya-19.jpg`,caption:`naming ceremony`},{file:`savya-20.jpg`,caption:`maa aur beti`}],game:{hint:`Har balloon par tap karo — saare phoot gaye to ek surprise milega.`,reward:`Yay! Saare balloon phoot gaye — ab Savya ke liye ek wish maango!`},letter:{heading:`Jab tum badi ho jao`,button:`Chitthi kholo`,greeting:`Pyari Savya,`,paragraphs:[`Ye chitthi tab ke liye hai jab tum badi ho jaogi aur ye sab khud padh sakogi. Tab tak ye site tumhare mama-papa ke phone me safe rahegi.`,`Tumse milne se pehle humein nahi pata tha ki itna chhota sa insaan itni badi khushi de sakta hai. Badi ho kar jo banna chaho, bano — bas khush rehna.`],sign:`— Mamu`},cake:{hint:`Cake par tap karo aur candles bujhao.`,done:`Wish granted! Happy Birthday, Savya!`}},t=[`#ff9ec4`,`#ffd166`,`#a9e5c9`,`#b9a7ff`,`#9fd4ff`,`#ffb3a7`],n=null,r=null,i=[],a=0,o=1;function s(e){n=e,n&&(r=n.getContext(`2d`),c(),window.addEventListener(`resize`,c))}function c(){n&&(o=Math.min(2,window.devicePixelRatio||1),n.width=Math.floor(window.innerWidth*o),n.height=Math.floor(window.innerHeight*o),n.style.width=`${window.innerWidth}px`,n.style.height=`${window.innerHeight}px`)}function l(){a||=requestAnimationFrame(u)}function u(){r&&n&&(r.setTransform(o,0,0,o,0,0),r.clearRect(0,0,window.innerWidth,window.innerHeight),i=i.filter(e=>e.life>0),i.forEach(e=>{if(e.vy+=.16,e.vx*=.995,e.x+=e.vx,e.y+=e.vy,e.rot+=e.vr,e.life-=e.y>window.innerHeight+60?1:.004,r.save(),r.globalAlpha=Math.max(0,Math.min(1,e.life)),r.translate(e.x,e.y),r.rotate(e.rot),r.fillStyle=e.color,e.shape===`heart`){let t=e.w/2;r.beginPath(),r.moveTo(0,t*.6),r.bezierCurveTo(t,-t*.2,t*.4,-t,0,-t*.5),r.bezierCurveTo(-t*.4,-t,-t,-t*.2,0,t*.6),r.fill()}else r.fillRect(-e.w/2,-e.h/2,e.w,e.h);r.restore()}),i.length?a=requestAnimationFrame(u):(a=0,r.clearRect(0,0,window.innerWidth,window.innerHeight)))}function d(e=window.innerWidth/2,n=window.innerHeight/2.4,r=40){for(let a=0;a<r;a+=1){let r=Math.random()*Math.PI*2,a=2.5+Math.random()*7;i.push({x:e,y:n,vx:Math.cos(r)*a,vy:Math.sin(r)*a-2.2,w:5+Math.random()*6,h:8+Math.random()*8,rot:Math.random()*Math.PI,vr:(Math.random()-.5)*.3,color:t[Math.floor(Math.random()*t.length)],life:1,shape:Math.random()<.25?`heart`:`rect`})}l()}function f(e=2200){let t=performance.now()+e,n=()=>{d(Math.random()*window.innerWidth,-30,4),performance.now()<t&&window.setTimeout(n,110)};n()}var p=198e5,m=12;function h(){return new URLSearchParams(window.location.search)}function g(){let e=h().get(`key`);if(e)return e;let t=window.location.pathname.match(/\/key=([^/?#]+)\/?$/i);if(!t)return null;try{return decodeURIComponent(t[1])}catch{return t[1]}}function _(){let t=g();return t?t.trim().toLowerCase()===String(e.previewKey||``).trim().toLowerCase():!1}function v(){if(_()){let e=h().get(`now`);if(e){let t=Date.parse(e);if(!Number.isNaN(t))return t}}return Date.now()}function y(){let{year:t,month:n,day:r}=e.birthday;return Date.UTC(t,n-1,r,0,0,0)-p}function b(){return _()||v()>=y()}var x=e=>String(Math.max(0,e)).padStart(2,`0`);function S(){let{day:t,month:n,year:r}=e.birthday;return`${x(t)}.${x(n)}.${r}`}function C(e){let t=Math.max(0,Math.floor(e/1e3));return{days:Math.floor(t/86400),hours:Math.floor(t%86400/3600),minutes:Math.floor(t%3600/60),seconds:t%60}}function w(t,n){let r=Array.from({length:m},()=>`<i></i>`).join(``),{day:i,month:a}=e.birthday;t.innerHTML=`
    <div class="gate">
      <div class="gate__sky" aria-hidden="true">
        <span class="gate__cloud gate__cloud--1"></span>
        <span class="gate__cloud gate__cloud--2"></span>
        <span class="gate__cloud gate__cloud--3"></span>
        <span class="gate__spark gate__spark--1">✦</span>
        <span class="gate__spark gate__spark--2">✦</span>
        <span class="gate__spark gate__spark--3">✦</span>
      </div>

      <div class="gate__hud" aria-hidden="true">
        <span>TX · ${x(i)}${x(a)}</span>
        <span class="gate__hud-live"><em></em> SURPRISE LOCKED</span>
      </div>

      <div class="gate__orb" aria-hidden="true"><i></i><i></i><i></i></div>
      <span class="gate__ghost" aria-hidden="true">${x(i)}.${x(a)}</span>

      <div class="gate__card">
        <p class="eyebrow">// ek chhota surprise</p>

        <div class="gate__unicorn">
          <img src="/savya-birthday/media/unicorn.jpg" alt="" />
        </div>

        <h1 class="gate__title">${e.herName} ke liye<br /><em>ek surprise</em></h1>
        <p class="gate__for">for <strong>${e.herName}</strong></p>

        <div class="count" role="timer">
          <div class="count__unit"><b data-unit="days">00</b><i>days</i></div>
          <div class="count__unit"><b data-unit="hours">00</b><i>hrs</i></div>
          <div class="count__unit"><b data-unit="minutes">00</b><i>min</i></div>
          <div class="count__unit"><b data-unit="seconds">00</b><i>sec</i></div>
        </div>

        <p class="gate__meta">unlocks <span>${S()} · 00:00 IST</span></p>

        <div class="signal" aria-hidden="true">
          <span class="signal__label">wait</span>
          <span class="signal__bars">${r}</span>
        </div>

        <p class="gate__teaser">${e.tagline}</p>
        <div class="gate__rule" aria-hidden="true"><i></i></div>
        <p class="gate__foot">private surprise · one little girl only</p>
      </div>

      <div class="gate__marquee" aria-hidden="true">
        <div>${S()} · 00:00 IST · FOR ${e.herName} · A LITTLE SURPRISE · ${S()} · 00:00 IST · FOR ${e.herName} · A LITTLE SURPRISE ·</div>
      </div>
    </div>
  `;let o={days:t.querySelector(`[data-unit="days"]`),hours:t.querySelector(`[data-unit="hours"]`),minutes:t.querySelector(`[data-unit="minutes"]`),seconds:t.querySelector(`[data-unit="seconds"]`)},s=t.querySelectorAll(`.signal__bars i`),c=0,l={},u=e=>{let t=1-Math.min(1,e/365),n=Math.max(1,Math.round(t*m));s.forEach((e,t)=>e.classList.toggle(`on`,t<n))},d=()=>{let e=y()-v();if(e<=0){window.clearInterval(c),n();return}let t=C(e);Object.keys(o).forEach(e=>{let n=x(t[e]);l[e]!==n&&(o[e].textContent=n,l[e]=n)}),u(t.days)};return d(),c=window.setInterval(d,1e3),document.addEventListener(`visibilitychange`,()=>{document.hidden||d()}),()=>window.clearInterval(c)}var T=`/savya-birthday/media/`,E=[`pink`,`mint`,`lav`,`blue`,`sun`,`peach`,`pink`];function D(){return`
    <span class="cake__candle" style="--i:0"><span class="cake__flame"></span></span>
    <span class="cake__candle" style="--i:1"><span class="cake__flame"></span></span>
    <span class="cake__candle" style="--i:2"><span class="cake__flame"></span></span>
  `}function O(t){t.innerHTML=`
    <section class="hero">
      <div class="hero__art">
        <img src="${T}hero.jpg" alt="Pastel unicorn on a cloud" />
      </div>
      <p class="eyebrow">25 · 12 · 2026</p>
      <h1 class="hero__title">Happy Birthday,<br /><span>${e.herName}</span></h1>
      <p class="hero__sub">${e.tagline}</p>
      <a class="scroll-hint" href="#wish">neeche scroll karo <i aria-hidden="true">↓</i></a>
    </section>

    <section id="wish" class="section">
      <p class="eyebrow">tumhare liye</p>
      <h2 class="section__title">${e.wish.heading}</h2>
      <div class="card wish">
        ${e.wish.paragraphs.map(e=>`<p>${e}</p>`).join(``)}
        <span class="sign">${e.wish.sign}</span>
      </div>
    </section>

    <section class="section">
      <p class="eyebrow">thodi si tasveerein</p>
      <h2 class="section__title">${e.herName} ki duniya</h2>
      <div class="gallery">
        ${e.gallery.map(e=>`
          <figure class="polaroid">
            <img src="${T}${e.file}" alt="${e.caption}" loading="lazy" />
            <figcaption>${e.caption}</figcaption>
          </figure>`).join(``)}
      </div>
    </section>

    <section class="section">
      <p class="eyebrow">ek chhota game</p>
      <h2 class="section__title">Balloon phodo!</h2>
      <p class="section__hint">${e.game.hint}</p>
      <div class="game" data-game></div>
      <p class="game__score"><b data-score>0</b> / ${E.length}</p>
      <div class="card game__reward" hidden>${e.game.reward}</div>
    </section>

    <section class="section">
      <p class="eyebrow">ek chitthi</p>
      <h2 class="section__title">${e.letter.heading}</h2>
      <div class="letter" data-letter>
        <button class="letter__btn" type="button">${e.letter.button} <i aria-hidden="true">💌</i></button>
        <div class="letter__paper">
          <p class="letter__hi">${e.letter.greeting}</p>
          ${e.letter.paragraphs.map(e=>`<p>${e}</p>`).join(``)}
          <p class="letter__sign">${e.letter.sign}</p>
        </div>
      </div>
    </section>

    <section class="section cake-section">
      <p class="eyebrow">cake time</p>
      <h2 class="section__title">Cake taiyaar hai!</h2>
      <p class="section__hint">${e.cake.hint}</p>

      <button class="cake" type="button" data-cake aria-label="Cake par tap karke candles bujhao">
        ${D()}
        <span class="cake__top"></span>
        <span class="cake__body"></span>
        <span class="cake__plate"></span>
        <span class="cake__slice"></span>
      </button>

      <p class="cake__done" hidden>${e.cake.done}</p>
    </section>

    <footer class="foot">made with pyaar · ${e.fromName} ke haath se</footer>
  `,k(t),A(t),j(t)}function k(e){let t=e.querySelector(`[data-game]`),n=e.querySelector(`[data-score]`),r=e.querySelector(`.game__reward`),i=0;E.forEach((e,a)=>{let o=document.createElement(`button`);o.type=`button`,o.className=`balloon balloon--${e}`,o.style.setProperty(`--d`,`${a%4*.45}s`),o.setAttribute(`aria-label`,`Balloon phodo`),o.innerHTML=`<span class="balloon__body"></span><span class="balloon__string"></span>`,o.addEventListener(`click`,()=>{if(o.classList.contains(`is-pop`))return;o.classList.add(`is-pop`),i+=1,n.textContent=String(i);let e=o.getBoundingClientRect();if(d(e.left+e.width/2,e.top+e.height/2,18),i===E.length){r.hidden=!1,f(1600);let e=r.getBoundingClientRect();d(window.innerWidth/2,e.top+20,40)}}),t.appendChild(o)})}function A(e){let t=e.querySelector(`[data-letter]`),n=t.querySelector(`.letter__btn`);n.addEventListener(`click`,()=>{t.classList.add(`is-open`),n.setAttribute(`aria-expanded`,`true`);let e=t.getBoundingClientRect();d(e.left+e.width/2,e.top+30,26)})}function j(e){let t=e.querySelector(`[data-cake]`),n=e.querySelector(`.cake__done`);t.addEventListener(`click`,()=>{t.classList.contains(`is-blown`)||(t.classList.add(`is-blown`),t.querySelectorAll(`.cake__flame`).forEach((e,t)=>{window.setTimeout(()=>e.classList.add(`is-out`),t*240)}),window.setTimeout(()=>{t.classList.add(`is-cut`),n.hidden=!1;let e=t.getBoundingClientRect();d(e.left+e.width/2,e.top+50,50),f(1800)},900))})}s(document.getElementById(`confetti`));var M=document.getElementById(`gate`),N=document.getElementById(`story`);document.title=`For ${e.herName} ♥`;function P(){if(M.hidden=!0,M.innerHTML=``,N.hidden=!1,document.body.classList.remove(`is-locked`),`scrollRestoration`in history&&(history.scrollRestoration=`manual`),window.scrollTo(0,0),_()){document.body.classList.add(`is-preview`);let e=document.createElement(`div`);e.className=`preview-ribbon`,e.textContent=`PREVIEW MODE`,document.body.appendChild(e)}O(N),document.body.classList.add(`is-booted`),d(window.innerWidth/2,window.innerHeight*.34,46)}b()?P():(document.body.classList.add(`is-locked`),M.hidden=!1,w(M,P));