import { copyFile } from 'node:fs/promises'
import { defineConfig } from 'vite'

/**
 * GitHub Pages (and most static hosts) serve `404.html` for unknown paths.
 * Copying the built index there makes the key link `/key=<previewKey>` work.
 */
function keyPathFallback() {
  return {
    name: 'key-path-fallback',
    apply: 'build',
    async closeBundle() {
      const outDir = 'dist'
      try {
        await copyFile(`${outDir}/index.html`, `${outDir}/404.html`)
      } catch {
        /* index.html missing — nothing to copy */
      }
    },
  }
}

export default defineConfig({
  plugins: [keyPathFallback()],
})
