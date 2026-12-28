import { existsSync, readFileSync } from 'node:fs'
import process from 'node:process'
import { parseEnv } from 'node:util'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { PAGES } from './src/data/deskPages.js'

/*
 * Site design switches (set in `.env` locally, or in the Vercel env vars;
 * redeploy / restart `npm run dev` after changing them).
 *
 *   VITE_CLEAR_DESK_DESIGN  on / true / 1 -> the Clear Desk design, four pages
 *                                            (entry: src/desk/main.jsx)
 *   VITE_CLEAR_DESK_THEME   green         -> Clear Desk in its first colours, pale green
 *                           anything else -> Frost Aurora, pale blue (src/desk/look.js)
 *   VITE_CLEAR_DESK_GLASS   off           -> no glass look for the box and the AirRAG panel
 *   VITE_IMMERSIVE_DESIGN   on / true / 1 -> the dark immersive 3D design
 *                                            (entry: src/immersive/main.jsx)
 *   neither                               -> the current light design
 *                                            (entry: src/main.jsx, unchanged)
 *
 * With both on, Clear Desk wins, so it can be tried without touching the other.
 *
 * The switch is applied at build time by swapping the page's entry script, so
 * only the chosen design is bundled and shipped — the designs never share CSS
 * or load each other's code.
 */
const isOn = (v) => ['on', 'true', '1'].includes(String(v ?? '').trim().toLowerCase())

const LEGACY_ENTRY = '/src/main.jsx'
const IMMERSIVE_ENTRY = '/src/immersive/main.jsx'
const DESK_ENTRY = '/src/desk/main.jsx'
const IMMERSIVE_FONTS =
  'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@400;500&family=Sora:wght@600;800&display=swap'

const GOOGLE_FONTS = /\s*<link href="https:\/\/fonts\.googleapis\.com\/css2[^"]*" rel="stylesheet" \/>/

function swapEntry(html, entry) {
  if (!html.includes(`src="${LEGACY_ENTRY}"`)) {
    throw new Error(`[design-switch] index.html no longer loads ${LEGACY_ENTRY}; update vite.config.js`)
  }
  return html.replace(`src="${LEGACY_ENTRY}"`, `src="${entry}"`)
}

function immersiveDesign() {
  return {
    name: 'axora-design-switch',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return {
          // Swap the current design's font families for the immersive set.
          html: swapEntry(html, IMMERSIVE_ENTRY).replace(GOOGLE_FONTS, ''),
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

/*
 * Clear Desk has several pages. Every one gets its own HTML file with its own
 * title and description (dist/about/index.html and so on), so a refresh, a
 * bookmark or a search engine finds a real page. They all load the same app.
 */
function deskDesign(theme, glass) {
  const frost = String(theme ?? '').trim().toLowerCase() !== 'green'
  const glassy = String(glass ?? '').trim().toLowerCase() !== 'off'
  const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  const pageAt = (url) => {
    const path = url.split(/[?#]/)[0].replace(/\/+$/, '') || '/'
    return PAGES.find((p) => p.path === path) ?? PAGES[0]
  }
  const named = (html, page) => {
    const out = html
      .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(page.title)}</title>`)
      .replace(/(<meta name="description" content=")[^"]*"/, (_, start) => `${start}${escape(page.description)}"`)
    if (!out.includes(escape(page.title)) || !out.includes(escape(page.description))) {
      throw new Error(`[design-switch] index.html has no title or description to fill in for ${page.path}`)
    }
    return out
  }

  return {
    name: 'axora-design-switch',
    enforce: 'post',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const page = ctx.server ? pageAt(ctx.originalUrl ?? '/') : PAGES[0]
        return {
          // Its fonts and its small tab icon are its own files; nothing is asked from Google.
          html: named(swapEntry(html, DESK_ENTRY), page)
            .replace('<html ', `<html ${frost ? 'data-look="frost" ' : ''}${glassy ? 'data-glass="on" ' : ''}`)
            .replace(GOOGLE_FONTS, '')
            .replace(/\s*<link rel="preconnect"[^>]*>/g, '')
            .replace('href="/axora-logo.png"', 'href="/src/desk/assets/icon.png"'),
          tags: [
            { tag: 'meta', attrs: { name: 'theme-color', content: frost ? '#f6f9fe' : '#fafdf8' }, injectTo: 'head' },
            // Page colour before any CSS arrives; the same as --bg in src/desk/desk.css.
            { tag: 'style', children: `html{background:${frost ? '#edf3fb' : '#e8f5e3'};color-scheme:light}`, injectTo: 'head' },
          ],
        }
      },
    },
    generateBundle(_, bundle) {
      const home = bundle['index.html']
      if (!home) throw new Error('[design-switch] no index.html in the build')
      for (const page of PAGES.slice(1)) {
        this.emitFile({ type: 'asset', fileName: `${page.path.slice(1)}/index.html`, source: named(String(home.source), page) })
      }
    },
  }
}

/*
 * On Vercel, api/contact.js runs by itself as /api/contact. This runs the same
 * file in `npm run dev`, with the SMTP_ values from `.env`, so the contact form
 * can be tried here. Those values stay in this process: only VITE_ ones can
 * reach the browser.
 */
function readSmtpSettings(mode) {
  const own = (all) => Object.fromEntries(Object.entries(all).filter(([name]) => name.startsWith('SMTP_')))
  // Vite's loadEnv cuts a password at "$" and, without quotes, at "#". Node's reader keeps it whole.
  const files = ['.env', '.env.local', `.env.${mode}`, `.env.${mode}.local`].filter((file) => existsSync(file))
  // Vite restarts inside the same process when `.env` changes. Remember what the terminal had set (that wins) and
  // drop the rest, or the old password would stay in use.
  const terminal = (globalThis.axoraSmtpFromTerminal ??= own(process.env))
  for (const name of Object.keys(own(process.env))) delete process.env[name]
  Object.assign(process.env, ...files.map((file) => own(parseEnv(readFileSync(file, 'utf8')))), terminal)
}

function contactApi(mode) {
  return {
    name: 'axora-contact-api',
    apply: 'serve',
    configureServer(server) {
      readSmtpSettings(mode)
      server.middlewares.use('/api/contact', async (req, res, next) => {
        try {
          let text = ''
          req.setEncoding('utf8')
          for await (const chunk of req) text += chunk
          // Like Vercel: the body is read on first use, and broken JSON throws there.
          Object.defineProperty(req, 'body', { get: () => JSON.parse(text) })
          const { default: handler } = await server.ssrLoadModule('/api/contact.js')
          await handler(req, res)
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const desk = isOn(env.VITE_CLEAR_DESK_DESIGN)
  const immersive = !desk && isOn(env.VITE_IMMERSIVE_DESIGN)
  const design = desk ? [deskDesign(env.VITE_CLEAR_DESK_THEME, env.VITE_CLEAR_DESK_GLASS), contactApi(mode)] : immersive ? [immersiveDesign()] : []

  return {
    // Clear Desk has no Tailwind.
    plugins: [...design, react(), ...(desk ? [] : [tailwindcss()])],
    // The dev pre-bundler scans index.html as written (before the entry swap),
    // so point it at the right entry instead — avoids a reload on first visit.
    ...(desk && { optimizeDeps: { entries: ['src/desk/main.jsx'] } }),
    ...(immersive && { optimizeDeps: { entries: ['src/immersive/main.jsx'] } }),
    // Three.js (~530 kB, ~133 kB gzipped) is its own chunk, loaded after first
    // paint — expected, so don't warn about it.
    ...(immersive && { build: { chunkSizeWarningLimit: 600 } }),
  }
})
