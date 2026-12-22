// "Open lab" on the teacher page: the water cycle lab opens full screen, in its desktop card or its phone
// layout, and its "Let AI explain" plays the recorded walk-through (labs/water-cycle-tour.js). Signup is also available without narration.
(() => {
  const D = window.ZawveeDemo
  const narrow = matchMedia('(max-aspect-ratio:1/1),(max-width:760px)')

  function open() {
    const O = D.overlay('lab', 'zawvee teacher lab: the water cycle')
    const { S, root } = O
    root.innerHTML = `<iframe class="zd-lab" title="Water cycle lab" src="labs/water-cycle.html?v=8&view=${narrow.matches ? 'mobile' : 'desktop'}" allow="autoplay"></iframe>`
    const frame = root.querySelector('iframe')
    frame.addEventListener('load', () => {
      if (!root.querySelector('dialog[open]')) frame.contentWindow.focus()
    })

    // The full-screen signup dialog covers the simulation, including on return visits.
    const visibility = new MutationObserver(() => {
      frame.contentWindow?.postMessage({
        type: 'zawvee-lab-covered', covered: !!root.querySelector('dialog[open]')
      }, location.origin === 'null' ? '*' : location.origin)
    })
    visibility.observe(root, { childList: true })
    S.onEnd(() => visibility.disconnect())

    const onMessage = e => {
      if (e.source !== frame.contentWindow || !e.data) return
      if (e.data.type === 'zawvee-lab-signup') D.signup(O, { direct: true })
      if (e.data.type === 'close-preview-modal') O.close()
      if (e.data.type === 'zawvee-demo-done') S.later(() => D.signup(O), 700)
      if (e.data.type === 'zawvee-demo-gated') D.signup(O)
    }
    addEventListener('message', onMessage)
    S.onEnd(() => removeEventListener('message', onMessage))
  }

  document.addEventListener('DOMContentLoaded', () => {
    const launch = document.querySelector('.launch')
    if (!launch) return
    launch.addEventListener('click', open)
  })
})()
