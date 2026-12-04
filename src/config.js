/**
 * ------------------------------------------------------------------
 *  YAHAN SAB KUCH BADALNA HAI — baaki files chhune ki zaroorat nahi.
 * ------------------------------------------------------------------
 *  Photos/videos `public/media/` folder mein daalo, phir neeche path
 *  badal do. Jaise: src: '/media/us-first-trip.jpg'
 */
export const CONFIG = {
  /* Naam */
  herName: 'Payal',
  yourName: 'Vivek',

  /* Unlock: 23 July 2027, 00:00 IST (device timezone se azaad) */
  birthday: { year: 2027, month: 7, day: 23 },

  /* Owner preview link: site/key=<ye key> (ya site?key=<ye key>) */
  previewKey: 'vikku_sanatani',

  tagline: 'Kuch yaadein, kuch ehsaas, kuch baatein — sab tumhare naam.',

  /* lambi journey ke liye naye sections */
  prologue: {
    line: 'Kuch kahaniyan kisi ek din se shuru nahi hoti — woh dheere dheere banti hain.',
    sub: 'Ye humari hai. 6 October 2023 se.',
  },

  counters: [
    { date: '2023-10-06', label: 'pehli baar dekha' },
    { date: '2023-10-27', label: 'baat shuru hui' },
    { date: '2023-11-28', label: 'pehli baar akele mile' },
    { date: '2023-12-09', label: 'pehla kiss' },
  ],

  quotes: [
    'Tumse baat karke lagta hai ki din bekaar nahi gaya.',
    'Tumhari hansi meri favourite cheez hai — duniya ki kisi cheez se zyada.',
    'Aur agar dobara shuru karna pade, main phir tumhe hi chunta.',
    'Tumse milne ke baad pata chala ki ghar kisi jagah ka nahi, kisi insaan ka hota hai.',
    'Main tumse har din thoda aur pyaar karta hoon, bina kisi hisaab ke.',
  ],

  openWhen: [
    {
      title: 'Jab udaas ho',
      note: 'Yaad rakhna — tum akele nahi ho. Ek message kar dena, main aa jaunga.',
    },
    {
      title: 'Jab mujhe miss karo',
      note: 'Main bhi tumhe miss karta hoon. Har din. Chhup ke nahi.',
    },
    {
      title: 'Jab ladai ho jaye',
      note: 'Gussa utar jane do, phir baat karte hain. Main tumhe kho nahi sakta.',
    },
    {
      title: 'Jab neend na aaye',
      note: 'Phone uthao. Main jaag raha hounga — 2 baje bhi.',
    },
    {
      title: 'Jab khush ho',
      note: 'Sabse pehle mujhe batao. Tumhari khushi meri favourite khabar hai.',
    },
    {
      title: 'Jab kisi ne dukha diya',
      note: 'Naam batao, baaki main dekh lunga. Pehle tum shaant ho jao.',
    },
    {
      title: 'Jab door lage',
      note: 'Door sirf kilometres hote hain. Main hamesha ek message ki doori pe hoon.',
    },
  ],

  promise: {
    title: 'Ek promise',
    intro: 'Aage badhne se pehle, dono promise khud type karo — jaisa likha hai, waisa hi.',
    lines: [
      'Main tumhe kabhi chhod ke nahi jaunga.',
      'Main jaldi settle ho ke tumse hi shaadi karungi.',
    ],
    accept: 'Main ye dono promise karti hoon',
    cta: 'Aage badho',
    later: 'Abhi nahi',
    laterMessage: 'Koi jaldi nahi. Par aage tabhi khulega jab tum haan karogi. 💛',
    question: 'Ab batao — next time kab mil rahe hain?',
    thanks: 'Pakka? Ye date main yaad rakhunga.',
  },

  miniMemories: [
    { title: 'Pehli "hi"', note: '27 October 2023 — ek chhota message, bada badlaav.' },
    { title: 'Woh pehli mulaqat', note: '28 November 2023 — dil tez, shabd kam.' },
    { title: '9 December', note: 'Woh pehla kiss — jaise waqt ruk gaya.' },
    { title: 'Kurukshetra', note: '15 March 2024 — mera birthday, tumhare saath.' },
    { title: 'Late night baatein', note: 'Neend gayi, par tumse baat nahi.' },
    { title: 'Tumhara "khana khaya?"', note: 'Chhoti baat, par pura din theek kar deti hai.' },
  ],

  future: [
    { title: 'Agla birthday', note: 'Is baar cake main laaunga.' },
    { title: 'Pehla trip', note: 'Pahad, chai, aur sirf hum dono.' },
    { title: 'Bahut saari photos', note: 'Jo abhi tak li nahi.' },
    { title: 'Aur bhi bahut kuch', note: 'List lambi hai — zindagi chhoti.' },
  ],

  /* Personal letter — site pe typewriter effect se khulta hai */
  letter: `Payal,

Mujhe yaad hai 6 October 2023 — pehli baar tumhe dekha tha. Tab nahi pata tha ki 27 October ko baat shuru hogi, 28 November ko pehli baar akele milenge, aur 9 December ko sab kuch itna khaas ho jayega.

Is saal mera birthday Kurukshetra mein tumhare saath tha, aur mujhe lagta hai wahi sabse achha birthday tha — kyunki tum wahan thi.

Ye chhoti si duniya meri taraf se tumhare liye hai. Hamesha khush raho, aur mujhe apni zindagi mein bane rehne do.

— Vivek`,

  /* 6 cards — apne hisaab se badal lo */
  reasons: [
    {
      title: 'Tumhari hansi',
      body: 'Tum haso to lagta hai sab kuch theek ho jayega.',
      image: '/media/gallery-23.jpg',
      position: 'center 18%',
    },
    {
      title: 'Tumhari baatein',
      body: 'Raat 2 baje bhi tumse baat karna kabhi boring nahi lagta.',
      image: '/media/gallery-24.jpg',
      position: 'center 8%',
    },
    {
      title: 'Tumhara patience',
      body: 'Meri sabse badi galtiyon pe bhi tumne mujhe samjhaya, chhoda nahi.',
      image: '/media/gallery-25.jpg',
      position: 'center 25%',
    },
    {
      title: 'Tumhara dil',
      body: 'Tum jitna pyaar deti ho, uska hisaab nahi.',
      image: '/media/gallery-26.jpg',
      position: 'center 15%',
    },
    {
      title: 'Chhoti chhoti baatein',
      body: 'Tumhara "khana khaya?" — din ban jaata hai.',
      image: '/media/gallery-27.jpg',
      position: 'center 25%',
    },
    {
      title: 'Tumhara saath',
      body: 'Kurukshetra wala din ho ya normal din, tumhare saath sab special hai.',
      image: '/media/gallery-28.jpg',
      position: '45% center',
    },
  ],

  /* Timeline — jitni yaadein, utne stops */
  timeline: [
    {
      date: '6 October 2023',
      title: 'Pehli baar dekha',
      caption: 'Pehli nazar. Tab pata bhi nahi tha ki ye shuruaat hai.',
      media: { type: 'image', src: '/media/payal.jpg', position: 'center 26%' },
    },
    {
      date: '27 October 2023',
      title: 'Baat shuru hui',
      caption: 'Ek chhoti si "hi" se sab kuch badal gaya.',
      media: { type: 'image', src: '/media/chat-first.jpg', fit: 'contain', position: 'center' },
    },
    {
      date: '28 November 2023',
      title: 'Pehli baar akele mile',
      caption: 'Woh din, jab time ruk sa gaya tha.',
      media: { type: 'image', src: '/media/first-meet.jpg', position: 'center 30%' },
    },
    {
      date: '9 December 2023',
      title: 'Pehla kiss',
      caption: 'Sabse pehla, sabse yaadgaar moment.',
      media: { type: 'image', src: '/media/first-kiss.jpg', position: 'center 28%' },
    },
    {
      date: '15 March 2024',
      title: 'Kurukshetra — mera birthday',
      caption: 'Mera birthday, tumhare saath. Best one.',
      media: { type: 'image', src: '/media/kurukshetra.jpg', position: 'center 26%' },
    },
  ],

  /* 3D carousel */
  gallery: [
    { src: '/media/payal.jpg', caption: 'Pehli nazar', position: 'center 3%' },
    { src: '/media/gallery-1.jpg', caption: 'Saath', position: 'center 6%' },
    { src: '/media/gallery-2.jpg', caption: 'Chashme wali', position: 'center 10%' },
    { src: '/media/gallery-3.jpg', caption: 'Baahon mein', position: 'center 8%' },
    { src: '/media/gallery-4.jpg', caption: 'Raat ki baat', position: 'center 14%' },
    { src: '/media/gallery-5.jpg', caption: 'Peace', position: 'center 30%' },
    { src: '/media/gallery-6.jpg', caption: 'Saath saath', position: 'center 45%' },
    { src: '/media/gallery-7.jpg', caption: 'Denim wale', position: 'center 30%' },
    { src: '/media/gallery-8.jpg', caption: 'Video call', position: 'center 18%' },
    { src: '/media/gallery-9.jpg', caption: 'Dhoop mein', position: 'center 35%' },
    { src: '/media/gallery-10.jpg', caption: 'Love frame', position: 'center 50%' },
    { src: '/media/gallery-11.jpg', caption: 'Cherry wale din', position: 'center 50%' },
    { src: '/media/gallery-12.jpg', caption: 'Nazar', position: 'center 25%' },
    { src: '/media/gallery-13.jpg', caption: 'Muskaan', position: 'center 20%' },
    { src: '/media/gallery-14.jpg', caption: 'Gore wala pyaar', position: 'center 18%' },
    { src: '/media/gallery-15.jpg', caption: 'Tuesday', position: 'center 8%' },
    { src: '/media/gallery-16.jpg', caption: 'Hearts', position: 'center 45%' },
    { src: '/media/gallery-17.jpg', caption: 'Pink jacket', position: 'center 30%' },
    { src: '/media/gallery-18.jpg', caption: 'Emoji wali', position: 'center 24%' },
    { src: '/media/gallery-19.jpg', caption: 'Collage', position: 'center 28%' },
    { src: '/media/gallery-20.jpg', caption: 'Bench par', position: 'center 10%' },
    { src: '/media/gallery-21.jpg', caption: 'Gale lagake', position: 'center 6%' },
    { src: '/media/gallery-22.jpg', caption: 'Ek pyaar bhara kiss', position: '45% center' },
    { src: '/media/gallery-23.jpg', caption: 'Tumhari hansi', position: 'center 16%' },
    { src: '/media/gallery-24.jpg', caption: 'Tumhari baatein', position: 'center 8%' },
    { src: '/media/gallery-25.jpg', caption: 'Tumhara patience', position: 'center 24%' },
    { src: '/media/gallery-26.jpg', caption: 'Tumhara dil', position: 'center 18%' },
    { src: '/media/gallery-27.jpg', caption: 'Chhoti chhoti baatein', position: 'center 28%' },
    { src: '/media/gallery-28.jpg', caption: 'Tumhara saath', position: 'center 45%' },
  ],

  /* Cinema slot: video aane pe { src, poster, caption } bhar do.
     Abhi null hai to ek tasteful "coming soon" frame dikhega. */
  featureVideo: null,

  /* Music: local mp3 ho to { type: 'file', src: '/media/song.mp3' }
     YouTube ho to { type: 'youtube', id: 'VIDEO_ID' }
     Abhi null hai to music button nahi dikhega. */
  music: null,

  /* Easter egg: jahan bhi ye spelling type ho, secret khulta hai */
  secret: {
    trigger: 'payal',
    message: 'Tumne secret dhoondh liya. Bas itna kehna hai — I love you, always.',
    photo: '/media/payal.jpg',
  },
}
