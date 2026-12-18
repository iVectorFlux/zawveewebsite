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
    frame.addEventListener('load', () => { try { frame.contentWindow.focus() } catch {} })

    function signUp(again) {
      if (root.querySelector('.zv-shelf')) return
      const veil = document.createElement('div')
      veil.className = 'zd-veil'
      // Only one choice on the card; a tap beside it (or Escape) closes the lab.
      veil.addEventListener('click', () => O.close())
      root.appendChild(veil)
      D.shelf(root, {
        title: again ? 'Bring zawvee labs to your class' : 'That’s a zawvee lab.',
        text: 'Every lab comes with an AI guide that explains it out loud, step by step. Sign up free to open the whole library for your class.',
        actions: [
          { label: 'Sign up free', sub: 'For teachers and schools', icon: 'school', href: D.SIGNUP_URL, primary: true },
        ],
      })
    }

    const onMessage = e => {
      if (e.source !== frame.contentWindow || !e.data) return
      if (e.data.type === 'close-preview-modal') O.close()
      if (e.data.type === 'zawvee-demo-done') S.later(() => signUp(false), 700)
      if (e.data.type === 'zawvee-demo-gated') signUp(true)
    }
    addEventListener('message', onMessage)
    S.onEnd(() => removeEventListener('message', onMessage))
    if (D.seen('lab')) frame.addEventListener('load', () => S.later(() => signUp(true), 600), { once: true })
  }

  document.addEventListener('DOMContentLoaded', () => {
    const launch = document.querySelector('.launch')
    if (!launch) return
    launch.addEventListener('click', open)
  })
})()
