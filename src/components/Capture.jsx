import { useEffect, useRef, useState } from 'react'
import { LAYOUTS } from '../lib/strip'

const COUNTDOWN = 3 // seconds before each shot (also your pose-change time)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export default function Capture({ layout, onBack, onDone }) {
  const total = LAYOUTS[layout].frames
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
      for (let c = COUNTDOWN; c > 0; c--) {
        if (cancelled.current) return
        setCount(c)
        await sleep(1000)
      }
      if (cancelled.current) return
      setCount(null)
      setFlash(true)
      shots.push(grab())
      setThumbs([...shots])
      await sleep(150)
      setFlash(false)
      await sleep(1000)
    }
    onDone(shots)
  }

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

        {running && (
          <span className="absolute top-3 left-3 bg-booth text-cream font-display px-3 py-1 rounded-lg">
            {shot}/{total}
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

      <div className="mt-6 flex justify-center gap-4">
        <button className="btn btn-light" onClick={onBack} disabled={running}>
          Back
        </button>
        <button className="btn" onClick={start} disabled={status !== 'ready' || running}>
          {running ? 'Pose!' : 'Start'}
        </button>
      </div>
    </div>
  )
}