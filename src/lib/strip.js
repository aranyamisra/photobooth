// Strip layouts, filters, and the canvas compositor.
// Filters are done with pixel math (getImageData) instead of ctx.filter,
// because Safari doesn't support ctx.filter.

export const LAYOUTS = {
  strip4: { label: '4 Strip', frames: 4, cols: 1 },
  strip3: { label: '3 Strip', frames: 3, cols: 1 },
  strip2: { label: '2 Strip', frames: 2, cols: 1 },
  grid4: { label: '2×2 Grid', frames: 4, cols: 2 },
}

export const FILTERS = {
  none: 'Original',
  bw: 'B&W',
  sepia: 'Sepia',
  vintage: 'Vintage',
  warm: 'Warm film',
}

export const FONTS = {
  caveat: { label: 'Handwritten', family: 'Caveat', weight: 700, size: 76 },
  pacifico: { label: 'Script', family: 'Pacifico', weight: 400, size: 60 },
  marker: { label: 'Marker', family: 'Permanent Marker', weight: 400, size: 60 },
  typewriter: { label: 'Typewriter', family: 'Special Elite', weight: 400, size: 56 },
  bungee: { label: 'Chunky', family: 'Bungee', weight: 400, size: 56 },
  playfair: { label: 'Classic', family: 'Playfair Display', weight: 700, size: 64, style: 'italic' },
}

export const BORDERS = {
  plain: 'Plain',
  rounded: 'Rounded',
  double: 'Double line',
  dashed: 'Stitched',
  film: 'Film strip',
}

export const FRAMES = {
  cream: { bg: '#fff6e5', ink: '#2b1a14' },
  red: { bg: '#d62828', ink: '#fff6e5' },
  black: { bg: '#1a1a1a', ink: '#fff6e5' },
  pink: { bg: '#ffb3c1', ink: '#2b1a14' },
  blue: { bg: '#a8d0f0', ink: '#2b1a14' },
}

const PHOTO_W = 600
const PHOTO_H = 450 // 4:3, matches the capture crop
const PAD = 40
const GAP = 24
const FOOTER = 190

const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v)
const pad2 = (n) => String(n).padStart(2, '0')

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.src = src
  })

function applyFilter(ctx, x, y, w, h, name) {
  if (name === 'none') return
  const img = ctx.getImageData(x, y, w, h)
  const d = img.data

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i]
    let g = d[i + 1]
    let b = d[i + 2]
    const lum = 0.299 * r + 0.587 * g + 0.114 * b

    if (name === 'bw') {
      r = g = b = (lum - 128) * 1.2 + 128
    } else if (name === 'sepia') {
      const nr = 0.393 * r + 0.769 * g + 0.189 * b
      const ng = 0.349 * r + 0.686 * g + 0.168 * b
      const nb = 0.272 * r + 0.534 * g + 0.131 * b
      r = nr
      g = ng
      b = nb
    } else if (name === 'vintage') {
      // faded blacks, warm tint, a little grain
      const n = (Math.random() - 0.5) * 30
      r = r * 0.9 + 40 + n
      g = g * 0.85 + 32 + n
      b = b * 0.75 + 30 + n
    } else if (name === 'warm') {
      r = (r - 128) * 1.1 + 128 + 12
      g = (g - 128) * 1.1 + 128 + 2
      b = (b - 128) * 1.1 + 128 - 18
    }

    d[i] = clamp(r)
    d[i + 1] = clamp(g)
    d[i + 2] = clamp(b)
  }
  ctx.putImageData(img, x, y)

  if (name === 'vintage') {
    // vignette
    const grad = ctx.createRadialGradient(x + w / 2, y + h / 2, h * 0.35, x + w / 2, y + h / 2, h * 0.85)
    grad.addColorStop(0, 'rgba(0,0,0,0)')
    grad.addColorStop(1, 'rgba(0,0,0,0.4)')
    ctx.fillStyle = grad
    ctx.fillRect(x, y, w, h)
  }
}

