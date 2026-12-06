import { copyFile, mkdir } from 'node:fs/promises'
import { defineConfig } from 'vite'
import { CONFIG } from './src/config.js'

/**
 * GitHub Pages (and most static hosts) serve `404.html` for unknown paths.
 * Copying the built index there makes `/key=<previewKey>` work everywhere.
 */
function keyPathFallback() {
  return {
    name: 'key-path-fallback',
    apply: 'build',
    async closeBundle() {
      try {
        await copyFile('dist/index.html', 'dist/404.html')
      } catch {
        /* index.html missing — nothing to copy */
      }
    },
  }
}

/**
 * Also publish a real `/key=<previewKey>/` page with a 200 status, so the
 * preview link never depends on the 404 fallback or its caching.
 */
function keyPathPage() {
  return {
    name: 'key-path-page',
    apply: 'build',
    async closeBundle() {
      const key = String(CONFIG.previewKey || '').trim()
      if (!key) return
      try {
        const dir = `dist/key=${key}`
        await mkdir(dir, { recursive: true })
        await copyFile('dist/index.html', `${dir}/index.html`)
      } catch {
        /* build output missing — nothing to copy */
      }
    },
  }
}

export default defineConfig({
  plugins: [keyPathFallback(), keyPathPage()],
})
