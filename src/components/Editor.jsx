import { useEffect, useRef, useState } from 'react'
import { FILTERS, FONTS, FRAMES, renderStrip } from '../lib/strip'

export default function Editor({ photos, layout, onRetake, onRestart }) {
  const canvasRef = useRef(null)
  const [filter, setFilter] = useState('vintage')
  const [frame, setFrame] = useState('cream')
  const [caption, setCaption] = useState('')
  const [font, setFont] = useState('caveat')
  const [showDate, setShowDate] = useState(true)

  useEffect(() => {
    const token = { stale: false }
    renderStrip(canvasRef.current, photos, { layout, filter, frame: FRAMES[frame], caption, showDate, font }, token)
    return () => {
      token.stale = true
    }
  }, [photos, layout, filter, frame, caption, showDate, font])

  const download = () =>
    canvasRef.current.toBlob((blob) => {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `photo-strip-${Date.now()}.png`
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

      <div className="w-full md:w-80 space-y-6">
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

        <div className="flex flex-wrap gap-3">
          <button className="btn" onClick={download}>
            Download
          </button>
          <button className="btn btn-light" onClick={onRetake}>
            Retake
          </button>
          <button className="btn btn-light" onClick={onRestart}>
            New strip
          </button>
        </div>
      </div>
    </div>
  )
}