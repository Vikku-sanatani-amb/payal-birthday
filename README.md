# Payal's Birthday — 23.07.2027

A personal birthday site that stays locked until **23 July 2027, 00:00 IST**.
Before that it shows a countdown vault; on the day it opens a promise page and
then the story: counters, timeline, photos, letter, cake and a last question.

Built with Vite, plain HTML/CSS/JS and Three.js for the ambient scene. No
backend, no accounts — content lives in `src/config.js`.

## Run locally

```sh
bun install
bun run dev
```

Then open the printed URL. To preview the unlocked site before the date, add the
preview key from `CONFIG.previewKey`:

```
http://127.0.0.1:5173/key=vikku_sanatani
```

## How it opens

1. **Until 23.07.2027** — locked vault with a live countdown.
2. **On the day** — the promise page comes first. Both promises have to be
   typed out in full and ticked; only then does anything else open.
3. **After that** — counters, timeline, photo wall, gallery, quotes, reasons,
   open-when cards, cake, letter and the "next time?" date question.

## Make it yours

- `src/config.js` — names, birthday, timeline, quotes, open-when cards,
  promises, photo paths and the song.
- `public/media/` — drop in the real photos (placeholders live in
  `public/media/placeholders/`).
- `CONFIG.music` — set an mp3 path to show the music button.

## Build

```sh
bun run build
```

`dist/` is a static build. `deploy.json` + `worker/index.js` serve it on
Freebuff Sites (or any static host / Cloudflare Worker with an `ASSETS`
binding).
