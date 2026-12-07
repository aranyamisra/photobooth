// Tiny synthesized sound effects (Web Audio), so there are no audio files to ship.
let ctx

const getCtx = () => {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function beep(freq = 880, dur = 0.12) {
  const c = getCtx()
  const t = c.currentTime
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'square'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.1, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(gain).connect(c.destination)
  osc.start(t)
  osc.stop(t + dur)
}

// One mechanical "click": a short burst of filtered noise
function click(c, at, freq, vol) {
  const len = Math.floor(c.sampleRate * 0.08)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
  const src = c.createBufferSource()
  src.buffer = buf
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = freq
  filter.Q.value = 0.9
  const gain = c.createGain()
  gain.gain.value = vol
  src.connect(filter).connect(gain).connect(c.destination)
  src.start(at)
}

// Two-part shutter: open, then close
export function shutter() {
  const c = getCtx()
  const t = c.currentTime
  click(c, t, 2400, 1)
  click(c, t + 0.09, 1500, 0.8)
}