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
for(let n=0;n<480;n++){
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

// Wind-driven swells with shorter crossing waves. Depth compresses the
// spacing toward the far shore, where a crest spans fewer screen pixels.
function swell(x,y,t){
  const depth=110*Math.log1p(y/48)
  return 1.6*sin(depth*.123+x*.031-t*1.25)
    + .88*sin(depth*.176-x*.046-t*1.67)
    + .42*cos(depth*.31+x*.078-t*2.02)
}

// Shade the moving surface separately, leaving the painted shoreline fixed.
const waves=document.createElement('canvas')
waves.width=300
waves.height=152
const waveCtx=waves.getContext('2d')
const pixels=waveCtx.createImageData(waves.width,waves.height)
const rows=Array.from({length:waves.height},(_,y)=>({
  depth:110*Math.log1p(y/48),
  strength:Math.min(y/22,1)*(.47+y/230),
  bank:Math.max(0,Math.min(310,2.36*y+14))
}))
// The wave directions are fixed. Cache their phases and use a periodic
// lookup table instead of evaluating four trig functions per pixel.
const unit=4096/(2*PI)
const sine=Float32Array.from({length:4096},(_,i)=>sin(i/unit))
const columns=Float32Array.from({length:waves.width},(_,i)=>i*900/waves.width)
function lakeLight(t){
  const data=pixels.data
  const contrast=width<650?1.32:1
  let i=0
  for(const {depth,strength,bank} of rows){
    const a=(depth*.123-t*1.25)*unit+1024
    const b=(depth*.176-t*1.67)*unit+1024
    const c=(depth*.31-t*2.02)*unit
    const d=(depth*1.05-t*2.74)*unit
    for(let j=0;j<waves.width;j++,i+=4){
      const x=columns[j]
      if(x<bank)continue
      const slope=.52*sine[(a+x*(.031*unit))&4095]
        +.35*sine[(b-x*(.046*unit))&4095]
        -.21*sine[(c+x*(.078*unit))&4095]
      const shimmer=sine[(d+(slope*3-x*.058)*unit)&4095]
      const facing=slope+.21*shimmer
      const lit=facing>0
      data[i]=lit?234:5
      data[i+1]=lit?255:77
      data[i+2]=lit?247:108
      data[i+3]=Math.min(1,(x-bank)/27)*strength*contrast*
        (Math.abs(facing)*49+Math.max(0,facing-.91)*260)
    }
  }
  waveCtx.putImageData(pixels,0,0)
  water.drawImage(waves,0,0,900,152)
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
    water.ellipse(x,y+swell(x,y,t)*.72,3+6*(1+cos(i+t)),.55,0,0,2*PI)
    water.fill()
  }
  water.restore()
}

