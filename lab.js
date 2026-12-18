const lab=document.createElement('dialog')
lab.setAttribute('aria-labelledby','lab-title')
const subjects=['earth','chemistry','geometry','physics']
const art=['globe','flask','triangle','magnet']
lab.innerHTML=`<div class="lab">
  <nav aria-label="choose an experiment">
    ${subjects.map((name,i)=>`<button title="${name}" aria-label="${name}"><img src="assets/${art[i]}.webp" alt=""></button>`).join('')}
    <button class="close" aria-label="close experiment">×</button>
  </nav>
  <h2 id="lab-title"></h2>
  <svg class="diagram" viewBox="0 0 500 240" aria-hidden="true"></svg>
  <div class="controls"></div>
  <p aria-live="polite"></p>
</div>`
document.body.append(lab)
const board=lab.querySelector('.diagram')
const controls=lab.querySelector('.controls')
const explanation=lab.querySelector('p')
const tabs=Array.from(lab.querySelectorAll('nav button:not(.close)'))
const ink='#163c37'
const radians=degrees=>degrees*Math.PI/180
function label(x,y,text,color=ink){
  return `<text x="${x}" y="${y}" text-anchor="middle" font-size="21" fill="${color}">${text}</text>`
}
function range(name,min,max,value,draw){
  controls.innerHTML=`<label>${name}<input type="range" min="${min}" max="${max}" value="${value}"></label><output></output>`
  const input=controls.querySelector('input')
  input.oninput=()=>{
    const description=draw(Number(input.value))
    input.setAttribute('aria-valuetext',description)
    controls.querySelector('output').textContent=description
  }
  input.oninput()
}
function earth(){
  range('turn the earth',0,360,60,angle=>{
    const x=335-76*Math.cos(radians(angle))
    const y=120-76*Math.sin(radians(angle))
    const day=x<335-.01, edge=Math.abs(x-335)<.01
    const phase=edge?(angle===90?'sunset':'sunrise'):day?'day':'night'
    board.innerHTML=`
      <defs>
        <radialGradient id="light"><stop stop-color="#fff7a6"/><stop offset="1" stop-color="#ffb21b"/></radialGradient>
        <clipPath id="planet"><circle cx="335" cy="120" r="106"/></clipPath>
      </defs>
      <circle cx="68" cy="120" r="46" fill="url(#light)"/>
      <path stroke="#eda627" stroke-width="3" fill="none" stroke-linecap="round" d="M127 120H216l-10 -7m10 7-10 7 M122 76H218l-10 -7m10 7-10 7 M122 164H218l-10 -7m10 7-10 7"/>
      <g clip-path="url(#planet)">
        <circle cx="335" cy="120" r="106" fill="#44b7d8"/>
        <g fill="#8fc956" transform="rotate(${angle} 335 120)">
          <path d="M218 106L248 68 287 65 311 90 296 106 285 118 296 154 266 190 242 144Z M334 12L387 33 409 82 389 100 367 95 345 112 330 77 304 57Z M379 140L410 128 420 150 397 172 376 164Z M302 195L324 172 353 192 351 236 318 222Z"/>
        </g>
        <path fill="#122549" opacity=".84" d="M335 0h120v240H335z"/>
      </g>
      <circle cx="${x}" cy="${y}" r="10" fill="#ff5727" stroke="white" stroke-width="4"/>`
    explanation.textContent=edge?'the dot is crossing the boundary between sunlight and shadow.':
      day?'the dot faces the sun. keep turning the earth until the dot moves into shadow.':'the dot is on the side facing away from the sun. that’s why it’s night there.'
    return angle+'° · '+phase
  })
}
function chemistry(){
  const colors=['#bd2439','#dd3434','#f85225','#fb8926','#ffb522','#eacf29','#accc31','#46b95c','#13ac92','#159ac4','#1872c3','#3b52ac','#49419b','#592980','#56216e']
  range('pH',0,14,7,n=>{
    const type=n<7?'acidic':n===7?'neutral':'basic'
    board.innerHTML=`
      <path fill="#d5f4f5" stroke="#225b65" stroke-width="4" d="M208 15h84v12h-7v48l55 93q8 16-11 16H171q-19 0-11-16l55-93V27h-7Z"/>
      <path fill="${colors[n]}" d="M204 106q24-8 46 0t46 0l36 63q4 8-6 8H174q-10 0-6-8Z"/>
      <path d="M230 42v31l-49 83" stroke="white" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${colors.map((color,i)=>`<rect x="${26+i*30}" y="207" width="27" height="20" rx="4" fill="${color}"/>`).join('')}
      <path d="M${33+n*30} 192h13l-6.5 10Z" fill="${ink}"/>`
    explanation.textContent='a universal indicator changes colour with pH. at room temperature, pH 7 is neutral.'
    return n+' · '+type
  })
}
function geometry(){
  range('angle',0,180,60,n=>{
    const a=radians(n), dx=Math.cos(a), dy=Math.sin(a)
    const type=n===0?'zero':n<90?'acute':n===90?'right':n<180?'obtuse':'straight'
    board.innerHTML=`
      <path d="M70 208A180 180 0 0 1 430 208" fill="#fae6ae" fill-opacity=".5" stroke="#ebb94e" stroke-width="2"/>
      ${Array.from({length:37},(_,i)=>`<path transform="rotate(${-i*5} 250 208)" d="M430 208h-${i%3?9:16}" stroke="#a58949" stroke-width="2"/>`).join('')}
      <path d="M250 208h85 A85 85 0 0 0 ${250+85*dx} ${208-85*dy}Z" fill="#ffbd42"/>
      <path d="M${250+180*dx} ${208-180*dy}L250 208H430" stroke="#165743" fill="none" stroke-width="6" stroke-linecap="round"/>
      <circle cx="250" cy="208" r="8" fill="#ff6b20"/>
      <circle cx="${250+180*dx}" cy="${208-180*dy}" r="9" fill="#ff6b20"/>`
    explanation.textContent=n===90?'a right angle is a quarter turn.':n===180?'a straight angle is a half turn.':n===0?'both rays point in the same direction.':n<90?'this angle is smaller than a right angle. can you make it exactly 90°?':'this angle is greater than 90° and less than 180°.'
    return n+'° · '+type
  })
}
function physics(){
  controls.innerHTML='<button>flip the magnet ↻</button>'
  let repel=false
  function magnet(x,reverse){
    return `<g transform="translate(${x} 94)">
      ${[0,1].map(i=>{
        const north=reverse?i===1:i===0
        return `<rect x="${i*70}" width="70" height="58" rx="5" fill="${north?'#da3c29':'#236da7'}"/>${label(35+i*70,36,north?'N':'S','white')}`
      }).join('')}</g>`
  }
  function flip(){
    const gap=repel?176:8
    const arrow=repel?-1:1
    board.innerHTML=magnet(110-gap/2,false)+magnet(250+gap/2,repel)+
      [1,-1].map(dir=>`<path transform="translate(${250-dir*(gap/2+70)} 60) scale(${dir*arrow} 1)" d="M-36 0h72L25 -11M36 0L25 11" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')+
      label(250,206,repel?'repel':'attract')
    explanation.textContent=repel?'two south poles face each other. like poles push apart.':'a north pole faces a south pole. opposite poles pull together.'
  }
  controls.firstElementChild.onclick=()=>{repel=!repel;flip()}
  flip()
}
function selectLesson(index){
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',i===index))
  lab.querySelector('h2').textContent=['why does night fall?','what does pH tell us?','how wide is the angle?','will the magnets attract?'][index]
  const activities=[earth,chemistry,geometry,physics]
  activities[index]()
}
tabs.forEach((tab,i)=>tab.onclick=()=>selectLesson(i))
document.querySelectorAll('[data-lesson]').forEach(button=>{
  button.onclick=()=>{
    selectLesson(Number(button.dataset.lesson))
    lab.showModal()
    controls.querySelector('input,button').focus({preventScroll:true})
  }
})
lab.querySelector('.close').onclick=()=>lab.close()
lab.onclick=e=>{if(e.target===lab)lab.close()}
