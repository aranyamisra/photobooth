import { APP_NAME } from '../config'

const pad2 = (n) => String(n).padStart(2, '0')
const stamp = () => {
  const d = new Date()
  return `'${String(d.getFullYear()).slice(2)} ${pad2(d.getMonth() + 1)} ${pad2(d.getDate())}`
}

// Little cartoon "photos" for the strip
const SAMPLE_FRAMES = [
  { bg: '#ffb3c1', shirt: '#d62828', dx: 0, tilt: 0 },
  { bg: '#a8d0f0', shirt: '#2b1a14', dx: -8, tilt: -8 },
  { bg: '#f4b942', shirt: '#fff3dc', dx: 8, tilt: 8 },
  { bg: '#fff3dc', shirt: '#d62828', dx: 0, tilt: 0 },
]

function SampleFrame({ y, bg, shirt, dx, tilt }) {
  return (
    <svg x="8" y={y} width="84" height="63" viewBox="0 0 84 63">
      <rect width="84" height="63" fill={bg} />
      <ellipse cx={42 + dx} cy="66" rx="26" ry="20" fill={shirt} />
      <g transform={`rotate(${tilt} ${42 + dx} 46)`}>
        <circle cx={42 + dx} cy="30" r="13" fill="#f2c9a0" />
        <circle cx={37 + dx} cy="28" r="1.7" fill="#2b1a14" />
        <circle cx={47 + dx} cy="28" r="1.7" fill="#2b1a14" />
        <path d={`M${37 + dx} 34 q5 5 10 0`} stroke="#2b1a14" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  )
}

function BoothHero() {
  return (
    <svg viewBox="0 0 360 680" role="img" aria-label="A photo booth printing a photo strip" className="w-full h-auto max-w-sm mx-auto">
      <defs>
        <clipPath id="below-slot">
          <rect x="0" y="344" width="360" height="336" />
        </clipPath>
      </defs>

      {/* booth body */}
      <rect x="40" y="20" width="280" height="340" rx="28" fill="#d62828" stroke="#2b1a14" strokeWidth="6" />
      <rect x="90" y="36" width="180" height="44" rx="12" fill="#fff3dc" stroke="#2b1a14" strokeWidth="4" />
      <text x="180" y="67" textAnchor="middle" fontFamily="Bungee, sans-serif" fontSize="24" fill="#2b1a14">
        PHOTOS
      </text>

      {/* opening + curtains */}
      <rect x="84" y="100" width="192" height="200" rx="10" fill="#2b1a14" />
      <path d="M84 100h70c-10 60 10 120 0 200H84z" fill="#a31d1d" />
      <path d="M276 100h-70c10 60-10 120 0 200h70z" fill="#a31d1d" />
      <rect className="flash-anim" x="84" y="100" width="192" height="200" rx="10" fill="#fff" opacity="0" />

      {/* slot */}
      <rect x="110" y="326" width="140" height="14" rx="7" fill="#2b1a14" />

      {/* strip printing out of the slot */}
      <g clipPath="url(#below-slot)">
        <g transform="translate(130 348)">
          <g className="strip-anim">
            <rect width="100" height="308" fill="#fff6e5" stroke="#2b1a14" strokeWidth="3" />
            {SAMPLE_FRAMES.map((f, i) => (
              <SampleFrame key={i} y={8 + i * 69} {...f} />
            ))}
            <text x="92" y="298" textAnchor="end" fontFamily="VT323, monospace" fontSize="18" fill="#ff8a1f">
              {stamp()}
            </text>
          </g>
        </g>
      </g>
    </svg>
  )
}

const STEPS = [
  { n: 1, title: 'Pick', text: 'Choose your strip.' },
  { n: 2, title: 'Pose', text: '3, 2, 1... make a face.' },
  { n: 3, title: 'Style', text: 'Filters, borders, captions. Done.' },
]

