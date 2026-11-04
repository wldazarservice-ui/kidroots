// Couvertures des episodes Moka & Libo : une belle image de l'episode + le titre, dans la zone 3:4 visible dans la grille Instagram
import puppeteer from 'puppeteer-core'
import path from 'node:path'
const dir = path.dirname(new URL(import.meta.url).pathname)
const EPS = [['moka_libo_ep01', 24.6, 'Épisode 1 · Le Japon', '🇯🇵'], ['moka_libo_ep02', 25.8, 'Épisode 2 · L’Égypte', '🇪🇬']]
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--force-color-profile=srgb'] })
const p = await b.newPage()
await p.setViewport({ width: 1080, height: 1920 })
for (const [ep, t, label, flag] of EPS) {
  await p.goto(`file://${dir}/${ep}.html`, { waitUntil: 'networkidle0' })
  await p.evaluate(() => window.ready())
  await p.evaluate(({ t, label, flag }) => {
    window.render(t)
    for (const id of ['cap', 'emM', 'emL', 'title']) document.getElementById(id).style.display = 'none'
    const d = document.createElement('div')
    d.style.cssText = 'position:absolute;left:0;width:1080px;top:290px;text-align:center;z-index:50'
    d.innerHTML = `<div class="fr" style="font-size:150px;line-height:1;color:#fff;text-shadow:0 8px 0 rgba(0,0,0,.15),0 20px 40px rgba(0,0,0,.35)"><span style="color:#FF7A00">Moka</span> <span style="font-size:110px">&amp;</span> <span style="color:#FFC400">Libo</span></div>
      <div class="fr" style="display:inline-block;margin-top:30px;background:#fff;border-radius:999px;padding:18px 48px;font-size:62px;box-shadow:0 12px 30px rgba(0,0,0,.2)">${label} <span class="e">${flag}</span></div>`
    document.body.appendChild(d)
  }, { t, label, flag })
  await new Promise((r) => setTimeout(r, 300))
  await p.screenshot({ path: path.join(dir, '..', 'instagram', 'couvertures_reels', `${ep}_couverture.jpg`), type: 'jpeg', quality: 92 })
}
await b.close()
