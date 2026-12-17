const lake = document.querySelector('.landscape canvas')
const sky = document.querySelector('.birds')
const image = document.querySelector('.landscape img')
const water = lake.getContext('2d')
const birds = sky.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI} = Math
const glints = []
const ripples = []
let frame, last = -100, width, height

// Replace the original mooring with a feathered patch of neighboring water.
const surface = document.createElement('canvas')
surface.width=224
surface.height=120
function prepare(){
  const patch=surface.getContext('2d')
  patch.drawImage(image,838,764,74,110,0,0,224,120)
  patch.translate(112,60)
  patch.scale(112,60)
  const fade=patch.createRadialGradient(0,0,.76,0,0,1)
  fade.addColorStop(0,'black')
  fade.addColorStop(1,'transparent')
  patch.globalCompositeOperation='destination-in'
  patch.fillStyle=fade
  patch.fillRect(-1,-1,2,2)
  reset()
}
for(let n=0;n<720;n++){
  const x=Math.random()*900, y=Math.random()*152
  if(x<Math.min(310,y*2.3+30)) continue
  glints.push({x,y,phase:Math.random()*6.28,length:2+Math.random()*(6+y*.14)})
}
function ring(x,y,r,alpha){
  water.globalAlpha=alpha
  water.strokeStyle='#fffde6'
  water.lineWidth=.8
  water.beginPath()
  water.ellipse(x,y,r,r*.18,0,0,2*PI)
  water.stroke()
}
// Side profile, seated inside the gunwales with an open book.
const readerArt = [
  ['#142f44','M-9 -8L-9 -17Q-7 -23 -2 -20L3 -14L11 -14L13 -8Z'],
  ['#bc6239','M-6 -24L-2 -25L-2 -19L-6 -19Z'],
  ['#f7a355','M-8 -28Q0 -33 1 -26L2 -24L1 -24Q1 -20 -4 -22L-7 -24Z'],
  ['#282439','M-8 -22Q-14 -23 -11 -28Q-12 -32 -7 -32Q-1 -35 2 -29Q1 -26 -3 -27L-4 -24Q-6 -26 -6 -22Z'],
  ['#ff9325','M-10 -10L-9 -19Q-8 -23 -3 -21L1 -17L2 -11Z'],
  ['#ffe36a','M-9 -19L-6 -21L-3 -21L1 -15L1 -12L-3 -14Z'],
  ['#193856','M-10 -13L1 -14L1 -12L-10 -11Z'],
  ['#196481','M0 -19L6 -17L13 -21L11 -14L6 -12L1 -14Z'],
  ['#fffce5','M0 -20Q4 -20 6 -18Q8 -21 12 -22L10 -16L6 -14L2 -15Z'],
  ['#e0cba0','M6 -18L7 -19L6 -14Z'],
  ['#24556a','M-8 -17Q-6 -22 -4 -18L-2 -15L3 -16L4 -14Q-5 -9 -8 -17Z'],
  ['#ffbb7c','M2 -16Q6 -18 5 -15L3 -14Z']
].map(([color,d])=>[color,new Path2D(d)])

function reader(){
  for(const [color,path] of readerArt){
    water.fillStyle=color
    water.fill(path)
  }
}

function sunlight(t,brightness){
  water.save()
  const glow=water.createRadialGradient(450,0,0,450,0,140)
  glow.addColorStop(0,'#ffdf78cc')
  glow.addColorStop(1,'#fff4ae00')
  water.globalAlpha=brightness*.78
  water.fillStyle=glow
  water.fillRect(310,0,280,152)
  for(let i=0;i<145;i++){
    const y=(i*27.39)%152
    const x=450+(15+y*.25)*sin(i*57.3)+4*sin(t*1.4+i)
    water.globalAlpha=brightness*(.48+.37*sin(i*12+t*3))*(1-y/185)
    water.fillStyle=i%3?'#fffde2':'#ffcf57'
    water.beginPath()
    water.ellipse(x,y+sin(t*2+i)*.65,3+6*(1+cos(i+t)),.55,0,0,2*PI)
    water.fill()
  }
  water.restore()
}

