import { useEffect, useRef, useState } from 'react'
import { APP_NAME } from '../config'
import { BORDERS, FILTERS, FONTS, FRAMES, renderStrip } from '../lib/strip'

export default function Editor({ photos, layout, onRetake, onRetakeFrame, onRestart }) {
  const canvasRef = useRef(null)
  const [filter, setFilter] = useState('vintage')
  const [frame, setFrame] = useState('cream')
  const [caption, setCaption] = useState('')
  const [font, setFont] = useState('caveat')
  const [border, setBorder] = useState('plain')
  const [showDate, setShowDate] = useState(true)

  useEffect(() => {
    const token = { stale: false }
    renderStrip(canvasRef.current, photos, { layout, filter, frame: FRAMES[frame], caption, showDate, font, border }, token)
    return () => {
      token.stale = true
    }
  }, [photos, layout, filter, frame, caption, showDate, font, border])

  // e.g. snaproom-birthday-2026-12-07-1542.png
  const fileName = () => {
    const d = new Date()
    const p2 = (n) => String(n).padStart(2, '0')
    const when = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}`
    const slug = caption
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 30)
    return `${APP_NAME.toLowerCase()}${slug ? `-${slug}` : ''}-${when}.png`
  }

  const download = () =>
    canvasRef.current.toBlob((blob) => {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = fileName()
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }, 'image/png')

  const chip = (active) =>
    `border-2 border-ink rounded-lg px-3 py-1.5 font-display text-sm cursor-pointer ${
      active ? 'bg-booth text-cream' : 'bg-white'
    }`

  return (
    <div className="flex flex-col md:flex-row gap-10 items-start justify-center">
      <canvas
        ref={canvasRef}
        className="max-h-[75vh] max-w-full w-auto border-4 border-ink shadow-[8px_8px_0_#d62828] bg-white"
      />

      <div className="w-full md:w-96 space-y-6">
        <section>
          <h3 className="font-display mb-2">Filter</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(FILTERS).map(([id, label]) => (
              <button key={id} className={chip(filter === id)} onClick={() => setFilter(id)}>
                {label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="font-display mb-2">Border</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(BORDERS).map(([id, label]) => (
              <button key={id} className={chip(border === id)} onClick={() => setBorder(id)}>
                {label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="font-display mb-2">Frame color</h3>
          <div className="flex gap-3">
            {Object.entries(FRAMES).map(([id, f]) => (
              <button
                key={id}
                aria-label={id}
                onClick={() => setFrame(id)}
                className={`w-9 h-9 rounded-full border-4 cursor-pointer ${
                  frame === id ? 'border-booth' : 'border-ink'
                }`}
                style={{ backgroundColor: f.bg }}
              />
            ))}
          </div>
        </section>

        <section>
          <h3 className="font-display mb-2">Caption</h3>
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={40}
            placeholder="Add a caption"
            className="w-full border-4 border-ink rounded-xl px-3 py-2 bg-white"
          />
          <div className="flex flex-wrap gap-2 mt-3">
            {Object.entries(FONTS).map(([id, f]) => (
              <button
                key={id}
                className={chip(font === id)}
                style={{ fontFamily: `"${f.family}"`, fontWeight: f.weight, fontStyle: f.style || 'normal' }}
                onClick={() => setFont(id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 mt-3 cursor-pointer">
            <input type="checkbox" checked={showDate} onChange={(e) => setShowDate(e.target.checked)} />
            Date stamp on strip
          </label>
        </section>

        <section>
          <h3 className="font-display mb-2">Retake a frame</h3>
          <div className="flex gap-2">
            {photos.map((_, i) => (
              <button key={i} className={chip(false)} onClick={() => onRetakeFrame(i)}>
                {i + 1}
              </button>
            ))}
          </div>
        </section>

        <div className="flex gap-2">
          <button className="btn flex-1 whitespace-nowrap !px-2 !py-2 text-sm" onClick={download}>
            Download
          </button>
          <button className="btn btn-light flex-1 whitespace-nowrap !px-2 !py-2 text-sm" onClick={onRetake}>
            Retake all
          </button>
          <button className="btn btn-light flex-1 whitespace-nowrap !px-2 !py-2 text-sm" onClick={onRestart}>
            New strip
          </button>
        </div>
      </div>
    </div>
  )
}