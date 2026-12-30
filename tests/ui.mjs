// Optional integration check against a packaged Hermes UI. No gateway, user
// profile, storage files or real desktop bridge are exposed to the test.
import assert from 'node:assert/strict'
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
const root=page.locator('html')
const start=page.locator('.xp-start')
const menu=page.locator('.xp-menu')
const dialog=page.locator('.xp-display')
const task=page.locator('.xp-task')
async function capture(name) {
  await page.waitForTimeout(400)
  if (process.env.SHOTS) await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
}
const click=(el,name)=>el.getByRole('button',{name,exact:true}).click()
const attr=async (key,val)=>assert.equal(await root.getAttribute('data-xp-'+key),val)
try {
  await apply(false)
  await start.waitFor()
  await capture('xp')
  await page.locator('.xp-time').click()
  const calendar=page.locator('.xp-calendar')
  await calendar.waitFor()
  await click(calendar,'Next month')
  await click(calendar,'Previous month')
  assert.equal(await calendar.locator('[aria-current=date]').count(),1)
  await capture('xp-clock')
  await page.keyboard.press('Escape')
  await calendar.waitFor({state:'hidden'})
  await start.click()
  await capture('xp-start')
  await page.keyboard.press('Escape')
  assert.ok(await menu.isHidden())
  await start.click()
  await click(menu,'Show desktop')
  await page.locator('[data-slot=layout-cover]').waitFor({state:'hidden'})
  await capture('xp-mini')
  await task.click()
  await page.locator('[data-slot=layout-cover]').waitFor()
  await page.locator('.xp-quick').click()
  await click(dialog,'Classic teal')
  await click(dialog,'Appearance')
  await click(dialog,'Silver')
  await capture('xp-preview')
  await attr('scheme','blue')
  await click(dialog,'Cancel')
  await attr('wall','meadow')
  await start.click()
  await click(menu,'Display Properties')
  await click(dialog,'Appearance')
  await click(dialog,'Olive Green')
  await click(dialog,'Apply')
  await attr('scheme','olive')
  await click(dialog,'OK')
  await capture('xp-olive')
  await start.click()
  await click(menu,'Silver')
  await attr('scheme','silver')
  await capture('xp-silver')
  await start.click()
  await click(menu,'Luna Blue')
  await start.click()
  await click(menu,'Settings')
  await page.locator('[data-slot=settings-home]').waitFor()
  await capture('xp-settings')
  await task.click()
  await page.locator('[data-slot=overlay-main]').waitFor({state:'hidden'})
  await task.click()
  await page.locator('[data-nav-spot=chat]').first().click()
  await page.locator('[data-slot=composer-rich-input]').first().click()
  await page.keyboard.type('Hello, Hermes!')
  await capture('xp-typed')
  for(const [width,height] of [[980,640],[760,540],[1440,920]]) {
    await page.setViewportSize({width,height})
    await capture('xp-'+width)
    const field=await page.locator('[data-slot=composer-rich-input]').first().boundingBox()
    assert.ok(field && field.width>40 && field.x+field.width<=width && field.y>=0 && field.y+field.height<=height-35)
  }
  await page.evaluate(()=>delete document.documentElement.dataset.hermesTheme)
  await start.waitFor({state:'detached'})
  await attr('scheme',null)
  await apply(true)
  await start.waitFor()
  await attr('scheme','blue')
  await capture('xp-dark')
  await page.evaluate(()=>window.unloadTheme())
  assert.equal(await page.locator('.xp-bar,.xp-menu,.xp-display').count(),0)
  console.log('Passed navigation, minimize, preferences, sizing, theme switching and disposal.')
} finally { await browser.close() }
