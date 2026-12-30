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
export default Object.entries(icons).map(([key,art])=>{
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs>${defs}</defs>${art}</svg>`
 return `--icon-${key}:url("data:image/svg+xml,${encodeURIComponent(svg)}");`
}).join('\n')