// One date stamp for the whole strip, bottom-right of the footer
function drawDateStamp(ctx, canvas, padX) {
  const d = new Date()
  const stamp = `'${String(d.getFullYear()).slice(2)} ${pad2(d.getMonth() + 1)} ${pad2(d.getDate())}`
  ctx.save()
  ctx.font = '48px VT323, monospace'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#ff8a1f'
  ctx.shadowColor = 'rgba(255,110,0,0.8)'
  ctx.shadowBlur = 8
  ctx.fillText(stamp, canvas.width - padX, canvas.height - 36)
  ctx.restore()
}

// Outline borders sit in the padding around the photos
function drawBorder(ctx, canvas, border, frame) {
  ctx.save()
  ctx.strokeStyle = frame.ink
  if (border === 'double') {
    ctx.lineWidth = 5
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24)
    ctx.lineWidth = 2
    ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44)
  } else if (border === 'dashed') {
    ctx.lineWidth = 4
    ctx.setLineDash([16, 10])
    ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36)
  }
  ctx.restore()
}

// Sprocket holes down both sides
function drawFilmHoles(ctx, canvas, padX) {
  const hw = 26
  const hh = 38
  ctx.fillStyle = '#fff6e5'
  for (let y = 24; y < canvas.height - hh; y += 64) {
    ctx.beginPath()
    ctx.roundRect((padX - hw) / 2, y, hw, hh, 7)
    ctx.fill()
    ctx.beginPath()
    ctx.roundRect(canvas.width - (padX + hw) / 2, y, hw, hh, 7)
    ctx.fill()
  }
}

export async function renderStrip(canvas, photos, opts, token = { stale: false }) {
  const { layout, filter, caption, showDate, font, border } = opts
  const film = border === 'film'
  // Film strip uses its own dark look, so it ignores the frame color
  const frame = film ? { bg: '#161616', ink: '#fff6e5' } : opts.frame
  const padX = film ? 90 : PAD
  const { cols } = LAYOUTS[layout]
  const rows = Math.ceil(photos.length / cols)
  const f = FONTS[font]
  const fontStr = (size) => `${f.style || 'normal'} ${f.weight} ${size}px "${f.family}"`

  const [images] = await Promise.all([
    Promise.all(photos.map(loadImage)),
    document.fonts.load('48px "VT323"'),
    document.fonts.load(fontStr(48)),
  ])
  if (token.stale) return

  canvas.width = padX * 2 + cols * PHOTO_W + (cols - 1) * GAP
  canvas.height = PAD * 2 + rows * PHOTO_H + (rows - 1) * GAP + FOOTER
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = frame.bg
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  if (film) drawFilmHoles(ctx, canvas, padX)
  else drawBorder(ctx, canvas, border, frame)

  images.forEach((img, i) => {
    const x = padX + (i % cols) * (PHOTO_W + GAP)
    const y = PAD + Math.floor(i / cols) * (PHOTO_H + GAP)

    // filter on an offscreen canvas first, so rounded corners stay clean
    const tmp = document.createElement('canvas')
    tmp.width = PHOTO_W
    tmp.height = PHOTO_H
    const tctx = tmp.getContext('2d', { willReadFrequently: true })
    tctx.drawImage(img, 0, 0, PHOTO_W, PHOTO_H)
    applyFilter(tctx, 0, 0, PHOTO_W, PHOTO_H, filter)

    ctx.save()
    if (border === 'rounded') {
      ctx.beginPath()
      ctx.roundRect(x, y, PHOTO_W, PHOTO_H, 32)
      ctx.clip()
    }
    ctx.drawImage(tmp, x, y)
    ctx.restore()
  })

  if (caption.trim()) {
    let size = f.size
    ctx.fillStyle = frame.ink
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = fontStr(size)
    while (ctx.measureText(caption).width > canvas.width - padX * 2 && size > 24) {
      size -= 4
      ctx.font = fontStr(size)
    }
    ctx.fillText(caption, canvas.width / 2, canvas.height - FOOTER + 65)
  }

  if (showDate) drawDateStamp(ctx, canvas, padX)
}