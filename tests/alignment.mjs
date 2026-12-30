// Exercise production slots in the packaged renderer. Use cloned rows to test
// alignment without external providers or saved user data.
import assert from 'node:assert/strict'
import path from 'node:path'
import { browser, page, settings, apply } from './renderer.mjs'
const view = async (name)=>{
  if (process.env.SHOTS) await page.screenshot({path:path.join(process.env.SHOTS,'alignment-'+name+'.png')})
}
async function check(name) {
  await page.waitForTimeout(350)
  const issues=await page.evaluate(()=>{
    const failures=[]
    const q=(s,root=document)=>root.querySelector(s)
    const all=(s,root=document)=>[...root.querySelectorAll(s)].filter(e=>e.offsetWidth && getComputedStyle(e).visibility!=='hidden')
    const r=el=>el.getBoundingClientRect()
    const rect=(s,p)=>r(q(s,p))
    const px=parseFloat
    const near=(label,a,b,epsilon=.75)=>{if(!(Math.abs(a-b)<=epsilon)) failures.push([label,a,b])}
    const aligned=(a,b,label)=>{ near(label+' left',a.left,b.left);near(label+' right',a.right,b.right) }
    const middle=el=>r(el).y+r(el).height/2
    const fit=(box,outer,label)=>{if(box.left<outer.left-1||box.right>outer.right+1) failures.push([label,box.left,box.right,outer.left,outer.right])}
    for(const frame of all('[data-slot=layout-cover],[data-slot=layout-tree]')){
      const s=getComputedStyle(frame)
      for(const corner of ['TopLeft','TopRight','BottomLeft','BottomRight']){
        near(frame.dataset.slot+' '+corner,px(s['border'+corner+'Radius']),corner.startsWith('Top')?8:0)
      }
      for(const part of ['::before','::after']){
        const mask=getComputedStyle(frame,part)
        if(mask.display!=='none'&&mask.content!=='none') failures.push([frame.dataset.slot,part,'native corner mask visible'])
      }
    }
    if(all('.portal-sidebar-sections').length){
      const outer=rect('.portal-sidebar-sections')
      const edge={left:outer.left+1,right:outer.right-1}
      for(const s of ['.portal-section-scroll','[data-slot=gateway-group]','[data-slot=gateway-heading]','[data-slot=agent-section] > .portal-section-header']){
        for(const box of all('.portal-sidebar-sections '+s)) aligned(r(box),edge,s)
      }
      aligned(rect('.portal-new-session'),outer,'new chat and tree')
      for(const g of all('[data-slot=agent-group]')) {
        const orb=rect('.portal-agent-orb',g)
        let previous
        for(const item of all('.portal-session-list > .portal-session-item',g)){
          const row=q('.portal-session-row',item)
          if(!row)continue
          const trunk=getComputedStyle(item,'::before'),elbow=getComputedStyle(item,'::after')
          near('vertical under avatar',r(item).left+px(trunk.left),orb.left+orb.width/2)
          near('branch meets row',r(item).left+px(elbow.left)+px(elbow.width),r(row).left)
          near('branch centered',r(item).top+px(elbow.top),middle(row))
          near('label centered',middle(q('.portal-session-title',item)),middle(row))
          if(previous)near('continuous guide',previous,r(item).top)
          previous=r(item).bottom-px(trunk.bottom)
          if(item.matches(':last-of-type'))near('last branch ends at midline',previous,middle(row))
          fit(r(row),edge,'row overflow')
        }
      }
      if(all('[data-panel-header]').length)near('caption baseline',middle(q('.portal-sidebar-head')),middle(q('[data-panel-header]')))
    }
    const tray=rect('.xp-bar')
    for(const el of all('.xp-bar > button')){fit(r(el),tray,'taskbar');near('taskbar midpoint',middle(el),tray.top+tray.height/2)}
    for(const el of all('[data-xp-caption]')){
      const window=r(el)
      for(const control of all('.xp-window-buttons button,[data-slot=overlay-chrome-end] button,[data-slot=overlay-back]',el)){
        near('title control midpoint',middle(control),window.top+px(getComputedStyle(el).borderTopWidth)+17,1)
        fit(r(control),window,'title control')
      }
      const buttons=all('.xp-window-buttons button,[data-slot=overlay-chrome-end] button',el).sort((a,b)=>r(a).x-r(b).x)
      if(buttons.length!==2) failures.push(['caption controls',buttons.length])
      for(const holder of all('.xp-window-buttons,[data-slot=overlay-chrome-end]',el)){
        const s=getComputedStyle(holder)
        if(s.backgroundColor!=='rgba(0, 0, 0, 0)'||s.backgroundImage!=='none') failures.push(['opaque caption backing',s.backgroundColor])
      }
      for(const button of buttons){
        near('caption button width',r(button).width,22)
        near('caption button height',r(button).height,22)
        if(getComputedStyle(button).backgroundImage==='none') failures.push(['missing caption art',button.className])
      }
      if(buttons.length===2){
        const [minimize,close]=buttons
        near('gap reveals title bar',r(close).left-r(minimize).right,3)
        near('caption button alignment',r(close).top,r(minimize).top)
        if(getComputedStyle(minimize).backgroundImage===getComputedStyle(close).backgroundImage) failures.push(['identical caption buttons'])
      }
      for(const child of all('.xp-explorer,.settings-home-row,.portal-page-header,.portal-page-breadcrumb,.global-settings-card,.agent-overview-card,.portal-page-tabs-list',el))fit(r(child),window,child.className)
      const side=q('.xp-explorer',el)
      if(side?.offsetWidth&&getComputedStyle(side).position==='absolute'){
        near('pane meets title',r(side).top,window.top+37)
        near('pane meets content',r(side).right,rect('[data-slot=settings-content]',el).left)
        near('pane meets frame',r(side).bottom,window.bottom-3)
      }
    }
    return failures
  })
  console.log(name,JSON.stringify(issues.slice(0,6)))
  if(issues.length) failed.push([name,issues.slice(0,6)])
  await view(name)
}
const failed=[]
try {
  await apply(false)
  await check('draft')
  await page.evaluate(()=>{
    const group=document.querySelector('[data-slot=agent-group]')
    const list=group.querySelector('.portal-session-list')
    const other=group.cloneNode(true)
    const seed=(g,name,titles)=>{
      g.querySelector('.portal-agent-name').textContent=name
      g.querySelector('.portal-agent-subtitle').textContent=titles.length+' chats'
      const list=g.querySelector('.portal-session-list')
      const row=list.firstElementChild.cloneNode(true)
      list.replaceChildren()
      for(const text of titles){
        const clone=row.cloneNode(true)
        clone.querySelector('.portal-session-title').textContent=text
        clone.querySelector('.portal-session-row').removeAttribute('data-provisional')
        if(text!=='Song of the sea') clone.querySelectorAll('[aria-current]').forEach(e=>e.removeAttribute('aria-current'))
        list.append(clone)
      }
    }
    seed(group,'Hermes',['Song of the sea','Travel budget','Poster references','Transit map'])
    seed(other,'Studio',['Storyboard','Type samples','Sound design for a staggered title sequence in five parts'])
    group.after(other)
  })
  for(const [width,height,scheme] of [[1280,720,'blue'],[1440,900,'olive'],[1366,768,'silver'],[1200,570,'blue']]){
    await page.setViewportSize({width,height})
    await page.evaluate(s=>document.documentElement.dataset.xpScheme=s,scheme)
    await check('tree-'+width)
  }
  await page.setViewportSize({width:1320,height:880})
  await settings.click()
  await page.locator('[data-slot=settings-home]').waitFor()
  await check('control')
  const close=page.locator('.xp-window-buttons .xp-close')
  const original=await close.boundingBox()
  await close.hover()
  assert.deepEqual(await close.boundingBox(),original)
  await page.mouse.move(680,760)
  for(const color of ['olive','silver','blue']){
    await page.evaluate(s=>document.documentElement.dataset.xpScheme=s,color)
    await check('control-'+color)
  }
  await page.locator('.xp-shortcut').first().click()
  await check('category')
  await page.locator('button.settings-home-row').filter({hasText:'Notifications'}).click()
  await check('notifications')
  await page.setViewportSize({width:820,height:620})
  await check('compact')
  assert.deepEqual(failed,[])
} finally {await browser.close()}
