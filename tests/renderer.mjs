// Optional integration check against a packaged Hermes UI. No gateway, user
// profile, storage files or real desktop bridge are exposed to the test.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const base = path.resolve(process.env.HERMES_WEBAPP ||
  '/Applications/Hermes Agent.app/Contents/Resources/agent-payload/hermes-agent/apps/desktop/dist-webapp')
const source = fs.readFileSync(new URL('../desktop/plugin.js', import.meta.url), 'utf8')
  .replace("import { THEMES_AREA } from '@hermes/plugin-sdk'", "const THEMES_AREA = 'themes'")
  .replace('export default {', 'return {')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage({
  viewport: { width: 1320, height: 880 }, serviceWorkers: 'block', colorScheme: 'light',
  deviceScaleFactor: 1
})
page.setDefaultTimeout(5000)
await page.route('**/*', route => {
  const url = new URL(route.request().url())
  const file = path.join(base, url.pathname === '/' ? 'index.html' : url.pathname)
  if (url.origin !== 'http://localhost' || !file.startsWith(base + path.sep)) return route.abort()
  if (fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return route.fulfill({ path: file })
  return route.fulfill({ status: 404, json: {} })
})
await page.routeWebSocket('**/*', ws => ws.close())

const settings = page.locator('[data-slot=global-nav-settings]')
async function apply(dark) {
  await page.emulateMedia({ colorScheme: dark ? 'dark' : 'light' })
  // Allow the shell to apply its default scheme before simulating the
  // plugin loader's palette mapping and stylesheet registration.
  await page.waitForTimeout(500)
  await page.evaluate(({ source, dark }) => {
    if (!window.testTheme) {
      new Function(source)().register({
        register({ data }) { window.testTheme = data },
        onDispose(fn) { window.unloadTheme = fn }
      })
      const style = document.createElement('style')
      style.textContent = window.testTheme.customCSS
      document.head.append(style)
    }
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    root.style.colorScheme = dark ? 'dark' : 'light'
    root.dataset.hermesTheme = window.testTheme.name
    const colors = dark ? window.testTheme.darkColors : window.testTheme.colors
    const seeds = {
      'background-seed': colors.background, 'sidebar-seed': colors.sidebarBackground,
      'elevated-seed': colors.popover, 'card-seed': colors.card, 'bubble-seed': colors.userBubble
    }
    for (const [key, val] of Object.entries({ ...colors, ...seeds })) {
      root.style.setProperty('--theme-' + key.replace(/[A-Z]/g, m => '-' + m.toLowerCase()), val)
    }
  }, { source, dark })
}
await page.goto('http://localhost/')
await settings.waitFor()
await page.waitForTimeout(1000)
await page.keyboard.press('Escape')
await page.locator('.portal-new-session-main').click()
export { browser, page, settings, apply }