const FEATURES = [
  { title: 'Filters', text: 'Go vintage. Go moody. Go B&W.', bg: '#ffb3c1' },
  { title: 'Borders', text: 'Film reels, stitches, round corners.', bg: '#a8d0f0' },
  { title: 'Sounds', text: 'Click! Beep beep beep.', bg: '#f4b942' },
  { title: 'Timer', text: '3, 5 or 10 seconds to get weird.', bg: '#ffffff' },
  { title: 'Retake', text: 'Blinked? Redo just that frame.', bg: '#ffb3c1' },
  { title: 'Date stamp', text: 'Instant retro, orange and all.', bg: '#a8d0f0' },
]

export default function Landing({ onStart }) {
  return (
    <div>
      {/* Hero */}
      <section
        className="border-b-4 border-ink"
        style={{
          backgroundImage: 'radial-gradient(rgba(43,26,20,0.14) 2px, transparent 2px)',
          backgroundSize: '24px 24px',
        }}
      >
        <div className="max-w-6xl mx-auto px-6 py-12 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div className="@container text-center md:text-left">
            <h1 className="font-display text-[clamp(2.5rem,15cqw,6rem)] leading-none whitespace-nowrap text-booth [text-shadow:4px_4px_0_#2b1a14]">
              {APP_NAME.toUpperCase()}
            </h1>
            <p className="font-display text-2xl md:text-3xl mt-6">Squeeze in. Make faces.</p>
            <p className="mt-3 text-lg">A free photo booth in your browser. No coins, no queue.</p>
            <div className="mt-8 flex flex-wrap gap-4 justify-center md:justify-start">
              <button className="btn text-xl" onClick={onStart}>
                Start
              </button>
              <a href="#how" className="btn btn-light inline-block text-center text-xl">
                How it works
              </a>
            </div>
          </div>
          <BoothHero />
        </div>
      </section>

      {/* Ribbon */}
      <div className="bg-ink text-cream font-display py-3 overflow-hidden" aria-hidden="true">
        <div className="marquee-track flex w-max">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0">
              {Array.from({ length: 8 }).map((_, i) => (
                <span key={i} className="px-6 whitespace-nowrap">
                  SAY CHEESE ✦ STRIKE A POSE ✦ GRAB YOUR STRIP ✦
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <section id="how" className="max-w-5xl mx-auto px-6 py-16 md:py-24">
        <h2 className="font-display text-3xl md:text-4xl text-center mb-12">Easy as 1, 2, 3</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map((s, i) => (
            <div
              key={s.n}
              className={`bg-white border-4 border-ink rounded-2xl p-6 shadow-[6px_6px_0_#2b1a14] text-center ${
                i === 0 ? 'md:-rotate-1' : i === 2 ? 'md:rotate-1' : ''
              }`}
            >
              <div className="mx-auto w-14 h-14 grid place-items-center rounded-full bg-booth text-cream border-4 border-ink font-display text-2xl">
                {s.n}
              </div>
              <h3 className="font-display text-2xl mt-4">{s.title}</h3>
              <p className="mt-2">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-white border-y-4 border-ink">
        <div className="max-w-5xl mx-auto px-6 py-16 md:py-24">
          <h2 className="font-display text-3xl md:text-4xl text-center mb-12">Fancy it up</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className={`border-4 border-ink rounded-2xl p-5 shadow-[5px_5px_0_#2b1a14] ${i % 2 ? 'sm:rotate-1' : 'sm:-rotate-1'}`}
                style={{ backgroundColor: f.bg }}
              >
                <h3 className="font-display text-xl">{f.title}</h3>
                <p className="mt-1">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final call to action */}
      <section className="bg-booth text-cream text-center px-6 py-16 md:py-20">
        <h2 className="font-display text-4xl md:text-5xl">Your turn.</h2>
        <button className="btn btn-light text-xl mt-8" onClick={onStart}>
          Start
        </button>
        <p className="mt-6 text-sm opacity-90">Photos never leave your device.</p>
      </section>

      <footer className="bg-ink text-cream text-center text-sm py-6">
        Made by{' '}
        <a
          href="https://github.com/aranyamisra"
          target="_blank"
          rel="noreferrer"
          className="font-display underline underline-offset-4 hover:text-booth"
        >
          Aranya Misra
        </a>
        {' '}© 2026
      </footer>
    </div>
  )
}