function boat(t){
  const x=497+68*cos(t*.18+1.03)
  const y=54+2*sin(.55*t)+.85*sin(2.4*t)
  const roll=.036*sin(1.85*t)
  for(let i=0;i<3;i++){
    const age=(t*.32+i/3)%1
    ring(x+5*age,y,28+age*36,.56*(1-age))
  }
  water.save()
  water.translate(x,y)
  const size=width<650?1.37:1.23
  water.scale(size,size)
  for(let i=12;i<32;i++){
    water.globalAlpha=.31*(1-i/34)
    water.fillStyle=i<20?'#e1842c':'#282439'
    water.fillRect(-9+sin(i*3+t*3)*3,i,10,.9)
  }
  // Broken reflection below the waterline.
  for(let i=0;i<14;i++){
    water.globalAlpha=.56*(1-i/15)
    water.fillStyle=i%4===0?'#93424a':'#ad2538'
    const edge=27+cos(i*.27)*2
    water.fillRect(-edge+sin(i+t*3)*(1+i*.2),i,2*edge,.88)
  }
  water.globalAlpha=1
  water.rotate(roll)
  const paint=water.createLinearGradient(0,-13,0,0)
  paint.addColorStop(0,'#ff6b36')
  paint.addColorStop(.53,'#e71628')
  paint.addColorStop(1,'#721226')
  water.fillStyle=paint
  water.beginPath()
  water.moveTo(-29,-15)
  water.bezierCurveTo(-32,-1,-26,0,-23,0)
  water.lineTo(23,0)
  water.quadraticCurveTo(32,-1,29,-15)
  water.quadraticCurveTo(0,-5,-29,-15)
  water.fill()
  water.beginPath()
  water.moveTo(-29,-15)
  water.bezierCurveTo(-23,-4,23,-4,29,-15)
  water.quadraticCurveTo(0,-7,-29,-15)
  water.fillStyle='#8b400f'
  water.fill()
  water.strokeStyle='#ffdf8c'
  water.lineWidth=.85
  water.stroke()
  reader()
  water.restore()
}
function flock(t){
  birds.clearRect(0,0,width,height)
  const unit=Math.min(1.6,Math.max(.85,width/1050))
  const span=width+230*unit
  for(let i=0;i<6;i++){
    const group=i<3?0:1
    const u=(t/(group?34:27)+(.28+group*.51))%1
    const rank=i%3
    const x=group?width+35*unit-u*span+rank*38*unit:u*span-35*unit-rank*40*unit
    const y=height*(group?.37:.25)+sin(t*.58+i*.55)*6+unit*[0,14,-6,0,-13,7][i]
    const size=unit*(group?.65:.92)*(1-.12*rank)
    const beat=sin(6.2*t+i*2.3)*(.55+.45*cos(t*1.4+i)) 
    birds.save()
    birds.translate(x,y)
    birds.rotate(.13*sin(t+i))
    birds.scale(size,size)
    birds.fillStyle=group?'#35536cbb':'#19374ce0'
    for(const sign of [-1,1]){
      const tip=sign*11
      birds.beginPath()
      birds.moveTo(0,1)
      birds.quadraticCurveTo(tip*.48,-5+beat*4,tip,-3+beat*8)
      birds.quadraticCurveTo(tip*.48,-3+beat*4,0,2.6)
      birds.fill()
    }
    birds.restore()
  }
}
function paint(ms){
  if(!reduced.matches){
    frame=requestAnimationFrame(paint)
    if(ms-last<30)return
  }
  last=ms
  const t=ms/1000
  flock(t)
  water.clearRect(0,0,900,152)
  water.globalAlpha=1
  water.drawImage(surface,494,23,113,61)
  sunlight(t,reduced.matches?1:Math.min(1,t/5))
  water.fillStyle='#fffde4'
  for(const {x,y,phase,length} of glints){
    const wave=t*2.2+phase+y*.19
    const light=Math.max(0,sin(wave))**3
    if(!light)continue
    water.globalAlpha=light*(.43+.42*cos(x*.022-t*.45)**2)
    water.beginPath()
    water.ellipse(x+sin(t*.91+phase)*8,y+sin(wave*.65)*1.5,
      length*(.2+.45*light),.31+y*.004,0,0,PI*2)
    water.fill()
  }
  while(ripples.length && t-ripples[0].start>3)ripples.shift()
  for(const ripple of ripples){
    for(let i=0;i<3;i++){
      const age=(t-ripple.start-i*.28)/2.4
      if(age>0 && age<1)ring(ripple.x,ripple.y,age*74,.95*(1-age))
    }
  }
  boat(t)
}
document.addEventListener('pointerdown',event=>{
  if(reduced.matches)return
  const bounds=lake.getBoundingClientRect()
  const x=(event.clientX-bounds.left)*900/bounds.width
  const y=(event.clientY-bounds.top)*152/bounds.height
  if(y>0 && x>Math.min(310,y*2.3+30)){
    ripples.push({x,y,start:performance.now()/1000})
    if(ripples.length>12)ripples.shift()
  }
})
function reset(){
  cancelAnimationFrame(frame)
  if(document.hidden || !image.naturalWidth)return
  const scale=Math.min(2,devicePixelRatio)
  width=sky.clientWidth
  height=sky.clientHeight
  for(const surface of [sky,lake]){
    surface.width=surface.clientWidth*scale
    surface.height=surface.clientHeight*scale
  }
  birds.setTransform(scale,0,0,scale,0,0)
  water.setTransform(lake.width/900,0,0,lake.height/152,0,0)
  if(reduced.matches)paint(0)
  else frame=requestAnimationFrame(paint)
}
const observer=new ResizeObserver(reset)
observer.observe(lake)
observer.observe(sky)
reduced.addEventListener('change',reset)
document.addEventListener('visibilitychange',reset)
if(image.complete && image.naturalWidth)prepare()
else image.addEventListener('load',prepare,{once:true})
