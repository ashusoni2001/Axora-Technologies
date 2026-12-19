import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/*
 * Site design switch — VITE_IMMERSIVE_DESIGN (set in `.env` locally, or in the
 * Vercel env vars; redeploy / restart `npm run dev` after changing it).
 *   on / true / 1      -> the immersive 3D design   (entry: src/immersive/main.jsx)
 *   anything else/unset -> the current light design (entry: src/main.jsx, unchanged)
 *
 * The switch is applied at build time by swapping the page's entry script, so
 * only the chosen design is bundled and shipped — the two designs never share
 * CSS or load each other's code.
 */
const isOn = (v) => ['on', 'true', '1'].includes(String(v ?? '').trim().toLowerCase())

const LEGACY_ENTRY = '/src/main.jsx'
const IMMERSIVE_ENTRY = '/src/immersive/main.jsx'
const IMMERSIVE_FONTS =
  'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@400;500&family=Sora:wght@600;800&display=swap'

function designSwitch(immersive) {
  return {
    name: 'axora-design-switch',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (!immersive) return html
        if (!html.includes(`src="${LEGACY_ENTRY}"`)) {
          throw new Error(`[design-switch] index.html no longer loads ${LEGACY_ENTRY}; update vite.config.js`)
        }
        return {
          html: html
            .replace(`src="${LEGACY_ENTRY}"`, `src="${IMMERSIVE_ENTRY}"`)
            // Swap the current design's font families for the immersive set.
            .replace(/\s*<link href="https:\/\/fonts\.googleapis\.com\/css2[^"]*" rel="stylesheet" \/>/, ''),
          tags: [
            { tag: 'link', attrs: { rel: 'stylesheet', href: IMMERSIVE_FONTS }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'theme-color', content: '#100d14' }, injectTo: 'head' },
            // Dark page colour before any CSS arrives — no white flash.
            { tag: 'style', children: 'html{background:#100d14;color-scheme:dark}', injectTo: 'head' },
          ],
        }
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const immersive = isOn(loadEnv(mode, process.cwd(), 'VITE_').VITE_IMMERSIVE_DESIGN)

  return {
    plugins: [designSwitch(immersive), react(), tailwindcss()],
    // The dev pre-bundler scans index.html as written (before the entry swap),
    // so point it at the immersive entry instead — avoids a reload on first visit.
    ...(immersive && { optimizeDeps: { entries: ['src/immersive/main.jsx'] } }),
    // Three.js (~530 kB, ~133 kB gzipped) is its own chunk, loaded after first
    // paint — expected, so don't warn about it.
    ...(immersive && { build: { chunkSizeWarningLimit: 600 } }),
  }
})
