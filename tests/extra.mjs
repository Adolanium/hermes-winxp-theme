import path from 'node:path'
import { browser, page, settings, apply } from './renderer.mjs'
async function capture(name){
 await page.waitForTimeout(450)
 if(process.env.SHOTS) await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
 console.log('Checked',name)
}
try {
 await apply(false)
 await page.evaluate(()=>{window.hermesDesktop={api:()=>new Promise(()=>{})}})
 const nav=page.locator('.portal-global-nav')
 await nav.locator('[data-nav-spot=capabilities]').click()
 await page.getByRole('tab',{name:/Messaging/}).first().click()
 await capture('messaging')
 await page.getByRole('tab',{name:/Apps/}).first().click()
 await page.getByRole('button',{name:/Add MCP server/}).first().click()
 await capture('server')
 await page.keyboard.press('Escape')
 await nav.locator('[data-nav-spot=artifacts]').click()
 for(const name of ['Images','Files','Links']){
  await page.getByRole('tab',{name:new RegExp(name)}).first().click()
  await capture(name)
 }
 await nav.locator('[data-nav-spot=cron]').click()
 await page.getByRole('button',{name:/New routine/}).first().click()
 await capture('routine')
 await page.getByText("Blank",{exact:true}).first().click();await capture("routine-blank")
 await page.keyboard.press('Escape')
 await settings.click()
 await page.locator('.settings-home-row').filter({hasText:'Machines'}).click()
 await capture('machines')
}finally{await browser.close()}
