import { wrapText } from './wrapText'

/** Everything in the picture. The drawings are copied from the verdict screen. */
export type VerdictPicture = {
  shout: string
  title: string
  quote: string
  moneyLabel: string
  tagline: string
  /** A sheep's day has a red background, like on the screen. */
  bad: boolean
  drawings: { mother: SVGElement; animal: SVGElement; burst: SVGElement; money: SVGElement }
}

const width = 1080
const height = 1350
const logo = 'ዋጋው ስንት ነው?'
const tibebHeight = 36

const font = (weight: 500 | 800, size: number) => `${weight} ${size}px "Noto Sans Ethiopic", sans-serif`
const color = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()

/**
 * Turns a drawing on the page into a picture that a canvas can draw.
 * A picture cuts off what sticks out of the drawing, so "margin" adds space at the top and the sides.
 */
async function loadDrawing(drawing: SVGElement, drawnHeight: number, margin = 0) {
  const [, , boxWidth = 0, boxHeight = 0] = (drawing.getAttribute('viewBox') ?? '').split(' ').map(Number)
  const scale = drawnHeight / boxHeight
  const size = { width: (boxWidth + margin * 2) * scale, height: (boxHeight + margin) * scale }
  const copy = drawing.cloneNode(true) as SVGElement
  for (const name of ['class', 'style']) copy.removeAttribute(name)
  copy.setAttribute('viewBox', `${-margin} ${-margin} ${boxWidth + margin * 2} ${boxHeight + margin}`)
  copy.setAttribute('width', String(size.width))
  copy.setAttribute('height', String(size.height))
  copy.setAttribute('color', color('coffee')) // Handwritten numbers use the color of the text around them.
  const image = new Image()
  image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
  await image.decode()
  return { image, ...size }
}

/** The woven border, in the same shapes as .tibeb in styles.css. */
function drawTibeb(pen: CanvasRenderingContext2D, top: number) {
  const shapes = [
    ['red', 'M0 0h24v18H0z'],
    ['yellow', 'M0 0h24v2H0zM0 16h24v2H0zM12 3l9 6-9 6-9-6z'],
    ['green', 'M12 6l4.5 3-4.5 3-4.5-3zM0 5l5 4-5 4zM24 5l-5 4 5 4z'],
  ] as const
  const scale = tibebHeight / 18
  for (let x = 0; x < width; x += 24 * scale) {
    pen.save()
    pen.translate(x, top)
    pen.scale(scale, scale)
    for (const [name, path] of shapes) {
      pen.fillStyle = color(name)
      pen.fill(new Path2D(path))
    }
    pen.restore()
  }
}

/** Torn cardboard, like .cardboard in styles.css. */
function drawCardboard(pen: CanvasRenderingContext2D, box: { x: number; y: number; width: number; height: number }, hole: string) {
  const corners = [[0, 0], [100, 0], [100, 62], [98.5, 66], [100, 71], [99.5, 100], [34, 100], [31, 97], [27, 100], [0, 100], [1, 40]] as const
  pen.beginPath()
  for (const [x, y] of corners) pen.lineTo(box.x + (box.width * x) / 100, box.y + (box.height * y) / 100)
  pen.fillStyle = color('cardboard')
  pen.fill()
  pen.beginPath()
  pen.arc(width / 2, box.y + 30, 12, 0, Math.PI * 2)
  pen.fillStyle = hole
  pen.fill()
}

/** Draws the mother's verdict as a PNG file. Everything happens on the device. */
export async function drawVerdict(picture: VerdictPicture): Promise<File> {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('This browser cannot draw images')

  // A canvas does not wait for fonts, so load every letter it needs first.
  const { shout, title, quote, moneyLabel, tagline, bad, drawings } = picture
  const words = [logo, shout, title, quote, moneyLabel, tagline].join(' ')
  await Promise.all([document.fonts.load(font(500, 40), words), document.fonts.load(font(800, 40), words)])

  const measure = (text: string) => pen.measureText(text).width
  const write = (text: string, x: number, y: number, ink = 'coffee') => {
    pen.fillStyle = color(ink)
    pen.fillText(text, x, y)
  }
  pen.textAlign = 'center'

  // Lay out the text from the bottom up. The mother gets the space that is left.
  pen.font = font(800, 74)
  const titleLines = wrapText(title, 820, measure)
  pen.font = font(500, 46)
  const quoteLines = wrapText(quote, 940, measure)
  const taglineY = height - tibebHeight - 36
  const moneyY = taglineY - 84
  const quoteY = moneyY - 96 - (quoteLines.length - 1) * 64
  const card = { x: 70, width: width - 140, height: 88 + titleLines.length * 92, y: 0 }
  card.y = quoteY - 76 - card.height
  const sceneBottom = card.y + 110

  pen.fillStyle = color('yellow')
  pen.fillRect(0, 0, width, height)
  pen.save()
  pen.beginPath()
  pen.rect(0, 0, width, sceneBottom)
  pen.clip()
  pen.fillStyle = color(bad ? 'red' : 'green')
  pen.fillRect(0, 0, width, sceneBottom)
  if (!bad) {
    pen.fillStyle = color('green-dark')
    for (let x = 36; x < width; x += 72) pen.fillRect(x, 0, 36, sceneBottom)
  }

  const motherHeight = sceneBottom - 190
  const [mother, animal, burst, money] = await Promise.all([
    loadDrawing(drawings.mother, motherHeight, 30),
    loadDrawing(drawings.animal, 400, 12),
    loadDrawing(drawings.burst, 232),
    loadDrawing(drawings.money, 62, 4),
  ])
  pen.drawImage(mother.image, width / 2 - 70 - mother.width / 2, sceneBottom - mother.height, mother.width, mother.height)
  pen.drawImage(animal.image, width - animal.width - 34, sceneBottom - 84 - animal.height, animal.width, animal.height)
  pen.restore()

  pen.font = font(800, 96)
  write(logo, width / 2 + 6, 124, bad ? 'coffee' : 'red')
  write(logo, width / 2, 118, 'yellow')

  pen.save()
  pen.translate(190, 290)
  pen.rotate((-9 * Math.PI) / 180)
  pen.drawImage(burst.image, -burst.width / 2, -burst.height / 2, burst.width, burst.height)
  pen.font = font(800, 54)
  const shoutLines = wrapText(shout, 240, measure)
  shoutLines.forEach((line, index) => write(line, 0, 18 + (index - (shoutLines.length - 1) / 2) * 58, 'red'))
  pen.restore()

  drawCardboard(pen, card, color(bad ? 'red' : 'green-dark'))
  pen.font = font(800, 74)
  titleLines.forEach((line, index) => write(line, width / 2, card.y + 128 + index * 92))
  pen.font = font(500, 46)
  quoteLines.forEach((line, index) => write(line, width / 2, quoteY + index * 64))

  pen.font = font(500, 40)
  const gap = 24
  const left = (width - measure(moneyLabel) - gap - money.width) / 2
  pen.textAlign = 'left'
  write(moneyLabel, left, moneyY)
  pen.drawImage(money.image, left + measure(moneyLabel) + gap, moneyY - 54, money.width, money.height)
  pen.textAlign = 'center'
  pen.font = font(500, 34)
  write(tagline, width / 2, taglineY)
  drawTibeb(pen, height - tibebHeight)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('The image could not be created')
  return new File([blob], 'wagaw-sint-new.png', { type: 'image/png' })
}
