import fs from 'node:fs'
import icons from './src/icons.mjs'
const read=p=>fs.readFileSync(p,'utf8')
const data=p=>fs.readFileSync(p).toString('base64')
// Take only the Luna rules we use. Never import the global XP.css reset.
const xp=read('node_modules/xp.css/dist/XP.css').split('}')
function rule(selector){
 const match=xp.findLast(s=>s.startsWith(selector+'{'))
 if(!match)throw Error(selector)
 return match.split('{')[1]
}
const css=read('src/theme.css').replace('/*pages*/',()=>read('src/pages.css')).replace('/*icons*/',icons)
 .replace('MEADOW',data('src/meadow.webp'))
 .replace('LUNA',rule('.title-bar').match(/background:([^;]+)/)[1])
 .replace('/*button*/',rule('button').slice(rule('button').indexOf('box-sizing')))
 .replace('/*hover*/',rule('button:not(:disabled):hover'))
 .replace('/*pressed*/',rule('button:not(:disabled).active,button:not(:disabled):active'))
 .replace(/XPICON\(([\w-]+)\)/g,(_,name)=>'url("data:image/svg+xml;base64,'+data('node_modules/xp.css/themes/XP/icon/'+name+'.svg')+'")')
fs.writeFileSync('desktop/plugin.js','/* XP.css 0.2.6 https://botoxparty.github.io/XP.css/\n'+read('XP.css-LICENSE.txt')+'*/\n'+read('src/plugin.js').replace('/*theme*/',()=>css))
