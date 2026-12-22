const scene = document.querySelector('.classroom')
const ball = scene.querySelector('.ball')
const stops = [...scene.querySelectorAll('.stop, .launch')]
const quiet = matchMedia('(prefers-reduced-motion: reduce)')
const portrait = matchMedia('(max-aspect-ratio:1/1)')
let animations = []

function bounce(){
  animations.forEach(animation => animation.cancel())
  animations = []
  const {width, height, left, top} = scene.getBoundingClientRect()
  const radius = ball.offsetWidth / 2
  const wall = width - radius
  const narrow = portrait.matches
  // The point of contact follows the top of each illustration.
  const offsets = [.57, .5, .68, narrow ? .895 : .105, .61, .56, .5]
  const targets = stops.map((stop,i)=>{
    const box = stop.getBoundingClientRect()
    return {x:box.left-left+box.width*offsets[i], y:box.top-top-radius}
  })
  // Enter below the header from the left edge on narrow screens.
  const origin = narrow ? {x:-radius*2, y:height*.247} : {x:width*.19, y:-radius*2}
  const lifts = narrow ? [0,.08,.072,.13,.04,.05,.071] : [0,.15,.154,.141,.155,.145,.169]
  const frames = []
  const impacts = []
  let elapsed = 0
  let route = ''
  function pose(x,y,ms,squash=0){
    frames.push({offset:ms, transform:`translate(${x-radius}px,${y-radius}px) scale(${1+squash},${1-squash})`})
  }
  targets.forEach((b,i)=>{
    const a = i ? targets[i-1] : origin
    const lift = i ? height*lifts[i] : (b.y-a.y)/4
    // Mirror the endpoint to get a continuous bounce off the right wall.
    const rebound = i === (narrow ? 3 : 6)
    const dx = (rebound ? 2*wall-b.x : b.x)-a.x
    const duration = 850*Math.sqrt(lift/(height*.145))
    const samples = Array.from({length:60},(_,j)=>j/60)
    if(rebound) samples.push((wall-a.x)/dx)
    samples.sort((a,b)=>a-b)
    for(const u of samples){
      const x = wall-Math.abs(wall-a.x-u*dx)
      const y = a.y+(b.y-a.y)*u-4*lift*u*(1-u)
      const squash = i ? .18*Math.max(0,1-u*duration/90) : 0
      pose(x,y,elapsed+duration*u,squash)
      route += (route?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)
    }
    elapsed += duration
    impacts.push(elapsed)
  })
  const end = targets.at(-1)
  scene.querySelector('.path path').setAttribute('d',route+'L'+end.x+' '+end.y)
  pose(end.x,end.y,elapsed,.2)
  pose(end.x,end.y-radius,elapsed+155)
  pose(end.x,end.y,elapsed+310,.09)
  pose(end.x,end.y,elapsed+410)
  const duration = elapsed+410
  frames.forEach(frame=>frame.offset/=duration)
  ball.style.visibility='visible'
  ball.style.transform=frames.at(-1).transform
  if(quiet.matches || document.documentElement.classList.contains('zd-lock'))return
  animations.push(ball.animate(frames,{duration,fill:'forwards'}))
  stops.forEach((stop,i)=>{
    animations.push(stop.animate([
      {transform:'none'},
      {transform:'translateY(4px) scale(1.06,.9)',offset:.21},
      {transform:'translateY(-3px) scale(.97,1.04)',offset:.62},
      {transform:'none'}
    ],{duration:380,delay:impacts[i]}))
  })
}

scene.addEventListener('click',event=>{
  if(!event.target.closest('a,.launch'))bounce()
})
scene.addEventListener('keydown',event=>{
  if(event.target===scene && ['Enter',' '].includes(event.key)){
    event.preventDefault()
    if(!event.repeat)bounce()
  }
})
quiet.addEventListener('change',bounce)
window.addEventListener('load',()=>new ResizeObserver(bounce).observe(scene))

// Leave the ball at its resting point when the full-screen lab takes over.
document.addEventListener('zawvee-demo-visibility',()=>{
  if(document.documentElement.classList.contains('zd-lock')){
    animations.forEach(animation=>animation.cancel())
    animations=[]
  }
})
