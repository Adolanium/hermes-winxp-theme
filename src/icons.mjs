// Original miniature desktop illustrations. Gloss is built into each object.
const colors = {
 blue:['#fff','#6bcbff','#2271db','#103387'], green:['#fbffdd','#bcfa66','#66bb29','#18752b'],
 gold:['#fffce3','#ffeb93','#ffc343','#ba6714'], pearl:['#fff','#f4f7ff','#b0bdd8','#596888'],
 red:['#fff4db','#ff9870','#ed4520','#ad1609'], sea:['#edffff','#72f2f6','#06a8b9','#004f89']
}
const defs=Object.entries(colors).map(([id,cs])=>`<radialGradient id="${id}" cx="30%" cy="18%" r="84%">${cs.map((c,i)=>`<stop offset="${[0,.31,.72,1][i]}" stop-color="${c}"/>`).join('')}</radialGradient>`).join('')
const buddy=c=>`<g fill="url(#${c})" stroke="${colors[c][3]}" stroke-width="1"><path d="M3 36Q4 20 17 19Q30 20 31 37Q26 46 7 42Q2 41 3 36Z"/><circle cx="17" cy="15" r="10"/></g>`
const folder='<path fill="url(#gold)" stroke="#ae7019" d="M3 11L18 7L23 11L39 8V37L4 43Z"/><path fill="#fff" stroke="#a0b4cf" d="M7 16L41 10L41 33L7 39Z"/><path fill="url(#gold)" stroke="#c3851c" d="M4 43L9 21L46 15L41 37Z"/><path stroke="white" d="M10 22L44 16"/>'
const monitor='<path fill="url(#pearl)" stroke="#4e5d76" d="M4 6L34 2L44 7V33L32 37L42 41L21 46L6 41L15 36L4 34Z"/><path fill="url(#blue)" stroke="#163865" stroke-width="2" d="M8 10L32 7V30L8 31Z"/><path fill="#82ce33" d="M9 27Q20 20 31 25V29L9 30Z"/><path stroke="#606d8a" d="M36 8V33M39 12L43 11M39 15L43 14M39 18L43 17"/>'
const globe='<circle cx="23" cy="24" r="20" fill="url(#blue)" stroke="#0a3585"/><path fill="url(#green)" stroke="#357b41" d="M6 15L15 8L24 6L21 13L15 14L17 18L11 22L15 26L22 26L26 31L17 41L15 32L8 25ZM30 8L39 14L42 24L36 31L32 20L26 18Z"/>'
const icons={
 message:'<defs><linearGradient id="bubble" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".42" stop-color="#e7faff"/><stop offset="1" stop-color="#69baff"/></linearGradient></defs><path d="M5 8Q5 4 11 4H37Q44 4 44 11V29Q44 35 37 35H23L10 44L12 35Q4 35 4 28Z" fill="url(#bubble)" stroke="#174989" stroke-width="3.1" stroke-linejoin="round"/><path stroke="#1860ab" stroke-linecap="round" stroke-width="3.6" d="M13 15H35M13 23H28"/>',
 chat:'<g transform="translate(17 -1) scale(.93)">'+buddy('blue')+'</g><g transform="translate(0 6) scale(.92)">'+buddy('green')+'</g>',
 profiles:'<g transform="translate(5 0) scale(1.04)">'+buddy('gold')+'</g>',
 capabilities:globe+'<g transform="translate(21 21) scale(.57)">'+monitor+'</g>',
 artifacts:folder, settings:monitor+'<g transform="translate(26 26) scale(.44)">'+globe+'</g>',
 market:'<path fill="url(#gold)" stroke="#914719" d="M3 13L31 7L44 12V40L16 46L3 39Z"/><path fill="url(#red)" d="M4 14L16 19L43 13V20L16 26L4 21Z"/><path fill="none" stroke="#934420" stroke-width="3" d="M15 14C12 0 30 -2 31 11"/><path stroke="#ab661c" d="M16 19V45"/>',
 cron:'<circle fill="url(#blue)" stroke="#17408a" cx="24" cy="24" r="21"/><circle fill="white" cx="24" cy="24" r="17"/><path stroke="#143983" stroke-width="3" fill="none" d="M23 10V25L34 29"/><path stroke="#ee3417" stroke-width="2" d="M24 24L14 34"/>',
 notifications:'<circle cx="24" cy="39" r="6" fill="url(#gold)"/><path fill="url(#gold)" stroke="#914719" d="M6 37Q11 31 11 22Q11 10 20 9Q24 -1 28 9Q37 10 37 22Q37 31 42 37Q24 43 6 37Z"/>',
 search:'<path stroke="#1d3776" stroke-width="9" d="M27 28L43 44"/><circle cx="19" cy="19" r="16" fill="url(#sea)" stroke="#ebf2ff" stroke-width="4"/>',
 flag:['red','green','blue','gold'].map((c,i)=>`<path transform="translate(${i%2*20} ${i>1?19:0})" fill="url(#${c})" d="${i%2?'M10 7Q20 12 28 6L24 23Q14 29 6 24Z':'M10 6Q18 1 28 6L24 23Q14 18 6 23Z'}"/>`).join('')
}
const small=(art,x,y,scale)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+art+'</g>'
const book='<path fill="url(#blue)" stroke="#22438c" d="M4 10L31 2L43 7V39L14 46L4 40Z"/><path fill="white" d="M7 10L31 4L39 7L14 13Z"/><path stroke="#254a99" d="M14 14V44"/><path stroke="#fff" stroke-width="2" d="M19 21L37 16M19 26L37 21M19 31L32 27"/>'
const drive='<path fill="url(#pearl)" stroke="#454c60" d="M2 29L15 8L41 5L46 23V37L8 43L2 39Z"/><path fill="#303a4a" d="M9 31L44 26V34L9 40Z"/><circle fill="#aaff3d" cx="38" cy="31" r="2"/>'
const key='<path d="M19 29L40 8L44 12L40 16L44 20L39 25L35 21L31 25L34 28L29 33L25 29L22 33A11 11 0 1 1 19 29Z" stroke="#995400" fill="url(#gold)" fill-rule="evenodd"/><circle fill="#fff" stroke="#b27400" cx="10" cy="39" r="3"/>'
const wrench='<path fill="url(#pearl)" stroke="#31486a" d="M33 3A11 11 0 0 0 24 17L5 35A5 5 0 0 0 13 43L31 24A11 11 0 0 0 45 11L37 18L30 11Z"/><circle fill="white" cx="10" cy="38" r="2"/>'
const chip='<path stroke="#6e6f72" stroke-width="3" d="M11 3V45M20 3V45M29 3V45M38 3V45M3 11H45M3 20H45M3 29H45M3 38H45"/><rect x="6" y="6" width="36" height="36" rx="3" fill="url(#green)" stroke="#2b5f2c"/><rect x="12" y="12" width="24" height="24" rx="2" fill="url(#pearl)" stroke="#555"/><rect x="17" y="17" width="14" height="14" fill="#324574"/>'
Object.assign(icons,{
 usage:['blue','green','gold'].map((c,i)=>'<rect x="'+(4+14*i)+'" y="'+(27-11*i)+'" width="12" height="'+(16+11*i)+'" rx="1" fill="url(#'+c+')" stroke="#545881"/>').join(''),
 history:folder+small(icons.cron,19,18,.64),
 backup:drive+small(folder,0,0,.61),
 models:chip,keys:small(globe,0,0,.82)+small(key,9,6,.86),
 appearance:monitor,
 keyboard:'<g transform="translate(1 16) skewY(-10)"><rect width="46" height="25" rx="3" fill="url(#pearl)" stroke="#334364"/><path fill="none" stroke="#445375" stroke-width="3" stroke-dasharray="4 1" d="M3 5H43M3 10H43M3 15H43"/><path stroke="#36415e" stroke-width="3" d="M12 20H34"/></g>',
 machines:small(monitor,0,0,.75)+small(monitor,16,15,.68),
 system:drive+small(chip,16,0,.68),
 about:globe+'<path fill="white" stroke="#005298" d="M20 19H28V35H31V38H17V35H20Z"/><circle cx="24" cy="12" r="4" fill="white"/>',
 docs:book,advanced:small(chip,1,1,.78)+small(wrench,8,7,.86),
 back:'<circle cx="24" cy="24" r="21" fill="url(#green)" stroke="#376e28"/><path fill="white" stroke="#4a9435" d="M9 24L24 10V20H38V28H24V38Z"/>'
})
// Continuous strokes stay symmetric at fractional UI scales and when the
// desktop is captured on a high-DPI display. All captions use the same bevel.
function captionButton(start, face, edge, mark, ink = '#fff') {
 const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 22">
  <defs>
   <radialGradient id="enamel" cx=".23" cy=".18" r=".97">
    <stop stop-color="${start}"/><stop offset=".56" stop-color="${face}"/>
    <stop offset=".83" stop-color="${face}"/><stop offset="1" stop-color="${edge}"/>
   </radialGradient>
   <linearGradient id="bevel" x2=".24" y2="1">
    <stop stop-color="white" stop-opacity=".64"/><stop offset=".42" stop-color="white" stop-opacity=".04"/>
    <stop offset="1" stop-color="${edge}" stop-opacity=".85"/>
   </linearGradient>
  </defs>
  <rect x=".55" y=".55" width="20.9" height="20.9" rx="3.4" fill="url(#enamel)" stroke="white" stroke-width="1.1"/>
  <rect x="1.65" y="1.65" width="18.7" height="18.7" rx="2.35" stroke="url(#bevel)" stroke-width="1.1" fill="none"/>
  <path d="${mark}" stroke="${edge}" stroke-width="3" opacity=".5" transform="translate(0 .7)"/>
  <path d="${mark}" stroke="${ink}" stroke-width="2.8"/>
 </svg>`
 return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
const dash = 'M5 14.5h8'
const captions = [
 ['close',captionButton('#ffac85','#eb431d','#9a1908','M6 6l10 10M16 6L6 16')],
 ['min-blue',captionButton('#92b5ff','#2768ee','#103596',dash)],
 ['min-olive',captionButton('#e0e9bb','#8b9f60','#465629',dash)],
 ['min-silver',captionButton('#fff','#bfc3d8','#737891',dash,'#303457')]
].map(([key,value])=>`--xp-${key}-icon:${value};`).join('\n')

export default captions+'\n'+Object.entries(icons).map(([key,art])=>{
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs>${defs}</defs>${art}</svg>`
 return `--icon-${key}:url("data:image/svg+xml,${encodeURIComponent(svg)}");`
}).join('\n')
