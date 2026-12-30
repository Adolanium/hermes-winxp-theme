import assert from 'node:assert/strict'
import path from 'node:path'
import { browser, page, settings, apply } from './renderer.mjs'

const home=page.locator('[data-slot=settings-home]')
const rows=home.locator('button.settings-home-row')
const errors=[]
const searches=new Set()
page.on('pageerror',error=>errors.push(error.message))
async function checkSegments(name){
 const controls=page.locator('[data-xp-caption] [data-slot=segmented-control]:visible')
 const issues=await controls.evaluateAll(groups=>{
   const errors=[]
   const rect=el=>el.getBoundingClientRect()
   const near=(a,b)=>Math.abs(a-b)<.6
   for(const group of groups){
     const frame=rect(group)
     const buttons=[...group.querySelectorAll(':scope > button')].filter(el=>el.offsetWidth)
     const search=group.closest('.catalog-toolbar-main')?.querySelector('[data-slot=search-field]')
     if(search && (!near(frame.top,rect(search).top)||!near(frame.bottom,rect(search).bottom)))
       errors.push('Filter height differs from search')
     for(const [i,b] of buttons.entries()){
       const r=rect(b), s=getComputedStyle(b)
       if(!near(r.top,frame.top+1)||!near(r.bottom,frame.bottom-1))
         errors.push([b.textContent,'uneven height',r.height,frame.height])
       if(s.borderBlockWidth!=='0px'||s.borderInlineEndWidth!=='0px'||s.borderInlineStartWidth!==(i?'1px':'0px'))
         errors.push([b.textContent,'extra border',s.borderWidth])
     }
     const boxes=buttons.map(rect).sort((a,b)=>a.left-b.left)
     for(const [i,b] of boxes.entries()){
       if(!near(b.left,i?boxes[i-1].right:frame.left+1))errors.push([group.textContent,'gap between buttons'])
     }
     if(boxes.length&&!near(boxes.at(-1).right,frame.right-1))errors.push([group.textContent,'trailing gap'])
   }
   return errors
 })
 assert.deepEqual(issues,[],name+' segmented controls')
}
async function shot(name){
 await page.mouse.move(1,1)
 await page.waitForTimeout(400)
 assert.equal(await page.getByText('Something broke in the interface').count(),0,name)
 await checkSegments(name)
 const offsets=await page.locator('.agent-sheet-close:visible,.discovery-tray-header button:visible').evaluateAll(buttons=>{
   const mid=el=>{const r=el.getBoundingClientRect();return r.top+r.height/2}
   return buttons.map(b=>mid(b)-mid(b.closest('.agent-sheet-toprow,.discovery-tray-header')))
 })
 assert.ok(offsets.every(dy=>Math.abs(dy)<=.5),name+' caption button offset: '+offsets)
 const tabs=await page.locator('.portal-page-tabs-list [role=tab]:visible').evaluateAll(buttons=>buttons.map(button=>{
   const label=button.querySelector('.portal-page-tab-label')
   const count=button.querySelector('.portal-page-tab-count')
   const mid=el=>{const r=el.getBoundingClientRect();return r.top+r.height/2}
   return [label.textContent,count?.offsetWidth?mid(count)-mid(label):0]
 }))
 for(const [label,dy] of tabs)assert.ok(Math.abs(dy)<=.5,name+' tab count offset for '+label+': '+dy)
 const fields=await page.locator(':is(.conn-search,[data-slot=search-field],[data-slot=command-input-wrapper]):visible input:visible').evaluateAll(inputs=>inputs.map(input=>{
   const box=input.parentElement, icon=box.querySelector('svg')
   const bounds=el=>el.getBoundingClientRect()
   const style=getComputedStyle(input), frame=getComputedStyle(box)
   return {
     label:input.placeholder,kind:box.dataset.slot||box.className,
     border:style.borderWidth,shadow:style.boxShadow,padding:parseFloat(frame.paddingInlineStart),
     leading:bounds(input).left-bounds(box).left,
     gap:icon?bounds(input).left-bounds(icon).right:null,
     trailing:bounds(box).right-bounds(input).right
   }
 }))
 for(const f of fields){
   searches.add(f.kind)
   const label=name+' '+JSON.stringify(f)
   assert.equal(f.border,'0px',label)
   assert.equal(f.shadow,'none',label)
   assert.ok(f.padding>=8 && f.leading>=8 && f.trailing>=8,label)
   if(f.gap!==null)assert.ok(f.gap>=6,label)
 }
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
      if(label==='Conversation style') {
        await page.setViewportSize({width:1280,height:720})
        await shot('agent-style-720')
        const sheet=page.locator('.agent-sheet-body:visible')
        assert.ok(await sheet.evaluate(el=>el.scrollHeight<=el.clientHeight),'More settings should fit at 720p')
        await page.setViewportSize({width:1320,height:880})
      }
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
    const buttons=page.locator('.catalog-quick-filters [data-slot=segmented-control] > button')
    const bounds=()=>buttons.evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()))
    const initial=await bounds()
    assert.equal(initial.length,2)
    await buttons.last().click()
    await shot('market-installed')
    assert.equal(await buttons.last().getAttribute('aria-pressed'),'true')
    assert.deepEqual(await bounds(),initial)
    await buttons.first().press('Space')
    assert.equal(await buttons.first().getAttribute('aria-pressed'),'true')
    assert.deepEqual(await bounds(),initial)
    await page.getByRole('button',{name:'Install from Git'}).first().click()
    await shot('install')
    await page.keyboard.press('Escape')
    await page.getByRole('tab',{name:/Skills/}).first().click()
    await shot('skills')
   }
 }
 await home.waitFor()
 for(const kind of ['conn-search','search-field','command-input-wrapper'])assert.ok(searches.has(kind),kind)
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
