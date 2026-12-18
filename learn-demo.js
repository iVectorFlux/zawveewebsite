// "See it in action" on the learner page: the zawvee board answers "How can I measure the height of a tree?".
// The question waits in the composer; one tap on send and the buddy starts talking, then draws, step by step,
// with every stroke and highlight landing on the word that names it.
(() => {
  const D = window.ZawveeDemo
  const NS = 'http://www.w3.org/2000/svg'
  const QUESTION = 'How can I measure the height of a tree?'

  // The child's eye at (136,370); the trunk at x=428, so the treetop is 292 up, at y=78.
  const EYE = { x: 136, y: 370 }, TREE_X = 428
  // One picture: the diagram, the folded paper and the sum, arranged side by side on a wide screen and stacked on a
  // phone (see place()). It scales as one piece, so everything stays aligned and centred on every screen.
  const BOARD = `
  <div class="zd-title">Measuring a tree’s height</div>
  <div class="zd-stage">
    <svg class="zd-fig" viewBox="20 40 1000 450" role="img" aria-label="A child holds a folded paper triangle to their eye, looks at the top of a tree, and adds 8 metres and 1.5 metres to get 9.5 metres">
      <defs><linearGradient id="zd-beam" x1="0" x2="1"><stop offset="0" stop-color="#3B73D9" stop-opacity=".25"/><stop offset=".22" stop-color="#3B73D9"/><stop offset=".78" stop-color="#2A6AE0"/><stop offset="1" stop-color="#2A6AE0" stop-opacity=".25"/></linearGradient></defs>
      <path data-k="bigtri" class="zd-hide" d="M136 370 L428 370 L428 78 Z" fill="#3B73D9" fill-opacity=".1"/>
      <path data-k="ground" class="zd-ink zd-hide" d="M30 430 H600"/>
      <path data-k="grass" class="zd-ink thin zd-hide" d="M50 430 l4 -8 l4 8 M62 430 l3 -6 l3 6 M250 430 l4 -8 l4 8 M262 430 l3 -6 l3 6 M572 430 l4 -8 l4 8 M584 430 l3 -6 l3 6"/>
      <rect data-k="trunkfill" class="zd-hide" x="418" y="392" width="20" height="38" fill="#A0714A"/>
      <path data-k="trunk" class="zd-ink zd-hide" d="M418 392 V430 M438 392 V430" style="stroke:#6B4426"/>
      <path data-k="tree" class="zd-ink zd-hide" style="stroke:#2E7D46;fill:#9FD3A8" d="M428 78 L458 140 L446 140 L480 206 L466 206 L500 272 L484 272 L518 340 L500 340 L530 394 L326 394 L356 340 L338 340 L372 272 L356 272 L390 206 L376 206 L410 140 L398 140 Z"/>
      <path data-k="eyeline" class="zd-ink thin zd-dash zd-hide" d="M136 370 H428"/>
      <path data-k="rise" class="zd-ink bold zd-hide" d="M428 370 V78"/>
      <path data-k="right" class="zd-ink thin zd-hide" d="M416 370 V358 H428"/>
      <path data-k="arc" class="zd-ink thin zd-hide" d="M178 370 A42 42 0 0 0 165.7 340.3"/>
      <text data-k="deg" class="zd-label small zd-hide" x="186" y="350">45°</text>
      <text data-k="eyelabel" class="zd-label sans zd-hide" x="188" y="396">Eye level</text>
      <path data-k="tick1" class="zd-ink zd-hide" d="M300 361 V379"/>
      <path data-k="tick2" class="zd-ink zd-hide" d="M419 224 H437"/>
      <path data-k="sight" class="zd-ink thin zd-dash zd-hide" d="M136 370 L428 78"/>
      <path data-k="spark" class="zd-ink thin zd-hide" d="M428 62 V52 M441 67 l7 -7 M415 67 l-7 -7 M445 80 h9 M411 80 h-9"/>
      <path data-k="dist" class="zd-ink thin zd-hide" d="M136 452 H428 M144 446 L136 452 L144 458 M420 446 L428 452 L420 458"/>
      <text data-k="d8" class="zd-label zd-hide" x="282" y="482" text-anchor="middle">8 m</text>
      <path data-k="eyeguide" class="zd-ink thin zd-dash zd-hide" d="M98 370 H110"/>
      <path data-k="eyeh" class="zd-ink thin zd-hide" d="M92 430 V370 M86 378 L92 370 L98 378 M86 422 L92 430 L98 422"/>
      <text data-k="h15" class="zd-label zd-hide" x="84" y="407" text-anchor="end">1.5 m</text>
      <path data-k="topguide" class="zd-ink thin zd-dash zd-hide" d="M440 78 H556"/>
      <path data-k="total" class="zd-ink thin zd-hide" d="M562 430 V78 M556 86 L562 78 L568 86 M556 422 L562 430 L568 422"/>
      <text data-k="h95" class="zd-label big zd-hide" x="572" y="263">9.5 m</text>
      <g data-k="kid">
        <path data-k="armback" class="zd-ink zd-hide" d="M121 393 Q115 401 117 409"/>
        <path data-k="legs" class="zd-ink zd-hide" d="M123 410 L121 429 h7 M131 410 L134 429 h7"/>
        <path data-k="body" class="zd-ink zd-soft zd-hide" d="M119 391 Q127 385 135 391 L137 411 Q127 414 117 411 Z"/>
        <circle data-k="head" class="zd-ink zd-hide" cx="127" cy="370" r="14" fill="#fff"/>
        <path data-k="hair" class="zd-mid zd-hide" d="M113.6 374 C110 357 123 348.5 135 353.5 C139.5 355.5 141.2 359 141.4 362 C133 358 123 361 117.5 375 Z"/>
        <circle data-k="cheek" class="zd-hide" cx="130.5" cy="375.5" r="2.6" fill="#B9CFF4"/>
        <circle data-k="eye" class="zd-hide" cx="135" cy="369" r="2" fill="#111827"/>
        <path data-k="smile" class="zd-ink thin zd-hide" d="M132.5 377 Q136 379.5 139.4 376"/>
        <path data-k="arm" class="zd-ink zd-hide" d="M133 394 Q151 401 154 369"/>
        <path data-k="held" class="zd-ink thin zd-soft zd-hide" d="M142 364 L164 342 L164 364 Z"/>
        <circle data-k="hand" class="zd-soft zd-hide" cx="154" cy="367" r="3.2" stroke="#2C5FBF" stroke-width="1.6"/>
      </g>
      <g data-k="paper">
        <path data-k="sq" class="zd-ink zd-soft zd-hide" d="M60 20 H180 V140 H60 Z"/>
        <path data-k="half" class="zd-ink zd-soft zd-hide" d="M180 20 L180 140 L60 140 Z"/>
        <path data-k="fold" class="zd-ink thin zd-dash zd-hide" d="M180 20 L60 140"/>
        <path data-k="pright" class="zd-ink thin zd-hide" d="M168 140 V128 H180"/>
        <path data-k="ptick" class="zd-ink zd-hide" d="M120 132 V148 M172 80 H188"/>
        <text data-k="plabel" class="zd-label sans zd-hide" x="120" y="180" text-anchor="middle">2 equal sides</text>
      </g>
      <g data-k="sum">
        <text data-k="r1l" class="zd-label sans zd-hide" x="14" y="50">Far away</text>
        <text data-k="r1v" class="zd-label num zd-hide" x="286" y="52" text-anchor="end">8 m</text>
        <text data-k="r2l" class="zd-label sans zd-hide" x="14" y="98">Eye height</text>
        <text data-k="r2v" class="zd-label num zd-hide" x="286" y="100" text-anchor="end">+ 1.5 m</text>
        <path data-k="rule" class="zd-ink zd-hide" d="M150 118 H286"/>
        <text data-k="r3l" class="zd-label sans zd-hide" x="14" y="160" style="font-weight:650;fill:#111827">Tree height</text>
        <text data-k="r3v" class="zd-label big zd-hide" x="286" y="162" text-anchor="end">9.5 m</text>
      </g>
    </svg>
  </div>`
  // Wide: the paper fold and the sum stand in a column to the right of the diagram, centred on each other.
  // Phone: they sit side by side under it.
  const WIDE = { box: '20 40 1000 450', paper: 'translate(713 44)', sum: 'translate(690 280)' }
  const TALL = { box: '14 40 652 668', paper: 'translate(6 494)', sum: 'translate(332 506)' }
  const narrowQuery = matchMedia('(max-aspect-ratio:1/1),(max-width:760px)')

  function open() {
    const O = D.overlay('learn', 'zawvee demo: how to measure the height of a tree')
    const { S, root } = O
    const once = D.seen('learn')
    // A visitor who has already watched gets the sign-up shelf, so the voice is only fetched for a first watch.
    const voice = once ? null : D.Voice(S, 'learn', root)

    // ── The app's frame: top bar, page pill, composer ──
    root.innerHTML = `
      <div class="zd-top">
        <button class="grain-capsule zd-more" type="button" aria-label="More" tabindex="-1">${D.ICON.menu}<span>More</span></button>
        <div class="zd-buddy"></div>
        <div class="z-toolbar" role="toolbar" aria-label="Board">
          <button class="z-tb-btn" type="button" aria-label="New board" tabindex="-1">${D.ICON.add}</button>
          <button class="z-tb-btn" type="button" aria-label="Undo" tabindex="-1">${D.ICON.undo}</button>
          <button class="z-tb-btn z-tb-redo" type="button" aria-label="Redo" tabindex="-1">${D.ICON.redo}</button>
          <button class="z-tb-btn" type="button" aria-label="History" tabindex="-1">${D.ICON.history}</button>
          <span class="z-tb-sep"></span>
          <button class="z-tb-btn zd-close" type="button" aria-label="Close demo">${D.ICON.close}</button>
        </div>
      </div>
      <div class="zd-board" aria-hidden="true">${BOARD}</div>
      <div class="z-toolbar zd-pages" aria-hidden="true"><b>1/1</b><span class="z-tb-sep"></span><span class="z-tb-btn">${D.ICON.plus}</span></div>
      <div class="zv-dock"><div class="zv-compose zv-card"></div></div>`
    const head = D.Mascot(S)
    root.querySelector('.zd-buddy').appendChild(head.el)
    root.querySelector('.zd-close').addEventListener('click', () => O.close())
    const pen = D.Pen(root)
    const board = root.querySelector('.zd-board')
    const fig = board.querySelector('.zd-fig')
    const place = () => {
      const L = narrowQuery.matches ? TALL : WIDE
      root.classList.toggle('zd-narrow', narrowQuery.matches)
      fig.setAttribute('viewBox', L.box)
      // On a phone the picture sits right under the title; on a wide screen, centred in the board.
      fig.setAttribute('preserveAspectRatio', narrowQuery.matches ? 'xMidYMin meet' : 'xMidYMid meet')
      fig.querySelector('[data-k="paper"]').setAttribute('transform', L.paper)
      fig.querySelector('[data-k="sum"]').setAttribute('transform', L.sum)
    }
    place()
    narrowQuery.addEventListener('change', place)
    S.onEnd(() => narrowQuery.removeEventListener('change', place))
    const compose = root.querySelector('.zv-compose')
    const $ = k => board.querySelector(`[data-k="${k}"]`)

    // One buddy, the one in the top bar, talks the whole lesson.
    if (voice) voice.onTick((line, level) => {
      if (line) { if (head.el.dataset.state !== 'talking') head.talk(true); head.level(level) }
      else if (head.el.dataset.state === 'talking') head.talk(false)
    })

    // ── Drawing, as the board does it: strokes grow under the pen, fills settle in after ──
    let maskN = 0
    function defsOf(svg) { return svg.querySelector('defs') || svg.insertBefore(document.createElementNS(NS, 'defs'), svg.firstChild) }
    async function draw(k, ms, { fill = false } = {}) {
      const node = typeof k === 'string' ? $(k) : k
      const L = node.getTotalLength()
      let target = node, mask = null
      if (fill) node.style.fillOpacity = 0
      if (node.classList.contains('zd-dash')) {
        // A dashed line keeps its dashes: a solid twin inside a mask does the growing.
        mask = document.createElementNS(NS, 'mask')
        mask.id = 'zd-m' + ++maskN
        for (const [a, v] of [['maskUnits', 'userSpaceOnUse'], ['x', -2000], ['y', -2000], ['width', 6000], ['height', 6000]]) mask.setAttribute(a, v)
        target = document.createElementNS(NS, 'path')
        for (const [a, v] of [['d', node.getAttribute('d')], ['fill', 'none'], ['stroke', '#fff'], ['stroke-width', 9], ['stroke-linecap', 'round']]) target.setAttribute(a, v)
        mask.appendChild(target)
        defsOf(node.ownerSVGElement).appendChild(mask)
        node.setAttribute('mask', `url(#${mask.id})`)
      }
      target.style.strokeDasharray = `${L} ${L}`
      target.style.strokeDashoffset = L
      node.classList.remove('zd-hide')
      try {
        await D.tween(S, ms, p => {
          target.style.strokeDashoffset = L * (1 - p)
          const pt = node.getPointAtLength(L * p)
          pen.atSvg(node, pt.x, pt.y)
        })
      } finally {
        if (mask) { node.removeAttribute('mask'); mask.remove() } else { target.style.strokeDasharray = ''; target.style.strokeDashoffset = '' }
      }
      if (fill) { await D.tween(S, 380, p => node.style.fillOpacity = p); node.style.fillOpacity = '' }
    }
    async function fade(k, ms = 260) {
      const node = $(k)
      node.style.opacity = 0
      node.classList.remove('zd-hide')
      await D.tween(S, ms, p => node.style.opacity = p)
      node.style.opacity = ''
    }
    // Words are written left to right, the pen riding the edge of the ink.
    async function write(k, ms) {
      const node = $(k), svg = node.ownerSVGElement
      const b = node.getBBox()
      const clip = document.createElementNS(NS, 'clipPath')
      clip.id = 'zd-m' + ++maskN
      clip.setAttribute('clipPathUnits', 'userSpaceOnUse')
      const r = document.createElementNS(NS, 'rect')
      for (const [a, v] of [['x', b.x - 3], ['y', b.y - 6], ['height', b.height + 12], ['width', 0]]) r.setAttribute(a, v)
      clip.appendChild(r)
      defsOf(svg).appendChild(clip)
      node.setAttribute('clip-path', `url(#${clip.id})`)
      node.classList.remove('zd-hide')
      try {
        await D.tween(S, ms, p => { r.setAttribute('width', (b.width + 6) * p); pen.atSvg(node, b.x + b.width * p, b.y + b.height * .62) }, p => p)
      } finally { node.removeAttribute('clip-path'); clip.remove() }
    }
    async function writeTitle(ms) {
      const t = board.querySelector('.zd-title'), rr = root.getBoundingClientRect()
      await D.tween(S, ms, p => {
        t.style.clipPath = `inset(-10% ${(1 - p) * 100}% -10% 0)`
        const b = t.getBoundingClientRect()
        pen.at(b.left - rr.left + b.width * p, b.top - rr.top + b.height * .6)
      }, p => p)
      t.style.clipPath = 'none'
    }

    // ── Highlights (HighlightOverlay): a halo on the part being named, a sweep under named words ──
    const lit = new Map()
    function glow(...keys) {
      for (const k of keys) {
        if (lit.has(k)) continue
        const node = $(k), parts = []
        const add = (el, before) => { before ? node.parentNode.insertBefore(el, node) : node.after(el); parts.push(el) }
        if (node.tagName === 'text') {
          const b = node.getBBox()
          const wash = document.createElementNS(NS, 'rect')
          for (const [a, v] of [['x', b.x - 8], ['y', b.y - 3], ['width', b.width + 16], ['height', b.height + 6], ['rx', Math.min(14, b.height / 2 + 3)], ['class', 'zd-wash']]) wash.setAttribute(a, v)
          const beam = document.createElementNS(NS, 'line')
          for (const [a, v] of [['x1', b.x - 2], ['x2', b.x + b.width + 2], ['y1', b.y + b.height + 2], ['y2', b.y + b.height + 2], ['class', 'zd-beam']]) beam.setAttribute(a, v)
          add(wash, true); add(beam)
        } else {
          const w = parseFloat(getComputedStyle(node).strokeWidth) || 2
          const halo = node.cloneNode(false)
          halo.removeAttribute('data-k'); halo.removeAttribute('style')
          halo.setAttribute('class', 'zd-glow'); halo.style.strokeWidth = w + 4.4
          halo.style.strokeDasharray = getComputedStyle(node).strokeDasharray
          add(halo, true)
          const f = getComputedStyle(node).fill
          if (f && f !== 'none' && node.tagName !== 'circle') {
            const wash = node.cloneNode(false)
            wash.removeAttribute('data-k'); wash.removeAttribute('style'); wash.setAttribute('class', 'zd-wash')
            add(wash, true)
          }
          const core = node.cloneNode(false)
          core.removeAttribute('data-k'); core.removeAttribute('style')
          core.setAttribute('class', 'zd-glow-core'); core.style.strokeWidth = w + .65
          core.style.strokeDasharray = getComputedStyle(node).strokeDasharray
          add(core)
        }
        lit.set(k, parts)
      }
    }
    function unglow(...keys) {
      for (const k of keys.length ? keys : [...lit.keys()]) {
        const parts = lit.get(k)
        if (!parts) continue
        lit.delete(k)
        parts.forEach(p => { p.dataset.out = ''; setTimeout(() => p.remove(), 360) })
      }
    }
    // A ring around one point (the eye), pulsing like the stroke glow.
    function ringAt(parentKey, cx, cy, r) {
      const c = document.createElementNS(NS, 'circle')
      for (const [a, v] of [['cx', cx], ['cy', cy], ['r', r], ['class', 'zd-glow']]) c.setAttribute(a, v)
      c.style.strokeWidth = 5
      $(parentKey).appendChild(c)
      lit.set('ring', [c])
    }

    // Every part in its finished place (for a visitor who has already watched it).
    function finished() {
      board.querySelectorAll('.zd-hide').forEach(n => n.classList.remove('zd-hide'))
      $('sq').style.opacity = .3
      board.querySelector('.zd-title').style.clipPath = 'none'
    }

    // ── The composer: the question is already typed, send is waiting for a tap ──
    function composeTyped() {
      compose.dataset.expanded = 'true'
      compose.innerHTML = `<div class="zv-text"></div>
        <button class="zv-plus" type="button" aria-label="Canvas tools" tabindex="-1">${D.ICON.plus}</button>
        <button class="zv-mic" type="button" aria-label="Dictate question" tabindex="-1" style="grid-column:3">${D.ICON.mic}</button>
        <button class="zv-primary zd-send" type="button" aria-label="Send question" data-nudge>${D.ICON.up}<span class="zd-tip" aria-hidden="true">Tap to send</span></button>`
      compose.querySelector('.zv-text').textContent = QUESTION
      const send = compose.querySelector('.zd-send')
      send.addEventListener('click', start, { once: true })
      setTimeout(() => send.focus({ preventScroll: true }), 60)
    }
    function composeBusy() {
      compose.dataset.expanded = 'false'
      compose.innerHTML = `<button class="zv-plus" type="button" aria-label="Canvas tools" tabindex="-1">${D.ICON.plus}</button>
        <div class="zv-text" data-placeholder="Ask a follow-up…"></div>
        <button class="zv-primary zd-stop" type="button" aria-label="Stop explanation">${D.ICON.stop}</button>`
      compose.querySelector('.zd-stop').addEventListener('click', () => O.close())
    }
    function composeIdle() {
      compose.dataset.expanded = 'false'
      compose.innerHTML = `<button class="zv-plus" type="button" aria-label="Canvas tools" tabindex="-1">${D.ICON.plus}</button>
        <div class="zv-text" data-placeholder="Ask a follow-up…"></div>
        <button class="zv-primary" type="button" aria-label="Dictate question" tabindex="-1">${D.ICON.mic}</button>`
    }

    function signUp(again) {
      composeIdle()
      head.mood('happy')
      S.later(() => head.mood('normal'), 2000)
      const card = D.shelf(root, {
        title: again ? 'Ready to ask your own question?' : 'Now it’s your turn.',
        text: again
          ? 'You’ve seen how zawvee teaches. Sign up free to ask it anything you’re curious about.'
          : 'Ask zawvee anything, and it draws and explains it just like this. Sign up free to keep learning.',
        actions: [
          { label: 'Sign up free', sub: 'Ask your own questions', icon: 'user', href: D.SIGNUP_URL, primary: true },
        ],
      })
      const fit = () => { board.style.bottom = card.offsetHeight + 84 + 'px' }
      fit()
      addEventListener('resize', fit)
      S.onEnd(() => removeEventListener('resize', fit))
    }

    if (once) { finished(); signUp(true); return }
    composeTyped()

    // ── The lesson ──
    async function start() {
      // All inside the tap: the voice starts, the composer turns busy, and the pen is on the board at once.
      voice.start()
      composeBusy()
      try {
        const l0 = voice.say('height-0')
        // "Ooh, great question! You can't reach the top of a tree with a measuring tape..."
        await writeTitle(650)
        await draw('ground', 600)
        go(draw('grass', 380))
        await l0.at('tree', 250)
        await draw('tree', 1500, { fill: true })
        await draw('trunk', 300)
        go(fade('trunkfill', 250))
        pen.off()
        // "...but you can use a clever triangle trick."
        await l0.at('trick')
        glow('tree'); S.later(() => unglow('tree'), 900)
        await l0.done
        await lesson()
        pen.off()
        D.markSeen('learn')
        await S.wait(700)
        signUp(false)
      } catch (e) { if (e !== D.STOP) throw e }
    }
    const go = p => S.go(p)

    async function lesson() {
      const go = p => S.go(p)
      let l, work

      // 1. "Here's a tall tree. And here's you, standing on the ground, a little way away from it."
      l = voice.say('height-1')
      // The tree is already up from the opening: point at it, then at the ground you stand on.
      await l.at('tall')
      glow('tree')
      await l.at('you')
      unglow('tree')
      work = (async () => {
        await draw('legs', 320)
        await draw('body', 420, { fill: true })
        await draw('armback', 200)
        await draw('head', 420)
        await fade('hair', 220)
        go(fade('cheek', 160))
        await fade('eye', 120)
        await draw('smile', 200)
        await draw('arm', 260)
        go(fade('hand', 140))
      })()
      await Promise.all([l.done, work])
      pen.off()

      // 2. "First, take a square piece of paper, and fold it from corner to corner.
      //     Now you have a triangle, with two sides that are exactly the same length."
      l = voice.say('height-2')
      await l.at('square')
      work = draw('sq', 900, { fill: true })
      await l.at('fold')
      await work
      await draw('fold', 520)
      pen.off()
      await l.at('triangle')
      // One half of the square becomes the triangle: the rest dims back.
      go(D.tween(S, 400, p => $('sq').style.opacity = 1 - .7 * p))
      await draw('half', 700, { fill: true })
      pen.off()
      glow('half')
      await l.at('two')
      unglow('half')
      work = (async () => { await draw('ptick', 520); go(draw('pright', 260)) })()
      await l.at('same')
      await work
      glow('ptick')
      await write('plabel', 600)
      pen.off()
      await l.done
      unglow()

      // 3. "Hold the triangle up to your eye, and look along its long, slanted edge.
      //     Then walk backwards, step by step... until you can see the very top of the tree."
      l = voice.say('height-3')
      await l.at('Hold')
      glow('arm')
      await draw('held', 380, { fill: true })
      pen.off()
      unglow()
      await l.at('eye')
      ringAt('kid', 135, 369, 7)
      await l.at('look')
      unglow()
      await draw('sight', 900)
      pen.off()
      await l.at('slanted')
      glow('sight')
      await l.at('walk')
      unglow()
      glow('legs', 'body', 'head')
      await l.at('top')
      unglow()
      await draw('spark', 380)
      glow('spark')
      pen.off()
      await l.done
      unglow()

      // 4. "Now look! Your eye level, the tree, and your line of sight make a big triangle.
      //     It's the same shape as your paper triangle, just much, much bigger."
      l = voice.say('height-4')
      await l.at('eye')
      work = (async () => { await draw('eyeline', 700); await write('eyelabel', 420) })()
      await l.at('tree')
      await work
      work = draw('rise', 650)
      await l.at('sight')
      await work
      glow('sight')
      await l.at('big')
      unglow()
      work = (async () => {
        await fade('bigtri', 420)
        await draw('right', 260)
        await draw('arc', 320)
        await write('deg', 300)
      })()
      glow('bigtri')
      await l.at('same')
      await work
      pen.off()
      unglow()
      glow('bigtri', 'half')
      await l.at('bigger')
      await l.done
      unglow()

      // 5. "So these two sides are equal too! The tree is as tall above your eyes... as you are far away from it."
      l = voice.say('height-5')
      await l.at('two')
      work = (async () => { await draw('tick1', 220); await draw('tick2', 220) })()
      glow('eyeline', 'rise')
      await l.at('equal')
      await work
      pen.off()
      await l.at('tall')
      unglow('eyeline')
      await l.at('far')
      unglow('rise')
      glow('eyeline')
      await l.done
      unglow()

      // 6. "Now just measure how far you're standing from the tree. Let's say it's eight metres."
      l = voice.say('height-6')
      await l.at('measure')
      work = draw('dist', 950)
      await l.at('eight')
      await work
      work = (async () => {
        await write('d8', 360)
        glow('d8')
        await write('r1l', 480)
        await write('r1v', 320)
      })()
      await Promise.all([l.done, work])
      pen.off()
      unglow()

      // 7. "Don't forget the little bit from the ground up to your eyes. That's about one and a half metres."
      l = voice.say('height-7')
      await l.at('ground')
      work = (async () => { await draw('eyeh', 650); await draw('eyeguide', 220) })()
      await l.at('one')
      await work
      work = (async () => {
        await write('h15', 420)
        glow('h15')
        await write('r2l', 480)
        await write('r2v', 420)
      })()
      await Promise.all([l.done, work])
      pen.off()
      unglow()

      // 8. "Eight, plus one and a half, makes nine and a half. So the tree is about nine and a half metres tall!"
      l = voice.say('height-8')
      await l.at('Eight')
      glow('r1v')
      await l.at('plus')
      glow('r2v')
      await l.at('makes')
      unglow()
      work = (async () => { await draw('rule', 300); await write('r3l', 420) })()
      await l.at('nine')
      await work
      await write('r3v', 380)
      glow('r3v')
      pen.off()
      await l.at('tree')
      work = (async () => { await draw('topguide', 300); await draw('total', 800) })()
      await l.at('nine')
      await work
      await write('h95', 420)
      pen.off()
      glow('h95')
      await l.at('tall')
      head.mood('happy')
      await l.done

      // 9. "And you measured it without ever climbing the tree!"
      unglow()
      head.mood('normal')
      l = voice.say('height-9')
      await l.at('you')
      glow('body', 'head', 'held')
      await l.at('climbing')
      glow('tree')
      await l.done
      unglow()
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.start')
    if (!button) return
    button.disabled = false
    button.addEventListener('click', open)
  })
})()
