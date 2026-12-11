// Runs after `vite build` and gets dist/index.html ready to show on its own:
//   1. renders the page once and writes it into the HTML, so the content is there before any
//      JavaScript loads (Google, link previews, slow phones);
//   2. writes the styles into the HTML too, which saves a round trip before the first paint;
//   3. lets the JavaScript download after what the first screen needs.
// If it fails, the site still works: it renders in the browser.
import { readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'

const SLOT = '<!--app-->'
const STYLES = /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/
const SCRIPT = '<script type="module" '

const dist = (path) => new URL(`../dist${path}`, import.meta.url)

try {
  await build({
    logLevel: 'error',
    build: { ssr: 'src/entry-server.jsx', outDir: 'dist-ssr', copyPublicDir: false },
  })
  const { render } = await import(new URL('../dist-ssr/entry-server.js', import.meta.url))

  let html = await readFile(dist('/index.html'), 'utf8')
  if (!html.includes(SLOT)) throw new Error(`${SLOT} not found in dist/index.html`)

  const content = render()
  html = html.replace(SLOT, () => content)

  const [link, href] = html.match(STYLES) ?? []
  if (link) {
    const css = await readFile(dist(href), 'utf8')
    html = html.replace(link, () => `<style>${css}</style>`)
  }

  html = html.replace(SCRIPT, `${SCRIPT}fetchpriority="low" `)

  await writeFile(dist('/index.html'), html)
  console.log(`✓ page prerendered (${Math.round(html.length / 1024)} kB)`)
} catch (error) {
  console.warn('! prerender skipped, the page will render in the browser:', error)
}
