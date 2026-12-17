// Artwork coordinates are measured on a 1000 × 625 landscape.
const image = document.querySelector('img')
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const topEdge = 625 * .62
const {sin, cos} = Math
let frame, last = -100
const blooms = []
const grasses = []

// Soft edges let the foliage overlap without visible rectangular seams.
function makeCluster(x,y,rx,ry,root,amplitude) {
  const layer = document.createElement('canvas')
  layer.width = rx*4
  layer.height = ry*4
  const brush = layer.getContext('2d')
  brush.scale(2,2)
  brush.drawImage(image,rx-x,ry-y,1000,625)
  brush.translate(rx,ry)
  brush.scale(rx,ry)
  const mask = brush.createRadialGradient(0,0,.66,0,0,1)
  mask.addColorStop(0,'black')
  mask.addColorStop(1,'transparent')
  brush.globalCompositeOperation='destination-in'
  brush.fillStyle=mask
  brush.fillRect(-1,-1,2,2)
  blooms.push({layer,x,y,rx,ry,root,amplitude})
}
function prepare(){
  // Keep the stems rooted below the flower heads.
  const clusters = [
    [74,514,87,66,618,.051],[128,480,18,29,555,.052],
    [110,574,36,32,627,.062],[160,554,34,31,622,.055],
    [209,588,31,32,634,.061],[266,576,23,25,624,.065],
    [293,604,19,20,628,.08],[753,608,22,23,634,.065],
    [821,573,33,32,627,.08],[872,563,38,36,629,.064],
    [933,526,49,43,618,.055],[978,550,30,31,610,.06],
    [928,607,34,31,638,.085]
  ]
  clusters.forEach(group=>makeCluster(...group))
  let seed=87
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const colors=['#ffec76','#b2ce33','#6aa629','#508d3e','#e1ec5e','#97ba22']
  for(let i=0;i<1000;i++){
    const x=random()*1000
    const edge=Math.abs(x-500)/500
    const y=637-random()*(20+edge**3*58)
    const length=(4+random()**2*22)*(1+edge**4*1.8)
    grasses.push({x,y,length,lean:random()*.92-.17,width:length*(.032+random()*.06),
      color:colors[Math.floor(random()*colors.length)],opacity:.14+random()*.39})
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
}
function resize(){
  const scale=Math.min(devicePixelRatio,2)
  canvas.width=Math.round(canvas.clientWidth*scale)
  canvas.height=Math.round(canvas.clientHeight*scale)
  ctx.setTransform(canvas.width/1000,0,0,canvas.height/(625-topEdge),0,0)
  ctx.translate(0,-topEdge)
  restart()
}
function breeze(x,t){
  return .62*sin(t*1.32-x*.016)+.28*sin(t*2.3-x*.031)+.22*sin(t*.71+x*.005)
}
function draw(ms){
  frame=requestAnimationFrame(draw)
  if(ms-last<32)return
  last=ms
  const t=ms/1000
  ctx.clearRect(0,topEdge,1000,625-topEdge)
  for(const b of blooms){
    ctx.save()
    ctx.translate(b.x,b.root)
    ctx.rotate(b.amplitude*breeze(b.x,t))
    ctx.drawImage(b.layer,-b.rx,b.y-b.root-b.ry,2*b.rx,2*b.ry)
    ctx.restore()
  }
  for(const {x,y,length,lean,width,color,opacity} of grasses){
    const bend=lean+.23*breeze(x,t)+.05*cos(y+t*3)
    const tip=x+length*bend
    const height=length/Math.sqrt(1+bend*bend)
    ctx.fillStyle=color
    ctx.globalAlpha=opacity
    ctx.beginPath()
    ctx.moveTo(x-width,y)
    ctx.quadraticCurveTo(x+length*lean*.27,y-height*.68,tip,y-height)
    ctx.quadraticCurveTo(x+width+length*lean*.33,y-height*.56,x+width,y)
    ctx.fill()
  }
  ctx.globalAlpha=1
}
function restart(){
  cancelAnimationFrame(frame)
  if(!reduced.matches && !document.hidden) frame=requestAnimationFrame(draw)
}
reduced.addEventListener('change',restart)
document.addEventListener('visibilitychange',restart)
if(image.complete && image.naturalWidth) prepare()
else image.addEventListener('load',prepare,{once:true})