function boat(t){
  const x=497+68*cos(t*.18+1.03)
  const left=swell(x-29,54,t), right=swell(x+29,54,t)
  const y=54+(left+right)*.5+.6*sin(.55*t)
  const roll=(right-left)/65
  for(let i=0;i<3;i++){
    const age=(t*.32+i/3)%1
    const trailing=497+68*cos((t-age*2.3)*.18+1.03)
    ring(trailing,y+age,31+age*34,.43*(1-age))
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
    const shift=swell(x,y+i*1.6,t)*(1+i*.18)
    water.fillRect(-edge+shift,i,2*edge,.88)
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
// Foreground in local coordinates, measured upward from each bottom corner.
// A shared gust travels across the bank. Longer stems bend farther at the tip.
const shore=document.querySelector('.shore')
const plants=shore.getContext('2d')
const greens=['#236345','#468139','#7fa72c','#b4c944','#386c3b','#d0d956']
function makeBank(seed){
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const blades=Array.from({length:165},()=>{
    const x=random()**1.5*130-12
    const length=(12+random()**1.5*108)*(1-Math.max(0,x)/142)
    return {x,length,lean:(random()-.38)*length*.95,
      thickness:1.2+random()*6,shade:greens[Math.floor(random()*greens.length)]}
  })
  return blades.sort((a,b)=>b.length-a.length)
}
const banks=[makeBank(18),makeBank(301)]
const flowers=[
  [[-3,112,28,9,0],[34,84,19,13,1],[72,70,20,7,0],[14,64,4,10,0],
   [50,42,25,10,0],[89,30,23,7,1],[32,29,6,8,1]],
  [[18,110,15,10,0],[6,75,6,10,1],[46,70,13,8,0],[64,42,33,10,1],[23,41,11,13,0]]
]
function bloom(radius,white,angle){
  const p=plants
  p.save()
  p.rotate(angle)
  p.scale(radius,radius*.74)
  const count=white?12:7
  for(let i=0;i<count;i++){
    p.rotate(2*PI/count)
    p.fillStyle=white?(i%2?'#fffef4':'#ffefc7'):(i%2?'#ffbc19':'#ffde32')
    p.beginPath()
    p.ellipse(.58,0,.46+.065*sin(i*8),white?.159:.31,0,0,2*PI)
    p.fill()
    p.fillStyle=white?'#e9dba8':'#fc9415'
    p.beginPath()
    p.ellipse(.37,0,.26,.047,0,0,2*PI)
    p.fill()
  }
  p.fillStyle=white?'#ee9a10':'#cd630a'
  p.beginPath()
  p.arc(0,0,.33,0,2*PI)
  p.fill()
  p.fillStyle='#ffda35'
  p.beginPath()
  p.arc(-.045,-.08,.23,0,2*PI)
  p.fill()
  p.restore()
}
function drawBank(side,t,scale){
  const p=plants
  const gust=1.04*t-side*2
  const bend=x=>.12*sin(gust-x*.018)+.052*sin(t*2.3-x*.036+side)
  p.save()
  p.translate(side?shore.width:0,shore.height)
  p.scale(side?-scale:scale,-scale)
  const direction=side?-1:1
  function blade(x,y,h,lean,w,shade){
    const dx=lean+h*direction*bend(x)
    const tip=y+h-.15*dx*dx/h
    p.beginPath()
    p.moveTo(x-w*.5,y)
    p.quadraticCurveTo(x+dx*.22-w*.6,y+h*.69,x+dx,tip)
    p.quadraticCurveTo(x+dx*.28+w*.67,y+h*.62,x+w*.5,y)
    p.fillStyle=shade
    p.fill()
    p.beginPath()
    p.moveTo(x,y)
    p.quadraticCurveTo(x+dx*.26,y+h*.61,x+dx,tip)
    p.strokeStyle='#faff9a72'
    p.lineWidth=.56
    p.stroke()
  }
  p.fillStyle='#386638'
  p.beginPath()
  p.moveTo(0,0)
  p.lineTo(0,57)
  p.quadraticCurveTo(30,12,112,0)
  p.fill()
  for(const b of banks[side])blade(b.x,-3,b.length,b.lean,b.thickness,b.shade)
  for(const [x,h,lean,r,white] of flowers[side]){
    const dx=lean+direction*bend(x)*h
    const y=h-dx*dx/(2*h)
    const slope=dx/h
    p.beginPath()
    p.moveTo(x,0)
    p.quadraticCurveTo(x+lean*.12,h*.62,x+dx,y)
    p.lineWidth=1.6
    p.strokeStyle='#557a28'
    p.stroke()
    blade(x+dx*.15,y*.36,h*.31,-h*.22,6,'#8fae30')
    blade(x+dx*.35,y*.56,h*.25,h*.19,5,'#9abe36')
    p.save()
    p.translate(x+dx,y)
    bloom(r,white,-slope*.65+.12*sin(t*2+x))
    p.restore()
  }
  for(let i=0;i<43;i++)blade(i*2.7,-4,7+(1+sin(i*32))*14*(1-i/50),10*cos(i),4,greens[i%6])
  p.restore()
}
function shoreline(t){
  // Only the two corners contain grass.
  plants.clearRect(0,0,shore.height,shore.height)
  plants.clearRect(shore.width-shore.height,0,shore.height,shore.height)
  const scale=shore.height/150
  drawBank(0,t,scale)
  drawBank(1,t,scale*.68)
}

let bankTime=-Infinity
function paint(ms){
  if(!reduced.matches){
    frame=requestAnimationFrame(paint)
    if(ms-last<30)return
  }
  last=ms
  const t=ms/1000
  flock(t)
  if(ms-bankTime>=60 || reduced.matches){
    shoreline(t)
    bankTime=ms
  }
  water.clearRect(0,0,900,152)
  water.globalAlpha=1
  water.drawImage(surface,494,23,113,61)
  lakeLight(t)
  sunlight(t,reduced.matches?1:Math.min(1,t/5))
  water.fillStyle='#fffde4'
  for(const {x,y,phase,length} of glints){
    const wave=t*2.2+phase+y*.19
    const light=Math.max(0,sin(wave))**3
    if(!light)continue
    water.globalAlpha=light*(.43+.42*cos(x*.022-t*.45)**2)
    water.beginPath()
    water.ellipse(x+sin(t*.91+phase)*8,y+swell(x,y,t),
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
  if(document.hidden || document.documentElement.classList.contains("zd-lock") || !image.naturalWidth)return
  // Bound the backing stores on Retina and high-resolution shared displays.
  const scale=Math.min(devicePixelRatio,1.5,1800/sky.clientWidth)
  bankTime=last=-Infinity
  width=sky.clientWidth
  height=sky.clientHeight
  for(const surface of [sky,lake,shore]){
    const w=Math.round(surface.clientWidth*scale), h=Math.round(surface.clientHeight*scale)
    if(surface.width!==w)surface.width=w
    if(surface.height!==h)surface.height=h
  }
  birds.setTransform(scale,0,0,scale,0,0)
  water.setTransform(lake.width/900,0,0,lake.height/152,0,0)
  if(reduced.matches)paint(0)
  else frame=requestAnimationFrame(paint)
}
const observer=new ResizeObserver(reset)
observer.observe(lake)
observer.observe(sky)
observer.observe(shore)
reduced.addEventListener('change',reset)
document.addEventListener('visibilitychange',reset)
document.addEventListener('zawvee-demo-visibility',reset)
if(image.complete && image.naturalWidth)prepare()
else image.addEventListener('load',prepare,{once:true})
