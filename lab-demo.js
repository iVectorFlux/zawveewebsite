// "Open teacher lab" on the teacher page: the water cycle lab opens full screen, in its desktop card or its phone
// layout, and its "Let AI explain" plays the recorded walk-through (labs/water-cycle-tour.js). When that ends, or if
// this visitor has already heard it, a sign-up card follows.
(() => {
  const D = window.ZawveeDemo
  const narrow = matchMedia('(max-aspect-ratio:1/1),(max-width:760px)')

  function open() {
    const O = D.overlay('lab', 'zawvee teacher lab: the water cycle')
    const { S, root } = O
    root.innerHTML = `<iframe class="zd-lab" title="Water cycle lab" src="labs/water-cycle.html?view=${narrow.matches ? 'mobile' : 'desktop'}" allow="autoplay"></iframe>`
    const frame = root.querySelector('iframe')
    frame.addEventListener('load', () => {
      if (!root.querySelector('dialog[open]')) frame.contentWindow.focus()
    })

    const onMessage = e => {
      if (e.source !== frame.contentWindow || !e.data) return
      if (e.data.type === 'close-preview-modal') O.close()
      if (e.data.type === 'zawvee-demo-done') S.later(() => D.signup(O), 700)
      if (e.data.type === 'zawvee-demo-gated') D.signup(O)
    }
    addEventListener('message', onMessage)
    S.onEnd(() => removeEventListener('message', onMessage))
    if (D.seen('lab')) S.later(() => D.signup(O), 600)
  }

  document.addEventListener('DOMContentLoaded', () => {
    const launch = document.querySelector('.launch')
    if (!launch) return
    launch.addEventListener('click', open)
  })
})()
