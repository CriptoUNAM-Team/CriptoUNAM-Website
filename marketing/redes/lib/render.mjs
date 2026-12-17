/**
 * Servidor estático + Chrome headless: abre cada lámina, espera a que la
 * escena 3D y las fuentes estén listas y la guarda en PNG.
 *
 * Rutas servidas: /            → redes/
 *                 /pub/...     → criptounam/public/...
 */
import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright-core'

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json',
}

export function servir(raiz, publico) {
  const srv = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0])
    const base = url.startsWith('/pub/') ? publico : raiz
    const rel = url.startsWith('/pub/') ? url.slice(5) : url.slice(1)
    const p = path.resolve(base, rel)
    if (!p.startsWith(path.resolve(base)) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, { 'content-type': TIPOS[path.extname(p).toLowerCase()] || 'application/octet-stream' })
    fs.createReadStream(p).pipe(res)
  })
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok({ srv, puerto: srv.address().port })))
}

/** Chrome de Playwright ya descargado en la máquina (o el que digas en CHROME). */
export function buscarChrome() {
  if (process.env.CHROME) return process.env.CHROME
  const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright')
  if (!fs.existsSync(cache)) return undefined
  const dirs = fs.readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse()
  for (const d of dirs) {
    const p = path.join(cache, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')
    if (fs.existsSync(p)) return p
  }
  return undefined
}

export async function renderizar(laminas, { raiz, publico, salida }) {
  const { srv, puerto } = await servir(raiz, publico)
  const browser = await chromium.launch({
    executablePath: buscarChrome(),
    args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=metal', '--enable-unsafe-swiftshader'],
  })
  try {
    for (const l of laminas) {
      const page = await browser.newPage({ viewport: { width: l.w, height: l.h }, deviceScaleFactor: 2 })
      page.on('pageerror', (e) => console.error(`  ✗ ${l.id}: ${e.message}`))
      page.on('console', (m) => m.type() === 'error' && console.error(`  ! ${l.id}: ${m.text()}`))
      await page.goto(`http://127.0.0.1:${puerto}/${l.html}`)
      await page.evaluate(() => document.fonts.ready)
      if (l.tiene3d) await page.waitForFunction(() => window.__listo === true, null, { timeout: 120000 })
      await page.waitForTimeout(150)
      const destino = path.join(salida, l.png)
      fs.mkdirSync(path.dirname(destino), { recursive: true })
      await page.screenshot({ path: destino })
      await page.close()
      console.log('  ✓', l.png)
    }
  } finally {
    await browser.close()
    srv.close()
  }
}
