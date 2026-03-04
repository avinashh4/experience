import { useState, useEffect, useRef, useCallback } from 'react'

const SESSIONS = [
  { label: '2 HR GRIND', bg: '/bg-2hr.jpg', work: 25, shortBreak: 5, longBreak: 15, cycles: 4 },
  { label: '4 HR DEEP WORK', bg: '/bg-4hr.jpg', work: 45, shortBreak: 10, longBreak: 20, cycles: 4 },
  { label: '6 HR MARATHON', bg: '/bg-6hr.jpg', work: 50, shortBreak: 10, longBreak: 30, cycles: 6 },
]

const MODES = ['FOCUS', 'SHORT BREAK', 'LONG BREAK']

const TRACKS = [
  { id: 'none',  label: 'Off',         icon: '—', src: null },
  { id: 'lofi',  label: 'Lo-Fi Chill', icon: '♪', src: '/audio/lofi-chill.mp3' },
  { id: 'brown', label: 'Brown Noise', icon: '▒', src: '/audio/brown-noise.mp3' },
  { id: 'white', label: 'White Noise', icon: '░', src: '/audio/white-noise.mp3' },
]

function formatTime(s) {
  const m   = Math.floor(s / 60).toString().padStart(2, '0')
  const sec = (s % 60).toString().padStart(2, '0')
  return { m, sec }
}

