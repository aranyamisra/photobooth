import { useEffect, useRef, useState } from 'react'
import { LAYOUTS } from '../lib/strip'
import { beep, shutter } from '../lib/sounds'

const COUNTDOWNS = [3, 5, 10]
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export default function Capture({ layout, retakeIndex, settings, onSettings, onBack, onDone }) {
  const single = retakeIndex !== null
  const total = single ? 1 : LAYOUTS[layout].frames
  const videoRef = useRef(null)
  const cancelled = useRef(false)
  const [status, setStatus] = useState('starting') // starting | ready | error
  const [running, setRunning] = useState(false)
  const [count, setCount] = useState(null)
  const [shot, setShot] = useState(0)
  const [flash, setFlash] = useState(false)
  const [thumbs, setThumbs] = useState([])

  useEffect(() => {
    cancelled.current = false
    let dead = false
    let stream
    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      })
      .then((s) => {
        if (dead) return s.getTracks().forEach((t) => t.stop())
        stream = s
        videoRef.current.srcObject = s
        setStatus('ready')
      })
      .catch(() => setStatus('error'))

    return () => {
      dead = true
      cancelled.current = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  // Grab the current video frame, center-cropped to 4:3 and mirrored
  const grab = () => {
    const v = videoRef.current
    const W = 800
    const H = 600
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')
    const vw = v.videoWidth
    const vh = v.videoHeight
    const scale = Math.max(W / vw, H / vh)
    const sw = W / scale
    const sh = H / scale
    ctx.translate(W, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(v, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, W, H)
    return c.toDataURL('image/jpeg', 0.92)
  }

  const start = async () => {
    setRunning(true)
    setThumbs([])
    const shots = []
    for (let i = 0; i < total; i++) {
      setShot(i + 1)
      for (let c = settings.countdown; c > 0; c--) {
        if (cancelled.current) return
        setCount(c)
        if (settings.sound) beep(c === 1 ? 1175 : 880, c === 1 ? 0.25 : 0.12)
        await sleep(1000)
      }
      if (cancelled.current) return
      setCount(null)
      setFlash(true)
      if (settings.sound) shutter()
      shots.push(grab())
      setThumbs([...shots])
      await sleep(150)
      setFlash(false)
      if (!single) await sleep(1000)
    }
    onDone(shots)
  }

  const chip = (active) =>
    `border-2 border-ink rounded-lg px-3 py-1.5 font-display text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
      active ? 'bg-booth text-cream' : 'bg-white'
    }`

  return (
    <div className="w-full max-w-2xl text-center">
      <div className="relative aspect-[4/3] bg-ink rounded-2xl border-4 border-ink shadow-[8px_8px_0_#d62828] overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)' }}
        />

        {status === 'error' && (
          <p className="absolute inset-0 grid place-items-center text-cream p-6">
            Can't reach your camera. Allow camera access in the browser, then reload.
          </p>
        )}

        {count && (
          <div className="absolute inset-0 grid place-items-center">
            <span className="font-display text-cream text-9xl drop-shadow-[0_6px_0_#d62828]">
              {count}
            </span>
          </div>
        )}

        {(running || single) && (
          <span className="absolute top-3 left-3 bg-booth text-cream font-display px-3 py-1 rounded-lg">
            {single ? `Retaking frame ${retakeIndex + 1}` : `${shot}/${total}`}
          </span>
        )}

        <div
          className={`absolute inset-0 bg-white pointer-events-none transition-opacity ${
            flash ? 'opacity-100 duration-0' : 'opacity-0 duration-500'
          }`}
        />
      </div>

      <div className="flex justify-center gap-2 mt-5 h-14">
        {thumbs.map((t, i) => (
          <img
            key={i}
            src={t}
            alt={`Shot ${i + 1}`}
            className="h-full aspect-[4/3] object-cover rounded-md border-2 border-ink"
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap justify-center items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm">Timer</span>
          {COUNTDOWNS.map((s) => (
            <button
              key={s}
              className={chip(settings.countdown === s)}
              disabled={running}
              onClick={() => onSettings({ ...settings, countdown: s })}
            >
              {s}s
            </button>
          ))}
        </div>
        <button
          className={chip(settings.sound)}
          onClick={() => onSettings({ ...settings, sound: !settings.sound })}
        >
          Sound {settings.sound ? 'on' : 'off'}
        </button>
      </div>

      <div className="mt-6 flex justify-center gap-4">
        <button className="btn btn-light" onClick={onBack} disabled={running}>
          Back
        </button>
        <button className="btn" onClick={start} disabled={status !== 'ready' || running}>
          {running ? 'Pose!' : single ? 'Retake' : 'Start'}
        </button>
      </div>
    </div>
  )
}