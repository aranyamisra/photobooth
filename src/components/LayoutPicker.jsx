import { LAYOUTS } from '../lib/strip'

export default function LayoutPicker({ onPick }) {
  return (
    <div className="text-center">
      <h2 className="font-display text-2xl mb-8">Pick your strip</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {Object.entries(LAYOUTS).map(([id, l]) => (
          <button
            key={id}
            onClick={() => onPick(id)}
            className="bg-white border-4 border-ink rounded-2xl p-4 shadow-[6px_6px_0_#2b1a14] hover:-translate-y-1 transition cursor-pointer"
          >
            <div
              className="grid gap-1.5 mx-auto mb-3 w-24"
              style={{ gridTemplateColumns: `repeat(${l.cols}, 1fr)` }}
            >
              {Array.from({ length: l.frames }).map((_, i) => (
                <div key={i} className="aspect-[4/3] bg-ink/80 rounded-sm" />
              ))}
            </div>
            <span className="font-display">{l.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}