export default function App() {
  const [sessionIdx,   setSessionIdx]   = useState(null)
  const [modeIdx,      setModeIdx]      = useState(0)
  const [cycleCount,   setCycleCount]   = useState(0)
  const [secondsLeft,  setSecondsLeft]  = useState(0)
  const [running,      setRunning]      = useState(false)
  const [finished,     setFinished]     = useState(false)
  const [pulse,        setPulse]        = useState(false)
  const [trackId,      setTrackId]      = useState('none')
  const [volume,       setVolume]       = useState(0.5)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [tasks,        setTasks]        = useState([])
  const [newTask,      setNewTask]      = useState('')
  const [showTasks,    setShowTasks]    = useState(false)

  const intervalRef = useRef(null)
  const bgAudioRef  = useRef(null)
  const chimeRef    = useRef(null)

  const session = sessionIdx !== null ? SESSIONS[sessionIdx] : null

  // init chime
  useEffect(() => {
    chimeRef.current = new Audio('/audio/timer-chime.mp3')
    chimeRef.current.volume = 1
  }, [])

  const totalSeconds = useCallback(() => {
    if (!session) return 0
    if (modeIdx === 0) return session.work * 60
    if (modeIdx === 1) return session.shortBreak * 60
    return session.longBreak * 60
  }, [session, modeIdx])

  useEffect(() => {
    setSecondsLeft(totalSeconds())
    setRunning(false)
    setFinished(false)
    clearInterval(intervalRef.current)
  }, [sessionIdx, modeIdx, totalSeconds])

  useEffect(() => {
    if (!running) { clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          clearInterval(intervalRef.current)
          setRunning(false)
          setFinished(true)
          setPulse(true)
          setTimeout(() => setPulse(false), 1400)
          if (chimeRef.current) {
            chimeRef.current.currentTime = 0
            chimeRef.current.play().catch(() => {})
          }
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running])

  // swap track
  useEffect(() => {
    if (bgAudioRef.current) {
      bgAudioRef.current.pause()
      bgAudioRef.current.src = ''
      bgAudioRef.current = null
    }
    const track = TRACKS.find(t => t.id === trackId)
    if (!track || !track.src) { setMusicPlaying(false); return }
    const audio = new Audio(track.src)
    audio.loop = true
    audio.volume = volume
    bgAudioRef.current = audio
    if (musicPlaying) audio.play().catch(() => {})
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId])

  useEffect(() => {
    if (bgAudioRef.current) bgAudioRef.current.volume = volume
  }, [volume])

  useEffect(() => {
    if (!bgAudioRef.current) return
    if (musicPlaying) bgAudioRef.current.play().catch(() => {})
    else bgAudioRef.current.pause()
  }, [musicPlaying])

  function handleStartPause() { if (!finished) setRunning(r => !r) }

  function handleSkip() {
    clearInterval(intervalRef.current)
    setRunning(false); setFinished(false)
    if (modeIdx === 0) {
      const n = cycleCount + 1
      setCycleCount(n)
      setModeIdx(n % session.cycles === 0 ? 2 : 1)
    } else { setModeIdx(0) }
  }

  function handleReset() {
    clearInterval(intervalRef.current)
    setRunning(false); setFinished(false)
    setSecondsLeft(totalSeconds())
  }

  function addTask(e) {
    e.preventDefault()
    const text = newTask.trim()
    if (!text) return
    setTasks(t => [...t, { id: Date.now(), text, done: false }])
    setNewTask('')
  }
  function toggleTask(id) { setTasks(t => t.map(x => x.id === id ? { ...x, done: !x.done } : x)) }
  function removeTask(id) { setTasks(t => t.filter(x => x.id !== id)) }

  const progress = session ? 1 - secondsLeft / totalSeconds() : 0
  const { m, sec } = formatTime(secondsLeft)

  // ─── PICK SCREEN ───────────────────────────────────────
  if (sessionIdx === null) {
    return (
      <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Unbounded:wght@300;700;900&display=swap');
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
          body { background: #000; }
          .pick-bg { position: fixed; inset: 0; z-index: 0; background: url('/batman.jpg') center top / cover no-repeat; opacity: 0.22; filter: grayscale(30%) contrast(1.1); }
          .pick-vig { position: fixed; inset: 0; z-index: 1; background: radial-gradient(ellipse 110% 85% at 50% 0%, rgba(0,0,0,.05) 0%, rgba(0,0,0,.78) 58%, #000 100%); }
          .pick-wrap { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; width: 100%; }
          .scard { position: relative; width: 100%; max-width: 340px; height: 195px; border-radius: 4px; overflow: hidden; cursor: pointer; border: 1px solid rgba(255,255,255,.08); transition: transform .3s ease, box-shadow .3s ease; }
          .scard:hover { transform: translateY(-5px) scale(1.012); box-shadow: 0 24px 64px rgba(0,0,0,.75); }
          .scard-bg { position: absolute; inset: 0; background-size: cover; background-position: center; transition: transform .4s ease; }
          .scard:hover .scard-bg { transform: scale(1.05); }
          .scard-ink { position: absolute; inset: 0; background: linear-gradient(140deg, rgba(0,0,0,.72) 0%, rgba(0,0,0,.28) 100%); display: flex; flex-direction: column; justify-content: flex-end; padding: 22px; }
          .scard-hrs  { font-family: 'Unbounded', sans-serif; font-size: 11px; font-weight: 300; letter-spacing: .3em; color: rgba(255,255,255,.44); margin-bottom: 5px; }
          .scard-name { font-family: 'Unbounded', sans-serif; font-size: 21px; font-weight: 700; color: #fff; line-height: 1.1; }
          .scard-meta { font-family: 'DM Mono', monospace; font-size: 11px; color: rgba(255,255,255,.38); margin-top: 7px; letter-spacing: .1em; }
          .scard-arr { position: absolute; top: 18px; right: 18px; width: 30px; height: 30px; border-radius: 50%; border: 1px solid rgba(255,255,255,.22); display: flex; align-items: center; justify-content: center; font-size: 13px; color: rgba(255,255,255,.52); transition: all .2s; }
          .scard:hover .scard-arr { background: rgba(255,255,255,.14); border-color: rgba(255,255,255,.44); color: #fff; }
        `}</style>
        <div className="pick-bg" />
        <div className="pick-vig" />
        <div className="pick-wrap">
          <p style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 11, fontWeight: 300, letterSpacing: '.55em', color: 'rgba(255,255,255,.28)', marginBottom: 18, textAlign: 'center' }}>STUDY WITH ME</p>
          <h1 style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 30, fontWeight: 900, color: '#fff', textAlign: 'center', letterSpacing: '-.02em', marginBottom: 56, lineHeight: 1.15 }}>
            CHOOSE YOUR<br /><span style={{ color: 'rgba(255,255,255,.18)' }}>SESSION.</span>
          </h1>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%', maxWidth: 340 }}>
            {SESSIONS.map((s, i) => (
              <div key={i} className="scard" onClick={() => setSessionIdx(i)}>
                <div className="scard-bg" style={{ backgroundImage: `url(${s.bg})` }} />
                <div className="scard-ink">
                  <p className="scard-hrs">{['2 HOURS', '4 HOURS', '6 HOURS'][i]}</p>
                  <p className="scard-name">{s.label}</p>
                  <p className="scard-meta">{s.work}min focus · {s.shortBreak}min break · {s.cycles} cycles</p>
                </div>
                <div className="scard-arr">→</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // ─── TIMER SCREEN ──────────────────────────────────────
  const circumference = 2 * Math.PI * 120
  const strokeDash    = circumference * progress
  const modeColors    = ['#ff6b47', '#4ecdc4', '#a8d8a8']
  const modeColor     = modeColors[modeIdx]
  const volPct        = Math.round(volume * 100)

  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden', fontFamily: "'DM Mono','Courier New',monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Unbounded:wght@300;700;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #000; }
        .t-bg  { position: fixed; inset: 0; z-index: 0; background-size: cover; background-position: center; transition: opacity 1s ease, filter 1.2s ease; }
        .t-ov  { position: fixed; inset: 0; z-index: 1; background: linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,.15) 45%, rgba(0,0,0,.72) 100%); }
        .t-scroll { position: relative; z-index: 2; min-height: 100vh; display: flex; flex-direction: column; align-items: center; padding: 32px 20px 48px; }
        .topbar { width: 100%; max-width: 420px; display: flex; justify-content: space-between; align-items: center; }
        .back-btn { background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.15); color: rgba(255,255,255,.7); font-family: 'DM Mono', monospace; font-size: 11px; letter-spacing: .15em; padding: 8px 16px; border-radius: 2px; cursor: pointer; transition: all .2s; }
        .back-btn:hover { background: rgba(255,255,255,.15); color: #fff; }
        .dot { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,.18); transition: background .3s; }
        .dot.lit { background: ${modeColor}; }
        .mode-tabs { display: flex; margin-bottom: 44px; background: rgba(0,0,0,.3); border: 1px solid rgba(255,255,255,.1); border-radius: 2px; overflow: hidden; }
        .mode-tab { font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: .2em; color: rgba(255,255,255,.32); padding: 10px 18px; cursor: pointer; transition: all .2s; white-space: nowrap; border: none; background: transparent; border-right: 1px solid rgba(255,255,255,.08); }
        .mode-tab:last-child { border-right: none; }
        .mode-tab.on { color: #fff; background: rgba(255,255,255,.1); }
        .mode-tab:hover:not(.on) { color: rgba(255,255,255,.6); background: rgba(255,255,255,.05); }
        .ring-wrap { position: relative; width: 280px; height: 280px; display: flex; align-items: center; justify-content: center; }
        .ring-svg  { position: absolute; inset: 0; transform: rotate(-90deg); overflow: visible; }
        .ring-track { fill: none; stroke: rgba(255,255,255,.07); stroke-width: 2; }
        .ring-prog  { fill: none; stroke-width: 2.5; stroke-linecap: round; transition: stroke-dashoffset .9s cubic-bezier(.4,0,.2,1); filter: drop-shadow(0 0 8px currentColor); }
        .t-digits { font-family: 'Unbounded', sans-serif; font-size: 72px; font-weight: 900; color: #fff; letter-spacing: -.04em; line-height: 1; text-shadow: 0 0 40px rgba(255,255,255,.12); }
        .t-colon  { font-family: 'Unbounded', sans-serif; font-size: 60px; font-weight: 300; color: rgba(255,255,255,.38); margin: 0 2px; line-height: 1; }
        .t-label  { position: absolute; bottom: -28px; font-family: 'DM Mono', monospace; font-size: 11px; letter-spacing: .35em; color: rgba(255,255,255,.4); white-space: nowrap; }
        @keyframes pulseOut { 0% { opacity: .75; transform: scale(.9); } 100% { opacity: 0; transform: scale(1.16); } }
        .pulse-ring { position: absolute; inset: -18px; border-radius: 50%; border: 1px solid ${modeColor}; opacity: 0; }
        .pulse-ring.pop { animation: pulseOut 1.3s ease-out forwards; }
        .btn-sec { width: 48px; height: 48px; border-radius: 50%; border: 1px solid rgba(255,255,255,.2); background: rgba(255,255,255,.07); color: rgba(255,255,255,.6); cursor: pointer; font-size: 17px; display: flex; align-items: center; justify-content: center; transition: all .2s; backdrop-filter: blur(6px); }
        .btn-sec:hover { background: rgba(255,255,255,.14); color: #fff; border-color: rgba(255,255,255,.38); }
        .btn-main { width: 80px; height: 80px; border-radius: 50%; border: none; background: #fff; color: #000; cursor: pointer; font-size: 22px; display: flex; align-items: center; justify-content: center; transition: all .25s; box-shadow: 0 8px 32px rgba(0,0,0,.45); }
        .btn-main:hover { transform: scale(1.07); box-shadow: 0 14px 42px rgba(0,0,0,.55), 0 0 0 6px rgba(255,255,255,.07); }
        .btn-main:active { transform: scale(.97); }
        .btn-main.paused { background: rgba(255,255,255,.13); color: #fff; border: 1px solid rgba(255,255,255,.28); }
        .fin-banner { position: fixed; top: 0; left: 0; right: 0; z-index: 20; background: ${modeColor}; color: #000; text-align: center; padding: 14px; font-family: 'Unbounded', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: .28em; cursor: pointer; }
        .panel { width: 100%; max-width: 420px; background: rgba(0,0,0,.5); border: 1px solid rgba(255,255,255,.1); border-radius: 4px; padding: 16px 18px; backdrop-filter: blur(14px); }
        .panel-hdr { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
        .panel-title { font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: .3em; color: rgba(255,255,255,.38); text-transform: uppercase; }
        .track-row { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 13px; }
        .track-btn { font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: .1em; padding: 6px 11px; border-radius: 2px; cursor: pointer; transition: all .2s; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.04); color: rgba(255,255,255,.45); }
        .track-btn:hover { background: rgba(255,255,255,.1); color: rgba(255,255,255,.8); }
        .track-btn.sel { background: rgba(255,255,255,.14); border-color: rgba(255,255,255,.32); color: #fff; }
        .vol-row { display: flex; align-items: center; gap: 10px; }
        .vol-icon { font-size: 13px; color: rgba(255,255,255,.38); width: 16px; text-align: center; flex-shrink: 0; }
        .vol-slider { -webkit-appearance: none; flex: 1; height: 2px; border-radius: 2px; outline: none; cursor: pointer; background: linear-gradient(to right, rgba(255,255,255,.72) 0%, rgba(255,255,255,.72) ${volPct}%, rgba(255,255,255,.14) ${volPct}%, rgba(255,255,255,.14) 100%); }
        .vol-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 13px; height: 13px; border-radius: 50%; background: #fff; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,.45); }
        .pp-btn { width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0; border: 1px solid rgba(255,255,255,.18); background: rgba(255,255,255,.08); color: rgba(255,255,255,.65); cursor: pointer; font-size: 11px; display: flex; align-items: center; justify-content: center; transition: all .2s; }
        .pp-btn:hover { background: rgba(255,255,255,.16); color: #fff; }
        .pp-btn:disabled { opacity: .3; cursor: not-allowed; }
        .task-input-row { display: flex; gap: 8px; margin-bottom: 11px; }
        .task-input { flex: 1; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.11); color: #fff; font-family: 'DM Mono', monospace; font-size: 12px; padding: 8px 11px; border-radius: 2px; outline: none; transition: border .2s; }
        .task-input::placeholder { color: rgba(255,255,255,.18); }
        .task-input:focus { border-color: rgba(255,255,255,.3); }
        .task-add { width: 36px; height: 36px; flex-shrink: 0; border-radius: 2px; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.18); color: #fff; font-size: 20px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .2s; }
        .task-add:hover { background: rgba(255,255,255,.18); }
        .task-list { display: flex; flex-direction: column; gap: 5px; max-height: 190px; overflow-y: auto; }
        .task-list::-webkit-scrollbar { width: 3px; }
        .task-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,.14); border-radius: 2px; }
        .task-item { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 2px; background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.07); }
        .task-item:hover { background: rgba(255,255,255,.07); }
        .task-check { width: 16px; height: 16px; border-radius: 50%; border: 1px solid rgba(255,255,255,.24); cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center; transition: all .2s; background: transparent; }
        .task-check.ticked { background: ${modeColor}; border-color: ${modeColor}; }
        .task-text { flex: 1; font-family: 'DM Mono', monospace; font-size: 12px; color: rgba(255,255,255,.72); }
        .task-text.ticked { text-decoration: line-through; color: rgba(255,255,255,.22); }
        .task-del { background: none; border: none; color: rgba(255,255,255,.2); cursor: pointer; font-size: 17px; padding: 0 2px; line-height: 1; transition: color .2s; }
        .task-del:hover { color: rgba(255,80,80,.7); }
        .tasks-empty { font-family: 'DM Mono', monospace; font-size: 11px; color: rgba(255,255,255,.14); text-align: center; padding: 14px 0; letter-spacing: .15em; }
        .info-lbl { font-family: 'DM Mono', monospace; font-size: 9px; letter-spacing: .3em; color: rgba(255,255,255,.28); text-transform: uppercase; }
        .info-val  { font-family: 'Unbounded', sans-serif; font-size: 16px; font-weight: 700; color: rgba(255,255,255,.82); }
      `}</style>

      <div className="t-bg" style={{ backgroundImage: `url(${session.bg})`, opacity: running ? 1 : 0.68, filter: running ? 'none' : 'blur(2px) saturate(0.75)' }} />
      <div className="t-ov" />

      {finished && (
        <div className="fin-banner" onClick={handleSkip}>
          {modeIdx === 0 ? '🍅 FOCUS DONE — TAKE YOUR BREAK' : '⚡ BREAK OVER — BACK TO WORK'}&nbsp;&nbsp;· click to continue
        </div>
      )}

      <div className="t-scroll">

        {/* top bar */}
        <div className="topbar">
          <button className="back-btn" onClick={() => { setSessionIdx(null); setRunning(false) }}>← Back</button>
          <span style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 10, fontWeight: 300, letterSpacing: '.35em', color: 'rgba(255,255,255,.42)' }}>{session.label}</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {Array.from({ length: session.cycles }).map((_, i) => (
              <div key={i} className={`dot ${i < cycleCount % session.cycles || (cycleCount > 0 && cycleCount % session.cycles === 0) ? 'lit' : ''}`} />
            ))}
          </div>
        </div>

        {/* timer */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, justifyContent: 'center', paddingTop: 36, paddingBottom: 36 }}>
          <div className="mode-tabs">
            {MODES.map((name, i) => (
              <button key={i} className={`mode-tab ${modeIdx === i ? 'on' : ''}`} onClick={() => setModeIdx(i)}>{name}</button>
            ))}
          </div>
          <div className="ring-wrap">
            <div className={`pulse-ring ${pulse ? 'pop' : ''}`} />
            <svg className="ring-svg" viewBox="0 0 280 280">
              <circle className="ring-track" cx="140" cy="140" r="120" />
              <circle className="ring-prog" cx="140" cy="140" r="120" stroke={modeColor} strokeDasharray={circumference} strokeDashoffset={circumference - strokeDash} />
            </svg>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, position: 'relative', zIndex: 1 }}>
              <span className="t-digits">{m}</span>
              <span className="t-colon">:</span>
              <span className="t-digits">{sec}</span>
              <span className="t-label">{MODES[modeIdx]}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 68 }}>
            <button className="btn-sec" onClick={handleReset}>↺</button>
            <button className={`btn-main ${running ? 'paused' : ''}`} onClick={handleStartPause} disabled={finished}>
              {running ? '⏸' : finished ? '✓' : '▶'}
            </button>
            <button className="btn-sec" onClick={handleSkip}>⏭</button>
          </div>
        </div>

        {/* music panel */}
        <div className="panel" style={{ marginBottom: 12 }}>
          <div className="panel-hdr">
            <span className="panel-title">♫ &nbsp;Ambient Sound</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: "'DM Mono'", fontSize: 10, color: 'rgba(255,255,255,.28)', letterSpacing: '.1em' }}>
                {musicPlaying && trackId !== 'none' ? TRACKS.find(t => t.id === trackId)?.label : 'off'}
              </span>
              <button className="pp-btn" onClick={() => { if (trackId !== 'none') setMusicPlaying(p => !p) }} disabled={trackId === 'none'}>
                {musicPlaying ? '⏸' : '▶'}
              </button>
            </div>
          </div>
          <div className="track-row">
            {TRACKS.map(t => (
              <button key={t.id} className={`track-btn ${trackId === t.id ? 'sel' : ''}`}
                onClick={() => { setTrackId(t.id); if (t.id !== 'none') setMusicPlaying(true); else setMusicPlaying(false) }}>
                {t.icon}&nbsp;{t.label}
              </button>
            ))}
          </div>
          <div className="vol-row">
            <span className="vol-icon">{volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}</span>
            <input type="range" min="0" max="1" step="0.01" value={volume} onChange={e => setVolume(parseFloat(e.target.value))} className="vol-slider" />
            <span style={{ fontFamily: "'DM Mono'", fontSize: 10, color: 'rgba(255,255,255,.28)', minWidth: 26, textAlign: 'right' }}>{volPct}</span>
          </div>
        </div>

        {/* tasks panel */}
        <div className="panel" style={{ marginBottom: 20 }}>
          <div className="panel-hdr" style={{ cursor: 'pointer' }} onClick={() => setShowTasks(s => !s)}>
            <span className="panel-title">✓ &nbsp;Task List</span>
            <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontFamily: "'DM Mono'", fontSize: 10, color: 'rgba(255,255,255,.25)' }}>
                {tasks.filter(t => t.done).length}/{tasks.length}
              </span>
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,.3)' }}>{showTasks ? '▲' : '▼'}</span>
            </span>
          </div>
          {showTasks && (
            <>
              <form className="task-input-row" onSubmit={addTask}>
                <input className="task-input" placeholder="add a task..." value={newTask} onChange={e => setNewTask(e.target.value)} maxLength={60} />
                <button type="submit" className="task-add">+</button>
              </form>
              <div className="task-list">
                {tasks.length === 0
                  ? <p className="tasks-empty">no tasks yet</p>
                  : tasks.map(task => (
                    <div key={task.id} className="task-item">
                      <div className={`task-check ${task.done ? 'ticked' : ''}`} onClick={() => toggleTask(task.id)}>
                        {task.done && <span style={{ fontSize: 9, color: '#000', fontWeight: 700 }}>✓</span>}
                      </div>
                      <span className={`task-text ${task.done ? 'ticked' : ''}`}>{task.text}</span>
                      <button className="task-del" onClick={() => removeTask(task.id)}>×</button>
                    </div>
                  ))
                }
              </div>
            </>
          )}
        </div>

        {/* bottom info */}
        <div style={{ width: '100%', maxWidth: 420, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="info-lbl">Cycles Done</span>
            <span className="info-val">{cycleCount} / {session.cycles}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
            <span className="info-lbl">Mode</span>
            <span className="info-val" style={{ color: modeColor }}>{['FOCUS', 'REST', 'LONG REST'][modeIdx]}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
            <span className="info-lbl">Work</span>
            <span className="info-val">{session.work}m</span>
          </div>
        </div>

      </div>
    </div>
  )
}