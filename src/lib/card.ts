import { site } from '../config/site'
import type { Photo } from './letter'

export async function loadPicture(url: string) {
  const image = new Image()
  image.src = url
  await image.decode()
  return image
}

export function wrapText(text: string, width: number, measure: (text: string) => number) {
  return text.split(/\r?\n/).flatMap(paragraph => {
    const rows: string[] = []
    let line = ''
    for (const char of paragraph) {
      if (line && measure(line + char) > width) {
        rows.push(line)
        line = char
      } else {
        line += char
      }
    }
    return [...rows, line]
  })
}

export async function renderCard(text: string, photos: Photo[]) {
  const cover = await loadPicture(`${import.meta.env.BASE_URL}christmas-card.png`)
  const pictures = await Promise.all(photos.map(photo => loadPicture(photo.url)))
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')

  const width = 960
  const margin = 76
  const font = '25px "Hiragino Sans", "Noto Sans CJK JP", "Yu Gothic", sans-serif'
  ctx.font = font
  const measure = (value: string) => ctx.measureText(value).width
  const maxWidth = width - margin * 2
  const paragraphs = wrapText(text, maxWidth, measure)
  // Mobile browsers limit canvas dimensions. Compact excessive line breaks while keeping all wording.
  const lines = paragraphs.length <= 270 ? paragraphs : wrapText(text.replace(/\r?\n+/g, '  ↵  '), maxWidth, measure)
  const photosHeight = pictures.length ? 320 : 0
  const textTop = 437
  const lineHeight = 36
  canvas.width = width
  canvas.height = textTop + lines.length * lineHeight + photosHeight + 96

  const { cream, pink, gold, rose, ink } = site.palette
  ctx.fillStyle = pink
  ctx.fillRect(0, 0, width, canvas.height)
  ctx.fillStyle = cream
  ctx.strokeStyle = rose
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(29, 29, width - 58, canvas.height - 58, 28)
  ctx.fill()
  ctx.stroke()

  ctx.drawImage(cover, margin, 46, width - margin * 2, 353)
  ctx.font = font
  ctx.fillStyle = ink
  ctx.textBaseline = 'top'
  for (const [index, line] of lines.entries()) ctx.fillText(line, margin, textTop + index * lineHeight)

  if (pictures.length) {
    const top = textTop + lines.length * lineHeight + 15
    ctx.fillText('参考画像', margin, top)
    const gap = 12
    const tile = Math.min(250, (width - 2 * margin - (pictures.length - 1) * gap) / pictures.length)
    for (const [index, image] of pictures.entries()) {
      const boxX = margin + index * (tile + gap)
      const boxY = top + 45
      const scale = Math.min(tile / image.naturalWidth, tile / image.naturalHeight)
      const w = image.naturalWidth * scale
      const h = image.naturalHeight * scale
      ctx.fillStyle = pink
      ctx.fillRect(boxX, boxY, tile, tile)
      ctx.drawImage(image, boxX + (tile - w) / 2, boxY + (tile - h) / 2, w, h)
    }
  }

  ctx.fillStyle = gold
  ctx.fillRect(margin, canvas.height - 64, width - margin * 2, 2)
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG export unavailable')), 'image/png')
  })
}
