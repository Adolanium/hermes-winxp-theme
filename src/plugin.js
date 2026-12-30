// Generated from src/ by build.mjs. All conversation state stays in Hermes.
import { THEMES_AREA } from '@hermes/plugin-sdk'

const id = 'hermes-xp'
const fontSans = 'Tahoma, "Segoe UI", Arial, sans-serif'
const colors = {
  background:'#ffffff', foreground:'#101010', card:'#ffffff', cardForeground:'#101010',
  muted:'#ece9d8', mutedForeground:'#505362', popover:'#ffffff', popoverForeground:'#101010',
  primary:'#1459bd', primaryForeground:'#ffffff', secondary:'#ece9d8', secondaryForeground:'#101010',
  accent:'#d9e9ff', accentForeground:'#0b3676', midground:'#0046a8', midgroundForeground:'#ffffff',
  destructive:'#b11d13', destructiveForeground:'#ffffff', border:'#aca899', input:'#7f9db9',
  ring:'#1459bd', composerRing:'#7f9db9', sidebarBackground:'#ece9d8', sidebarBorder:'#aca899',
  userBubble:'#eaf4ff', userBubbleBorder:'#b1cae8'
}
const customCSS = `/*theme*/`

function mount(ctx) {
  const root = document.documentElement
  const schemes = { blue:'Luna Blue', olive:'Olive Green', silver:'Silver' }
  const key = 'hermes-xp.scheme'
  let scheme = 'blue'
  try {
    const saved = localStorage.getItem(key)
    if (Object.hasOwn(schemes, saved)) scheme = saved
  } catch {}
  let cleanup
  function enable() {
    const events = new AbortController()
    const listen = (el, type, fn, capture=false) => el.addEventListener(type,fn,{signal:events.signal,capture})
    function make(parent, tag, cls, label='') {
      const el = document.createElement(tag)
      el.className = 'xp-' + cls
      el.textContent = label
      parent.append(el)
      return el
    }
    function button(parent, cls, label, action, icon) {
      const b = make(parent,'button',cls,label)
      b.type = 'button'
      if (icon) b.style.setProperty('--icon','var(--icon-'+icon+')')
      b.onclick = action
      return b
    }
    root.dataset.xpScheme = scheme
    const bar = make(document.body,'div','bar')
    const menu = make(document.body,'nav','menu')
    menu.id = 'hermes-xp-start'
    menu.setAttribute('aria-label','Start')
    menu.hidden = true
    function close() {
      menu.hidden = true
      start.setAttribute('aria-expanded','false')
    }
    function restore() {
      delete root.dataset.xpMin
      task.setAttribute('aria-pressed','true')
      task.title = 'Show desktop'
    }
    function toggle() {
      close()
      if (root.hasAttribute('data-xp-min')) return restore()
      root.dataset.xpMin = ''
      task.setAttribute('aria-pressed','false')
      task.title = 'Restore workspace'
      task.focus()
    }
    const start = button(bar,'start','start',()=>{
      if (!menu.hidden) return close()
      populate()
      menu.hidden = false
      start.setAttribute('aria-expanded','true')
      menu.querySelector('button')?.focus({preventScroll:true})
    },'flag')
    start.setAttribute('aria-controls',menu.id)
    const task = button(bar,'task','Hermes Agent',toggle,'chat')
    restore()
    close()
    const time = make(bar,'button','time')
    const calendar = make(document.body,'section','calendar')
    calendar.popover = 'auto'
    calendar.setAttribute('aria-label','Calendar')
    time.popoverTargetElement = calendar
    time.setAttribute('aria-label','Calendar')
    let month
    function renderMonth() {
      calendar.replaceChildren()
      make(calendar,'header','title','Calendar')
      const head = make(calendar,'div','month')
      function move(offset) {
        month.setMonth(month.getMonth()+offset)
        renderMonth()
        calendar.querySelector(offset<0?'button':'button:last-child').focus()
      }
      const back = button(head,'action','‹',()=>move(-1))
      back.setAttribute('aria-label','Previous month')
      make(head,'span','date',month.toLocaleDateString([], {month:'long',year:'numeric'}))
      const next = button(head,'action','›',()=>move(1))
      next.setAttribute('aria-label','Next month')
      const days = make(calendar,'div','days')
      for (let i=0;i<7;i++) make(days,'b','weekday',new Date(2023,0,i+1).toLocaleDateString([], {weekday:'narrow'}))
      const now = new Date()
      const d = new Date(month)
      for (; d.getMonth()===month.getMonth(); d.setDate(d.getDate()+1)) {
        const cell = make(days,'span','day',String(d.getDate()))
        if (d.getDate()===1) cell.style.gridColumnStart = String(d.getDay()+1)
        if (d.toDateString()===now.toDateString()) cell.setAttribute('aria-current','date')
      }
    }
    calendar.onbeforetoggle = e=>{
      if (e.newState==='open') {
        month = new Date()
        month.setDate(1)
        renderMonth()
      }
    }
    function tick() {
      const now = new Date()
      time.textContent = now.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})
      time.title = now.toLocaleDateString([], {dateStyle:'full'})
    }
    tick()
    const timer = setInterval(tick,10000)
    const dialog = make(document.body,'dialog','display')
    dialog.setAttribute('aria-label','Display Properties')
    const title = make(dialog,'header','title','Display Properties')
    const dismiss = button(title,'close','',()=>dialog.close())
    dismiss.setAttribute('aria-label','Close')
    const panel = make(dialog,'div','panel')
    const tabs = make(panel,'div','tabs')
    const preview = make(panel,'div','preview')
    preview.setAttribute('aria-hidden','true')
    const sample = make(preview,'div','sample')
    make(sample,'div','sample-title','Hermes Agent')
    make(sample,'div','sample-body','Message text')
    const choices = make(panel,'div','choices')
    const footer = make(dialog,'footer','footer')
    const backgrounds = {meadow:'Meadow',azure:'Azure',teal:'Classic teal'}
    let wallpaper = 'meadow'
    try {
      const saved = localStorage.getItem(key+'.wall')
      if (Object.hasOwn(backgrounds,saved)) wallpaper = saved
    } catch {}
    root.dataset.xpWall = wallpaper
    let draftScheme, draftWall
    function update() {
      dialog.dataset.xpScheme = draftScheme
      dialog.dataset.xpWall = draftWall
      for (const el of choices.children) {
        el.setAttribute('aria-pressed',String(el.dataset.value===(appearance.getAttribute('aria-pressed')==='true'?draftScheme:draftWall)))
      }
      apply.disabled = scheme===draftScheme && wallpaper===draftWall
    }
    function showChoices(isAppearance) {
      appearance.setAttribute('aria-pressed',String(isAppearance))
      desktop.setAttribute('aria-pressed',String(!isAppearance))
      choices.replaceChildren()
      for (const [value,label] of Object.entries(isAppearance?schemes:backgrounds)) {
        const b = button(choices,'choice',label,()=>{
          if (isAppearance) draftScheme = value
          else draftWall = value
          update()
        })
        b.dataset.value = value
      }
      update()
    }
    const desktop = button(tabs,'tab','Desktop',()=>showChoices(false))
    const appearance = button(tabs,'tab','Appearance',()=>showChoices(true))
    function save() {
      scheme = root.dataset.xpScheme = draftScheme
      wallpaper = root.dataset.xpWall = draftWall
      try {
        localStorage.setItem(key,scheme)
        localStorage.setItem(key+'.wall',wallpaper)
      } catch {}
      update()
    }
    button(footer,'action','OK',()=>{ save(); dialog.close() })
    button(footer,'action','Cancel',()=>dialog.close())
    const apply = button(footer,'action','Apply',save)
    function properties() {
      close()
      draftScheme = scheme
      draftWall = wallpaper
      showChoices(false)
      dialog.showModal()
    }
    const quick = button(bar,'quick','',properties,'settings')
    quick.title = 'Display Properties'
    quick.setAttribute('aria-label',quick.title)
    task.before(quick)
    function populate() {
      menu.replaceChildren()
      make(menu,'div','user','Hermes Agent')
      const columns = make(menu,'div','columns')
      const left = make(columns,'div','programs')
      const right = make(columns,'div','options')
      function shortcut(el,label,icon,parent) {
        if (!el) return
        button(parent,'link',label,()=>{
          close()
          restore()
          el.click()
        },icon)
      }
      const nav = document.querySelector('.portal-global-nav')
      shortcut(document.querySelector('.portal-new-session-main'),'New chat','chat',left)
      shortcut(nav?.querySelector('.portal-nav-search-btn'),'Search','search',left)
      for (const el of nav?.querySelectorAll('.portal-nav-row') || []) {
        const label = el.querySelector('.portal-nav-row-label')?.textContent || el.getAttribute('aria-label')
        if (!label) continue
        const spot = el.dataset.navSpot
        const foot = el.closest('.portal-rail-foot')
        shortcut(el,label,el.matches('[data-slot=global-nav-settings]')?'settings':
          ['profiles','capabilities','notifications','artifacts','cron','chat'].includes(spot)?spot:'market',foot?right:left)
      }
      button(right,'link','Display Properties',properties,'settings')
      make(right,'h3','caption','Color scheme')
      for (const [value,label] of Object.entries(schemes)) {
        const b = button(right,'scheme',label,()=>{
          scheme = root.dataset.xpScheme = value
          try { localStorage.setItem(key,value) } catch {}
          close()
          start.focus()
        })
        b.dataset.color = value
        b.setAttribute('aria-pressed',String(value===scheme))
      }
      button(menu,'desktop',root.hasAttribute('data-xp-min')?'Restore workspace':'Show desktop',toggle,'settings')
    }
    listen(document,'pointerdown',e=>{
      if (!menu.contains(e.target) && !start.contains(e.target)) close()
    },true)
    listen(document,'click',e=>{
      if (e.target.closest?.('.portal-global-nav')) restore()
    },true)
    listen(document,'focusin',e=>{
      if (!menu.contains(e.target) && e.target!==start) close()
      if (e.target.closest?.('[data-slot=layout-cover],[data-slot=overlay-main]')) restore()
    })
    listen(document,'keydown',e=>{
      if (menu.hidden) return
      if (e.key==='Escape') { e.preventDefault(); e.stopPropagation(); close(); start.focus() }
      if (['ArrowUp','ArrowDown'].includes(e.key)) {
        e.preventDefault()
        const items = [...menu.querySelectorAll('button')]
        items[(items.indexOf(document.activeElement)+(e.key==='ArrowUp'?-1:1)+items.length)%items.length].focus()
      }
    },true)
    return ()=>{
      events.abort()
      clearInterval(timer)
      calendar.remove()
      dialog.remove()
      delete root.dataset.xpWall
      menu.remove()
      bar.remove()
      delete root.dataset.xpMin
      delete root.dataset.xpScheme
    }
  }
  function sync() {
    if (root.dataset.hermesTheme===id && root.dataset.shell==='portal') cleanup ??= enable()
    else { cleanup?.(); cleanup = undefined }
  }
  const observer = new MutationObserver(sync)
  observer.observe(root,{attributes:true,attributeFilter:['data-shell','data-hermes-theme']})
  sync()
  ctx.onDispose(()=>{ observer.disconnect(); cleanup?.() })
}

export default {
  id, name:'Hermes XP',
  register(ctx) {
    ctx.register({ id:'theme', area:THEMES_AREA, data:{
      name:id, label:'Hermes XP', description:'Luna Blue, Olive Green and Silver. Choose a color scheme from Start.',
      colors, darkColors:colors, typography:{fontSans,fontMono:'Consolas, Menlo, monospace'}, customCSS
    }})
    mount(ctx)
  }
}
