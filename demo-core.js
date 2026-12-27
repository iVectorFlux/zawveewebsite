// Shared engine for the website's pre-recorded zawvee demos (learner board and teacher lab).
// Nothing here calls an API: the voice is recorded mp3 (assets/demo/audio) and every word's timing is in
// assets/demo/timings.js, so drawing, highlighting and the buddy's mouth all follow the real voice.
(() => {
  const TEACHER_SIGNUP_URL = 'https://tally.so/r/o9O91O'
  const EMBED_URL = TEACHER_SIGNUP_URL.replace('/r/', '/embed/') + '?alignLeft=1&hideTitle=1&transparentBackground=1'
  const AUDIO = 'assets/demo/audio/'
  const STOP = Symbol('stop')
  const quiet = matchMedia('(prefers-reduced-motion: reduce)')
  const norm = w => w.toLowerCase().replace(/[^a-z0-9.]/g, '').replace(/\.$/, '')

  // Phosphor (top bar) and Lucide (composer, shelf) icons, as the app uses them.
  const PH = d => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${d}</svg>`
  const LU = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`
  const ring = '<path d="M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z" opacity="0.2"/>'
  const ICON = {
    menu: PH('<path d="M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128ZM40,76H216a12,12,0,0,0,0-24H40a12,12,0,0,0,0,24ZM216,180H40a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24Z"/>'),
    add: PH('<path d="M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z"/>'),
    undo: PH(ring + '<path d="M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L44.59,96H72a8,8,0,0,1,0,16H24a8,8,0,0,1-8-8V56a8,8,0,0,1,16,0V85.8L60.25,60A96,96,0,0,1,224,128Z"/>'),
    redo: PH(ring + '<path d="M240,56v48a8,8,0,0,1-8,8H184a8,8,0,0,1,0-16H211.4L184.81,71.64l-.25-.24a80,80,0,1,0-1.67,114.78,8,8,0,0,1,11,11.63A95.44,95.44,0,0,1,128,224h-1.32A96,96,0,1,1,195.75,60L224,85.8V56a8,8,0,1,1,16,0Z"/>'),
    history: PH(ring + '<path d="M136,80v43.47l36.12,21.67a8,8,0,0,1-8.24,13.72l-40-24A8,8,0,0,1,120,128V80a8,8,0,0,1,16,0Zm-8-48A95.44,95.44,0,0,0,60.08,60.15C52.81,67.51,46.35,74.59,40,82V64a8,8,0,0,0-16,0v40a8,8,0,0,0,8,8H72a8,8,0,0,0,0-16H49c7.15-8.42,14.27-16.35,22.39-24.57a80,80,0,1,1,1.66,114.75,8,8,0,1,0-11,11.64A96,96,0,1,0,128,32Z"/>'),
    close: PH('<path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z"/>'),
    plus: LU('<path d="M5 12h14"/><path d="M12 5v14"/>'),
    mic: LU('<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>'),
    up: LU('<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>'),
    stop: LU('<rect x="4" y="4" width="16" height="16" rx="2"/>'),
    bulb: LU('<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>'),
    search: LU('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
    pencil: LU('<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="m15 5 4 4"/>'),
    flask: LU('<path d="M10 2v7.53a2 2 0 0 1-.21.9L4.72 20.55A1 1 0 0 0 5.6 22h12.8a1 1 0 0 0 .88-1.45l-5.07-10.12a2 2 0 0 1-.21-.9V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>'),
    spark: LU('<path d="M9.94 14.06 2 22"/><path d="m18 8 4-4"/><path d="M12 2 9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5Z"/>'),
    replay: LU('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
    arrow: LU('<path d="M7 7h10v10"/><path d="M7 17 17 7"/>'),
    user: LU('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    school: LU('<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>'),
  }

  // ── One open demo: its timers, frames and voice all stop together when it closes ──
  function Session() {
    const timers = new Set(), frames = new Set(), ends = []
    const s = {
      alive: true,
      later(fn, ms) { const id = setTimeout(() => { timers.delete(id); if (s.alive) fn() }, ms); timers.add(id); return id },
      frame(fn) { const id = requestAnimationFrame(t => { frames.delete(id); if (s.alive) fn(t) }); frames.add(id); return id },
      onEnd(fn) { ends.push(fn) },
      check() { if (!s.alive) throw STOP },
      wait(ms) { return new Promise((ok, no) => { if (!s.alive) return no(STOP); s.later(ok, ms); ends.push(() => no(STOP)) }) },
      until(test) {
        return new Promise((ok, no) => {
          if (!s.alive) return no(STOP)
          const step = () => test() ? ok() : s.frame(step)
          ends.push(() => no(STOP))
          step()
        })
      },
      // Run a side task: a stop from closing is expected, anything else is a real error.
      go(p) { Promise.resolve(p).catch(e => { if (e !== STOP) console.error(e) }); return p },
      end() {
        if (!s.alive) return
        s.alive = false
        timers.forEach(clearTimeout); frames.forEach(cancelAnimationFrame)
        ends.splice(0).forEach(fn => { try { fn() } catch {} })
      },
    }
    return s
  }

  // Smooth step for a hand that speeds up and settles.
  const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
  function tween(S, ms, fn, curve = ease) {
    if (quiet.matches) ms = Math.min(ms, 60)
    return new Promise((ok, no) => {
      if (!S.alive) return no(STOP)
      const start = performance.now()
      const step = now => {
        const p = Math.min(1, (now - start) / ms)
        fn(curve(p), p)
        p < 1 ? S.frame(step) : ok()
      }
      S.onEnd(() => no(STOP))
      S.frame(step)
    })
  }

  // ── The voice: the whole narration is one recorded track, started by the visitor's own tap ──
  // One play() inside the tap is what every browser (iOS Safari included) allows; nothing later needs permission.
  // The track's clock drives the lesson: if the sound stalls or is blocked, the board waits for it, never runs ahead.
  // A plain <audio> element also plays on an iPhone with its silent switch on (Web Audio would not).
  // One recorded track per demo. It is started inside the visitor's tap (browsers allow sound that a tap starts),
  // and its playhead is the clock every drawing and highlight waits on. The demo never waits on sound that cannot
  // play: if the browser refuses it, cannot decode it, or it stalls, a wall clock takes over from the same moment and
  // the lesson carries on, drawing in time, while a "Tap to hear zawvee" button brings the voice back in, in sync.
  function Voice(S, name, root, base = '') {
    const track = (window.ZAWVEE_TRACKS || {})[name]
    const audio = document.createElement('audio')
    audio.preload = 'auto'
    audio.setAttribute('playsinline', '')
    audio.setAttribute('webkit-playsinline', '')
    // MP3 first: every browser plays it. The AAC copy is only a second chance.
    const type = src => /\.mp3(\?|$)/.test(src) ? 'audio/mpeg' : 'audio/mp4; codecs="mp4a.40.2"'
    const srcs = [].concat(track.src).filter(src => audio.canPlayType(type(src)) !== '')
    let pick = 0
    const load = () => { if (pick < srcs.length) { audio.src = base + srcs[pick]; audio.load() } }
    audio.addEventListener('error', () => { if (++pick < srcs.length) { load(); if (mode === 'sound') play() } else if (started) silent() })
    load()

    let started = false, ended = false, prompt = null
    let mode = 'idle'                 // idle → sound (the playhead is the clock) or silent (the wall clock is)
    let wallBase = 0, wallAt = 0, wallRun = false
    const now = () => performance.now()
    const wall = () => wallRun ? wallBase + (now() - wallAt) : wallBase
    const setWall = (ms, run) => { wallBase = ms; wallAt = now(); wallRun = run }
    const clock = () => ended ? track.duration : mode === 'sound' ? audio.currentTime * 1000 : Math.min(wall(), track.duration)

    const ask = () => {
      if (prompt || ended) return
      prompt = document.createElement('button')
      prompt.type = 'button'
      prompt.className = 'zd-sound'
      prompt.innerHTML = `${LU('<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.8"/>')}<span>Tap to hear zawvee</span>`
      prompt.addEventListener('click', resume)
      root.appendChild(prompt)
    }
    const unask = () => { prompt?.remove(); prompt = null }
    // The voice cannot be heard: keep going on the wall clock from this very moment.
    function silent() {
      if (mode === 'silent' || ended) return
      if (mode === 'sound') setWall(Math.max(wall(), audio.currentTime * 1000), !document.hidden)
      mode = 'silent'
      audio.pause()
      ask()
    }
    // A tap on "Tap to hear zawvee": the voice joins at the point the lesson has reached.
    function resume() {
      if (ended || pick >= srcs.length) return unask()
      try { audio.currentTime = clock() / 1000 } catch {}
      const p = audio.play()
      const ok = () => { if (mode !== 'silent') return; mode = 'sound'; lastT = audio.currentTime; lastMove = now(); unask() }
      if (p && p.then) p.then(ok, () => {}); else ok()
    }
    const play = () => {
      const p = audio.play()
      if (p && p.catch) p.catch(e => { if (e && e.name === 'AbortError') return; silent() })
      return p
    }
    // The playhead must move. A track that has not begun within a second, or stops moving for 2.5 s, is given up on.
    let lastT = 0, lastMove = 0
    const watch = () => {
      if (mode !== 'sound' || document.hidden || ended) return
      const t = audio.currentTime
      if (t !== lastT) { lastT = t; lastMove = now(); setWall(t * 1000, true); return }
      if (now() - lastMove > (t === 0 ? 1000 : 2500)) silent()
    }
    audio.addEventListener('ended', () => { ended = true; unask() })
    const hidden = () => {
      if (!started || ended) return
      if (document.hidden) { audio.pause(); setWall(wall(), false) }
      else { setWall(wall(), true); lastMove = now(); if (mode === 'sound') play() }
    }
    document.addEventListener('visibilitychange', hidden)
    S.onEnd(() => { document.removeEventListener('visibilitychange', hidden); audio.pause(); audio.removeAttribute('src'); audio.load() })
    const listeners = new Set()
    const v = {
      // Must be called inside the click handler: the visitor's tap is what lets the sound start.
      start() {
        if (!started) S.frame(tick)
        started = true
        setWall(0, true)
        lastMove = now()
        if (!srcs.length) { silent(); return }
        mode = 'sound'
        if (audio.currentTime) try { audio.currentTime = 0 } catch {}
        play()
      },
      clock,
      get silent() { return mode === 'silent' },
      onTick(fn) { listeners.add(fn); return () => listeners.delete(fn) },
      // One line of the narration: its words carry their time on the track, so await l.at('tree') waits for the voice.
      say(id) {
        S.check()
        const t = track.lines[id]
        const words = t.words.map(([w, s, e]) => ({ w, n: norm(w), s, e }))
        let cursor = 0
        return {
          id, words, text: t.text, start: t.start, end: t.end,
          clock: () => clock() - t.start,
          at(match, lead = 0) {
            const want = norm(match)
            const i = words.findIndex((w, k) => k >= cursor && (w.n === want || w.n.startsWith(want)))
            if (i < 0) { console.warn('[demo] no word', match, 'in', id); return S.wait(0) }
            cursor = i + 1
            return S.until(() => clock() >= words[i].s - lead)
          },
          // Time from now until a word is spoken (ms).
          until(match) { const want = norm(match); const w = words.find(w => w.n.startsWith(want)); return w ? w.s - clock() : 0 },
          get done() { return S.until(() => clock() >= t.end) },
          get finished() { return clock() >= t.end },
        }
      },
    }
    // Every frame: which line is being spoken, and how open the mouth is on this syllable.
    const lines = Object.values(track.lines)
    const tick = () => {
      watch()
      if (mode === 'silent' && !ended && wall() >= track.duration) { ended = true; unask() }
      const t = clock()
      let line = null, level = 0
      const moving = mode === 'sound' ? !audio.paused : wallRun
      if (started && moving && !ended) {
        line = lines.find(l => t >= l.start && t <= l.end) || null
        const w = line && line.words.find(([, s, e]) => t >= s - 30 && t <= e)
        // Open on each syllable of a spoken word, shut in the gaps between words.
        if (w) level = .35 + .55 * Math.abs(Math.sin((t - w[1]) / 1000 * Math.PI * 7))
      }
      listeners.forEach(fn => fn(line, level, t))
      if (!ended) S.frame(tick)
    }
    return v
  }

  // ── The buddy (Mascot.tsx): blinks, glances, acts while it talks, mouth follows the voice ──
  const TALK_EXPR = ['joy', 'wide', 'nod', 'tilt-l', 'tilt-r', 'squint', 'joy', 'look-l', 'look-r']
  const IDLE_EXPR = ['hop', 'tilt-l', 'tilt-r', 'nod', 'joy', 'wide', 'look-l', 'look-r', 'hop']
  const rand = (lo, hi) => lo + Math.random() * (hi - lo)
  function Mascot(S, size, { goggles = false } = {}) {
    const el = document.createElement('div')
    el.className = 'z-mascot'
    el.dataset.character = 'ghost'
    el.dataset.state = 'ready'
    el.dataset.mood = 'normal'
    if (size) el.style.setProperty('--mascot', size + 'px')
    el.innerHTML = `<div class="z-mascot-body"><img class="z-mascot-art" src="assets/demo/ghost.svg" alt="" draggable="false">
      <svg class="z-mascot-face" viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(50 44) scale(.95)">
        <g class="z-mascot-joy" stroke="#16161d" stroke-width="3.4" stroke-linecap="round" fill="none"><path d="M-17 -1 Q-11 -10 -5 -1"/><path d="M5 -1 Q11 -10 17 -1"/></g>
        <g class="z-mascot-eyes">
          <g class="z-mascot-eye"><ellipse cx="-11" cy="-3" rx="7" ry="8.4" fill="#16161d"/><circle cx="-13.2" cy="-6.4" r="2.5" fill="#fff"/><circle cx="-8.6" cy=".6" r="1" fill="#fff" opacity=".8"/></g>
          <g class="z-mascot-eye"><ellipse cx="11" cy="-3" rx="7" ry="8.4" fill="#16161d"/><circle cx="8.8" cy="-6.4" r="2.5" fill="#fff"/><circle cx="13.4" cy=".6" r="1" fill="#fff" opacity=".8"/></g>
        </g>
        <g class="z-mascot-mouth"><ellipse cx="0" cy="12.5" rx="5" ry="4.2" fill="#16161d"/><ellipse cx="0" cy="15" rx="2.8" ry="1.5" fill="#f472b6"/></g>
        ${goggles ? `<g><path d="M-19 -5 H-60 M19 -5 H60" stroke="#334155" stroke-width="4" stroke-linecap="round"/><path d="M-2.5 -5 Q0 -8 2.5 -5" stroke="#334155" stroke-width="2.6" fill="none"/><circle cx="-10.5" cy="-4" r="9.5" fill="rgba(186,230,253,0.38)" stroke="#334155" stroke-width="2.6"/><circle cx="10.5" cy="-4" r="9.5" fill="rgba(186,230,253,0.38)" stroke="#334155" stroke-width="2.6"/><path d="M-15 -9 q2.5 -2.5 5.5 -2.5 M6 -9 q2.5 -2.5 5.5 -2.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".9"/></g>` : ''}
      </g></svg></div>`
    if (!quiet.matches) {
      const blink = () => {
        el.dataset.blink = '1'
        S.later(() => {
          delete el.dataset.blink
          if (Math.random() < .25) S.later(() => { el.dataset.blink = '1'; S.later(() => delete el.dataset.blink, 120) }, 160)
        }, 120)
        S.later(blink, rand(1800, 4200))
      }
      S.later(blink, rand(600, 1800))
      let last = ''
      const act = () => {
        const talking = el.dataset.state === 'talking'
        const pool = (talking ? TALK_EXPR : IDLE_EXPR).filter(x => x !== last)
        last = pool[Math.floor(Math.random() * pool.length)]
        el.dataset.expr = last
        const shown = last
        S.later(() => { if (el.dataset.expr === shown) delete el.dataset.expr }, talking ? rand(550, 950) : rand(700, 1200))
        S.later(act, talking ? rand(1000, 1800) : rand(2400, 4600))
      }
      S.later(act, rand(1200, 2600))
    }
    return {
      el,
      talk(on) { el.dataset.state = on ? 'talking' : 'ready'; if (!on) el.style.setProperty('--mouth', .2) },
      level(v) {
        el.style.setProperty('--mouth', Math.min(1, .18 + v * rand(.6, .85)).toFixed(2))
        el.style.setProperty('--voice-lift', (-v * 3).toFixed(1) + '%')
        el.style.setProperty('--voice-scale', (1 + v * .045).toFixed(3))
      },
      mood(m) { el.dataset.mood = m },
      look(d) { if (d) el.dataset.look = d; else delete el.dataset.look },
    }
  }

  // Watch once, then sign up (kept on this device). ?replay resets it, for testing.
  const SEEN = 'zawvee-demo-seen:'
  if (/[?&]replay\b/.test(location.search)) { try { Object.keys(localStorage).filter(k => k.startsWith(SEEN)).forEach(k => localStorage.removeItem(k)) } catch {} }
  const seen = key => { try { return localStorage.getItem(SEEN + key) === '1' } catch { return false } }
  const markSeen = key => { try { localStorage.setItem(SEEN + key, '1') } catch {} }

  // ── The overlay: opens over the landing page, Escape or the close button leaves ──
  let current = null
  function overlay(kind, label) {
    if (current) current.close(true)
    const S = Session()
    const root = document.createElement('div')
    root.className = 'zd'
    root.dataset.demo = kind
    root.setAttribute('role', 'dialog')
    root.setAttribute('aria-modal', 'true')
    root.setAttribute('aria-label', label)
    const opener = document.activeElement
    document.documentElement.classList.add('zd-lock')
    document.dispatchEvent(new Event('zawvee-demo-visibility'))
    const keys = e => { if (e.key === 'Escape' && !root.querySelector('dialog[open]')) api.close() }
    addEventListener('keydown', keys)
    const api = {
      S, root,
      close(now) {
        if (current !== api) return
        current = null
        S.end()
        removeEventListener('keydown', keys)
        document.documentElement.classList.remove('zd-lock')
        document.dispatchEvent(new Event('zawvee-demo-visibility'))
        if (now || quiet.matches) root.remove()
        else { root.dataset.leaving = ''; setTimeout(() => root.remove(), 260) }
        if (opener && opener.focus) opener.focus({ preventScroll: true })
      },
    }
    current = api
    document.body.appendChild(root)
    return api
  }

  // The tip of the pen while the board draws (BoardFollowCursor's drawing dot).
  function Pen(root) {
    const el = document.createElement('div')
    el.className = 'zd-pen'
    root.appendChild(el)
    return {
      at(x, y) { el.style.transform = `translate3d(${x}px,${y}px,0)`; el.dataset.on = '' },
      // A point in an svg element's own units, placed on screen.
      atSvg(node, x, y) {
        const m = node.getScreenCTM()
        if (!m) return
        const r = el.parentElement.getBoundingClientRect()
        this.at(m.a * x + m.c * y + m.e - r.left, m.b * x + m.d * y + m.f - r.top)
      },
      off() { delete el.dataset.on },
    }
  }

  // Both demos end in the same dialog. Load the external form only on request.
  function signup({ root, close, S }, { direct = false } = {}) {
    if (root.querySelector('.zd-signup')) return
    const teacher = root.dataset.demo === 'lab'
    const dialog = document.createElement('dialog')
    dialog.className = 'zd-signup'
    dialog.setAttribute('aria-labelledby', 'zd-invite-title')
    dialog.innerHTML = `
      <button class="zd-exit" type="button" aria-label="close demo">${ICON.close}</button>
      <div class="zd-invite">
        <div class="zd-scene" aria-hidden="true">
          ${teacher ? '<img src="assets/globe.webp" alt=""><img src="assets/flask.webp" alt=""><img src="assets/triangle.webp" alt="">' : ''}
        </div>
        <div class="zd-invite-body">
          <h2 id="zd-invite-title">${teacher ? 'bring zawvee to your class' : 'what will you ask next?'}</h2>
          <p>${teacher ? 'get notified when interactive labs are ready for your classroom.' : 'sign up to explore your own questions with zawvee.'}</p>
          <a href="${teacher ? TEACHER_SIGNUP_URL : document.querySelector('.top-links .signup').href}" class="zd-signup-link" autofocus>${teacher ? 'sign up for early access' : 'sign up'}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
          </a>
        </div>
      </div>
      <div class="zd-registration" hidden>
        <div class="zd-form-top">
          <button type="button" class="zd-back" aria-label="back to invitation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
          <h2 id="zd-form-title">zawvee early access</h2>
        </div>
        <div class="zd-form-body">
          <div role="status">loading form…</div>
          <iframe title="Zawvee Platform Early Access"></iframe>
        </div>
        <a href="${TEACHER_SIGNUP_URL}" target="_blank" rel="noopener noreferrer" class="zd-external">open form in a new tab ${ICON.arrow}</a>
      </div>`
    const invite = dialog.querySelector('.zd-invite')
    const entry = dialog.querySelector('.zd-signup-link')
    const panel = dialog.querySelector('.zd-registration')
    const back = dialog.querySelector('.zd-back')
    const form = dialog.querySelector('iframe')
    function showForm(open) {
      invite.hidden = open
      panel.hidden = !open
      dialog.setAttribute('aria-labelledby', open ? 'zd-form-title' : 'zd-invite-title')
      if (open && !form.hasAttribute('src')) {
        form.addEventListener('load', () => {
          panel.querySelector('[role=status]').hidden = true
          form.style.opacity = '1'
        }, { once: true })
        form.src = EMBED_URL
      }
      dialog.scrollTop = 0
      const focus = open ? back : entry
      focus.focus({ preventScroll: true })
    }
    if (teacher) entry.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      showForm(true)
    })
    // A signup started from the sliders returns to the same lab state.
    if (direct) {
      const exit = dialog.querySelector('.zd-exit')
      exit.setAttribute('aria-label', 'return to lab')
      back.style.visibility = 'hidden'
      showForm(true)
      exit.addEventListener('click', () => dialog.close())
      dialog.addEventListener('close', () => dialog.remove(), { once: true })
      root.appendChild(dialog)
      dialog.showModal()
      return
    }
    back.addEventListener('click', () => showForm(false))
    dialog.querySelector('.zd-exit').addEventListener('click', () => close())
    dialog.addEventListener('cancel', e => {
      e.preventDefault()
      if (panel.hidden) close()
      else showForm(false)
    })
    dialog.addEventListener('click', e => {
      if (e.target === dialog && panel.hidden) close()
    })
    root.appendChild(dialog)
    dialog.showModal()
    S.onEnd(() => dialog.close())
  }

  window.ZawveeDemo = { ICON, STOP, Session, Voice, Mascot, Pen, overlay, signup, tween, ease, seen, markSeen, quiet }
})()
