// The water cycle lab's "Let AI explain", for the website: the recorded voice (assets/demo/lab.m4a) walks the lab,
// and the lab's own AI guide (cursor, slider drags, spotlight frame) moves on the words that name each part.
(() => {
  const D = window.ZawveeDemo
  const A = () => window.ZawveeAgent
  let S = null, voice = null, running = false

  // Tell the website page around this lab (same site only).
  const tell = type => { try { if (parent !== window) parent.postMessage({ type }, location.origin === 'null' ? '*' : location.origin) } catch {} }

  // Loaded with the page, so the voice is ready the moment the button is tapped.
  function prepare() { S = D.Session(); voice = D.Voice(S, 'lab', document.body, '../') }
  prepare()

  const spot = target => { state.aiSpotlight = target ? { target } : null }
  const hide = () => A().hideCursor()
  const glide = (pt, ms, label) => A().glideTo(pt.x, pt.y, ms, label)
  const slide = (control, value, duration, label) => S.go(A().moveSlider(control, value, { duration, cursorLabel: label }))

  async function tour() {
    let l = voice.say('lab-0') // "Welcome to the water cycle lab! Let me show you around."
    await l.at('Welcome')
    S.go(glide(A().targetPoint('cloud'), 900, 'Ai guide'))
    await l.at('around')
    S.later(hide, 600)

    l = voice.say('lab-1') // "Here's the sun. It shines on the sea and warms the water."
    await l.at('sun')
    spot('sun')
    await l.at('sea')
    spot('ocean')

    l = voice.say('lab-2') // "See those little bubbles rising? The warm water turns into vapour, and floats up. That's evaporation."
    await l.at('bubbles')
    spot('evaporation')

    l = voice.say('lab-3') // "Up high, the vapour cools down and forms a cloud. That's condensation."
    await l.at('Up')
    spot('cloud')

    l = voice.say('lab-4') // "When the cloud gets full and heavy, the water falls as rain. That's precipitation."
    await l.at('falls')
    spot('precipitation')

    l = voice.say('lab-5') // "Then the water flows down the mountain, and back to the sea. And the cycle starts all over again."
    await l.at('flows')
    spot('runoff')
    await l.at('back')
    spot('ocean')
    await l.at('cycle')
    spot(null)

    l = voice.say('lab-6') // "Now, let's turn the sunshine down... Watch. Less sun means less evaporation, so the cloud shrinks, and the rain stops."
    await l.at('turn')
    slide('sunlight', 0, Math.max(900, l.until('Watch') - 500), 'Sunshine')
    await l.at('evaporation')
    hide()
    spot('evaporation')
    await l.at('cloud')
    spot('cloud')
    await l.at('rain')
    spot('precipitation')

    l = voice.say('lab-7') // "Let's bring the sun back... and make the weather cold. Look! Now the rain turns into snow."
    await l.at('bring')
    spot(null)
    slide('sunlight', 80, 1000, 'Sunshine')
    await l.at('cold')
    slide('temperature', -3, Math.max(900, l.until('Look') - 500), 'Air')
    await l.at('snow')
    hide()
    spot('precipitation')

    l = voice.say('lab-8') // "Your students can try this themselves. Move the sun, change the weather, and watch the water cycle come alive."
    await l.at('Your')
    spot(null)
    await l.at('Move')
    S.go(glide(A().thumb('sunlight'), 650, 'Your turn'))
    await l.at('change')
    S.go(glide(A().thumb('temperature'), 650, 'Your turn'))
    await l.at('watch')
    hide()
    await l.done
    // Warm again, so the lab is left raining for the teacher to play with.
    await A().moveSlider('temperature', 24, { duration: 900 })
    hide()
  }

  async function run() {
    // One free walk-through per visitor; after that the page offers sign-up.
    if (D.seen('lab')) { tell('zawvee-demo-gated'); return }
    if (!S.alive) prepare()
    voice.start() // inside the tap
    running = true
    unnudge()
    state.sunlight = 75; state.temperature = 24; state.showLabels = true
    syncControls()
    try {
      await tour()
      D.markSeen('lab')
      tell('zawvee-demo-done')
    } catch (e) { if (e !== D.STOP) throw e } finally { running = false; spot(null) }
  }
  function stop() { if (running) { running = false; S.end() } }
  window.ZawveeLabTour = { run, stop }

  // Reserve the space before revealing the action so neither slider moves.
  if (window.parent !== window) {
    const buttons = Array.from(document.querySelectorAll('.sliders-list'), list => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'lab-signup'
      button.innerHTML = 'sign up <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
      button.addEventListener('click', () => {
        if (A().isRunning()) A().toggleTour()
        tell('zawvee-lab-signup')
      })
      list.appendChild(button)
      return button
    })
    setTimeout(() => buttons.forEach(button => button.classList.add('ready')),
      Math.max(0, 1000 - performance.now()))
  }

  // Before the first tap: the explain button glows, with a hint under it.
  const style = document.createElement('style')
  style.textContent = `
    .sliders-list .lab-signup{
      display:inline-flex;align-items:center;align-self:flex-end;justify-content:center;gap:10px;
      visibility:hidden;opacity:0;transform:translateY(4px);transition:opacity .25s,transform .25s;
      flex:none;margin:6px 0 4px auto;padding:0 22px;min-height:44px;width:auto;
      color:#fff;background:#124d41;border:0;border-radius:999px;box-shadow:0 3px #072f28,0 6px 14px #124d4124;
      font:400 16px/1.2 Inter,sans-serif;cursor:pointer
    }
    .sliders-list .lab-signup.ready{visibility:visible;opacity:1;transform:none}
    .lab-signup svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
    .sliders-list .lab-signup:hover{background:#196554}
    .sliders-list .lab-signup:focus-visible{outline:3px solid #178773;outline-offset:4px}
    @media(prefers-reduced-motion:reduce){.sliders-list .lab-signup{transition:none}}
    .ai-explain-btn.zd-nudge{animation:zd-nudge 1.6s ease-in-out infinite}
    @keyframes zd-nudge{0%,100%{box-shadow:0 0 0 0 rgba(42,106,224,.5)}50%{box-shadow:0 0 0 10px rgba(42,106,224,0)}}
    .zd-hint{position:absolute;z-index:30;padding:8px 13px;border-radius:12px;background:#202B3C;color:#fff;font:600 13.5px/1.2 Inter,-apple-system,system-ui,sans-serif;white-space:nowrap;pointer-events:none;box-shadow:0 6px 20px rgba(15,23,42,.18);animation:zd-hint-in .3s .5s both,zd-hint-bob 1.6s 1s ease-in-out infinite}
    .zd-hint::before{content:"";position:absolute;left:22px;bottom:100%;border:7px solid transparent;border-bottom-color:#202B3C}
    @keyframes zd-hint-in{from{opacity:0;transform:translateY(-6px)}}
    @keyframes zd-hint-bob{50%{transform:translateY(3px)}}
    .zd-sound{position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:max(20px,env(safe-area-inset-bottom,0px));z-index:9999;display:flex;align-items:center;gap:8px;padding:11px 18px;border:0;border-radius:999px;background:linear-gradient(155deg,#2A6AE0,#1848B0);color:#fff;font:600 15px Inter,-apple-system,system-ui,sans-serif;box-shadow:0 10px 30px rgba(42,106,224,.35);cursor:pointer;animation:zd-hint-bob 1.6s ease-in-out infinite}
    .zd-sound svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}`
  document.head.appendChild(style)
  let hints = []
  function nudge() {
    for (const id of ['desktopAiBtn', 'mobileAiBtn']) {
      const btn = document.getElementById(id)
      if (!btn) continue
      btn.classList.add('zd-nudge')
      const hint = document.createElement('div')
      hint.className = 'zd-hint'
      hint.textContent = 'Tap to hear it explained'
      hint.style.left = btn.offsetLeft + 'px'
      hint.style.top = btn.offsetTop + btn.offsetHeight + 12 + 'px'
      btn.parentElement.appendChild(hint)
      hints.push(hint)
    }
  }
  function unnudge() {
    document.querySelectorAll('.zd-nudge').forEach(b => b.classList.remove('zd-nudge'))
    hints.forEach(h => h.remove())
    hints = []
  }
  if (!D.seen('lab')) addEventListener('load', () => setTimeout(nudge, 300))
})()
