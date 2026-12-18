const track = document.querySelector('.track')
const ball = track.querySelector('.ball')
const stops = [...track.querySelectorAll('button')]
const replay = document.querySelector('.replay')
const quiet = matchMedia('(prefers-reduced-motion: reduce)')
let flight

function bounce(){
  flight?.cancel()
  const rect=track.getBoundingClientRect()
  const radius=ball.offsetWidth/2
  const portrait=matchMedia('(max-aspect-ratio:1/1)').matches
  const points=stops.map((stop,i)=>{
    const target=stop.querySelector('img')||stop
    const box=target.getBoundingClientRect()
    const offset=[.57,.5,.11,.61,.5][i]
    return {x:box.left-rect.left+box.width*offset,y:box.top-rect.top-radius}
  })
  const first=points[0]
  points.unshift({x:-radius,y:first.y+rect.height*.055})
  const frames=[]
  const contacts=[]
  let path='M'+points[0].x+' '+points[0].y
  function pose(x,y,offset,squash=0,opacity=1){
    frames.push({offset,opacity,transform:'translate('+(x-radius)+'px,'+(y-radius)+'px) scale('+(1+squash)+','+(1-squash)+')'})
  }
  // Fixed horizontal velocity and constant gravity within each arc.
  for(let i=1;i<points.length;i++){
    const a=points[i-1], b=points[i]
    const lift=rect.height*(portrait ? .063 : i===1 ? .095 : .127)
    path+=' Q'+(a.x+b.x)/2+' '+((a.y+b.y)/2-2*lift)+' '+b.x+' '+b.y
    const start=(i-1)*.17
    for(let j=0;j<40;j++){
      const u=j/40
      pose(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u-4*lift*u*(1-u),
        start+u*.17,j<4&&i>1?.2*(1-j/4):0)
    }
    contacts.push(i*.17)
  }
  const end=points.at(-1)
  pose(end.x,end.y,.85,.2)
  pose(end.x,end.y-radius*.85,.88)
  pose(end.x,end.y,.91,.1)
  pose(end.x,end.y,.925)
  pose(end.x,end.y,.97)
  pose(end.x,end.y,1)
  track.querySelector('.path path').setAttribute('d',path)
  ball.style.visibility='visible'
  ball.style.transform=frames.at(-2).transform
  if(quiet.matches)return
  const duration=6100
  flight=ball.animate(frames,{duration,fill:'forwards'})
  stops.forEach((stop,i)=>{
    const target=stop.querySelector('img')||stop
    target.getAnimations().filter(a=>a.id==='impact').forEach(a=>a.cancel())
    target.animate([
      {transform:'none'},
      {transform:'translateY(5px) scale(1.05,.91)',offset:.22},
      {transform:'translateY(-3px) scale(.98,1.04)',offset:.62},
      {transform:'none'}
    ],{duration:390,delay:contacts[i]*duration,id:'impact'})
  })
}
replay.addEventListener('click',bounce)
quiet.addEventListener('change',bounce)
window.addEventListener('load',()=>{
  bounce()
  new ResizeObserver(bounce).observe(track)
})
