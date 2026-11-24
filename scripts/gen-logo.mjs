// Renders build/icon.svg into every raster the app, installers and README use.
//
//   npm run gen:logo
//
// Runs inside Electron so the SVG is rasterized by the same Chromium the app
// ships. macOS only: the .icns is assembled with iconutil.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { app, BrowserWindow } from 'electron'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const art = readFileSync(resolve(root, 'build/icon.svg'))
const artUrl = `data:image/svg+xml;base64,${art.toString('base64')}`

// Apple's icon grid keeps the squircle at 824px on a 1024px canvas; without
// the margin the icon looks oversized next to others in the Dock.
const APP_ICON_INSET = 100 / 1024

let win

async function render(size, { inset = 0, type = 'image/png' } = {}) {
  const dataUrl = await win.webContents.executeJavaScript(`(async () => {
    const img = new Image()
    img.src = ${JSON.stringify(artUrl)}
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = ${size}
    const pad = Math.round(${size} * ${inset})
    canvas.getContext('2d').drawImage(img, pad, pad, ${size} - 2 * pad, ${size} - 2 * pad)
    return canvas.toDataURL(${JSON.stringify(type)}, 0.95)
  })()`)
  return Buffer.from(dataUrl.split(',')[1], 'base64')
}

async function main() {
  app.dock?.hide()
  win = new BrowserWindow({ show: false })
  await win.loadURL('about:blank')

  const appIcon = await render(1024, { inset: APP_ICON_INSET })
  for (const file of ['build/icon.png', 'resources/icon.png', 'docs/logo.png']) {
    writeFileSync(resolve(root, file), appIcon)
  }

  writeFileSync(
    resolve(root, 'src/renderer/src/assets/logo.webp'),
    await render(256, { type: 'image/webp' })
  )

  const iconset = join(mkdtempSync(join(tmpdir(), 'datadock-icon-')), 'icon.iconset')
  mkdirSync(iconset)
  for (const points of [16, 32, 128, 256, 512]) {
    for (const scale of [1, 2]) {
      const suffix = scale === 2 ? '@2x' : ''
      writeFileSync(
        join(iconset, `icon_${points}x${points}${suffix}.png`),
        await render(points * scale, { inset: APP_ICON_INSET })
      )
    }
  }
  execFileSync('iconutil', ['-c', 'icns', iconset, '-o', resolve(root, 'build/icon.icns')])
  rmSync(dirname(iconset), { recursive: true })

  console.log('Wrote app icons, README logo and in-app logo from build/icon.svg')
  app.quit()
}

// Electron holds back `ready` until this module has finished loading, so a
// top-level await on it would never resolve.
app.whenReady().then(main)
