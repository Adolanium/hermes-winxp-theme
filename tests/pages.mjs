import assert from 'node:assert/strict'
import path from 'node:path'
import { browser, page, settings, apply } from './renderer.mjs'

const home=page.locator('[data-slot=settings-home]')
const rows=home.locator('button.settings-home-row')
const errors=[]
page.on('pageerror',error=>errors.push(error.message))
async function shot(name){
 await page.mouse.move(1,1)
 await page.waitForTimeout(400)
 assert.equal(await page.getByText('Something broke in the interface').count(),0,name)
 if(process.env.SHOTS) await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
 console.log('Checked',name)
}
try {
 await apply(false)
 // Reject desktop-only requests offline. Keep the machine disconnected while
 // testing agent pages so their links don't turn into connection retry buttons.
 await page.evaluate(()=>{window.hermesDesktop={api:async()=>{throw new Error('Offline')}}})
 await settings.click()
 await home.waitFor()
 await shot('home')
 const view=page.locator('.xp-shortcut').first()
 await view.click()
 assert.equal(await home.getAttribute('data-xp-categories'),'')
 await shot('category')
 await view.click()
 await page.locator('.settings-home-search').click()
 await page.locator('[data-slot=command-input]').waitFor()
 await shot('search')
 await page.keyboard.press('Escape')
 await page.setViewportSize({width:820,height:620})
 await shot('small')
 await page.setViewportSize({width:1320,height:880})
 const names=await rows.locator('.global-settings-link-row-title').allTextContents()

  assert.equal(names.length,14)
 for(const i of [...names.keys()].filter(i=>names[i]!=='Providers & Keys').concat(names.indexOf('Providers & Keys'))){
   console.log(names[i])
   if(names[i]==='Providers & Keys') await page.evaluate(()=>{window.hermesDesktop.api=()=>new Promise(()=>{})})
   await rows.nth(i).click()
   await shot('s'+i)
   if(names[i]==='Notifications'){
    const toggle=page.locator('[data-slot=settings-content] [role=switch]').first()
    const before=await toggle.getAttribute('aria-checked')
    await toggle.click()
    assert.notEqual(await toggle.getAttribute('aria-checked'),before)
    await toggle.click()
    await page.locator('.xp-jump').last().click()
    await page.locator('.xp-shortcut').first().click()
    await home.waitFor()
   }
   if (names[i]==='Providers & Keys') {
    await page.locator('.portal-page-breadcrumb-link').last().click()
    await shot('agent')
    const links=page.locator('button.agent-overview-setting-row')
    const labels=await links.locator('.agent-overview-row-title').allTextContents()
    assert.ok(labels.length>=17)
    for(const [j,label] of labels.entries()){
      console.log('Opening',label)
      await links.getByText(label,{exact:true}).first().click()
      await shot('agent-'+j)
      if(await page.locator('[role=dialog]:visible').count()) await page.keyboard.press('Escape')
      if(!await links.count()){
        const parent=page.locator('.portal-page-breadcrumb-link').filter({hasText:'Hermes'}).last()
        if(await parent.isVisible()) await parent.click()
        else {
          await settings.click()
          await rows.nth(i).click()
          await page.locator('.portal-page-breadcrumb-link').last().click()
        }
      }
      await links.first().waitFor();await page.waitForTimeout(300)
    }
    await settings.click()
    await home.waitFor()
   }
   if(!await home.isVisible()) {
    const back=page.locator('[data-slot=overlay-back]')
    if(await back.isVisible()) await back.click()
    else {await page.locator('[data-nav-spot=chat]').first().click();await settings.click()}
    await home.waitFor()
   }
 }
 for(const nav of await page.locator('.portal-global-nav .portal-nav-row').all()){
   const label=await nav.locator('.portal-nav-row-label').textContent()
   await nav.click()
   await shot(label.replaceAll(' ','-'))
   if(label==='Hermes Market'){
    await page.getByRole('button',{name:'Install from Git'}).first().click()
    await shot('install')
    await page.keyboard.press('Escape')
    await page.getByRole('tab',{name:/Skills/}).first().click()
    await shot('skills')
   }
 }
 await home.waitFor()
 await apply(true)
 await shot('dark-settings')
 await page.locator('.xp-window-buttons .xp-close').click()
 await home.waitFor({state:'hidden'})
 await settings.click()
 await home.waitFor()
 await page.evaluate(()=>window.unloadTheme())
 assert.equal(await page.locator('.xp-explorer,.xp-window-buttons,[data-xp-caption]').count(),0)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
