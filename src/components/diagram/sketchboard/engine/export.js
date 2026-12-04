import rough from 'roughjs'
import { getFontCss, getStrokeDash, resolveThemeColor } from './constants.js'
import { estimateLineWidth, getElementBounds, getPolygonVertices, getSelectionBounds, getShapeTextBox, getStickyFoldSize, wrapTextLines } from './elements.js'
import { buildArrowheadLines, buildRoundedRectPath, drawElement, getRoughOptions } from './renderer.js'

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildFreehandSvgD(points, offsetX, offsetY) {
  if (!points || points.length === 0) return ''
  const parts = [`M ${(offsetX + points[0][0]).toFixed(2)} ${(offsetY + points[0][1]).toFixed(2)}`]
  if (points.length === 1) {
    parts.push(`L ${(offsetX + points[0][0] + 0.5).toFixed(2)} ${(offsetY + points[0][1] + 0.5).toFixed(2)}`)
  } else {
    for (let i = 1; i < points.length - 1; i += 1) {
      const midX = (points[i][0] + points[i + 1][0]) / 2
      const midY = (points[i][1] + points[i + 1][1]) / 2
      parts.push(
        `Q ${(offsetX + points[i][0]).toFixed(2)} ${(offsetY + points[i][1]).toFixed(2)} ${(offsetX + midX).toFixed(2)} ${(offsetY + midY).toFixed(2)}`,
      )
    }
    const last = points[points.length - 1]
    parts.push(`L ${(offsetX + last[0]).toFixed(2)} ${(offsetY + last[1]).toFixed(2)}`)
  }
  return parts.join(' ')
}

function drawableToSvgPaths(generator, drawable, dash) {
  const paths = generator.toPaths(drawable)
  return paths.map((pathInfo, index) => {
    const isOutline = drawable.sets[index]?.type === 'path'
    const dashAttr = dash && isOutline ? ` stroke-dasharray="${dash.join(' ')}"` : ''
    return `<path d="${pathInfo.d}" stroke="${escapeXml(pathInfo.stroke)}" stroke-width="${pathInfo.strokeWidth}" fill="${escapeXml(pathInfo.fill)}" stroke-linecap="round" stroke-linejoin="round"${dashAttr} />`
  }).join('')
}

function buildTextSvg(el, dark, inShape) {
  const text = String(el.text || '')
  if (!text) return ''
  const fontSize = el.fontSize || 20
  const lineHeight = Math.round(fontSize * 1.32)
  const color = resolveThemeColor(el.strokeColor, dark)
  const family = escapeXml(getFontCss(el.fontFamily))
  const align = el.textAlign || 'center'
  const vAlign = el.verticalAlign || 'middle'
  const anchor = align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start'
  const { bounds: b, padX, padY, maxWidth } = getShapeTextBox(el)
  const lines = wrapTextLines(text, maxWidth, str => estimateLineWidth(str, fontSize, el.fontFamily))
  const x = align === 'left' ? b.minX + padX : align === 'right' ? b.maxX - padX : b.minX + b.width / 2

  if (vAlign === 'top') {
    const startY = b.minY + padY + fontSize * 0.85
    return lines.map((line, i) => (
      `<text x="${x.toFixed(2)}" y="${(startY + i * lineHeight).toFixed(2)}" fill="${escapeXml(color)}" font-size="${fontSize}" font-family="${family}" text-anchor="${anchor}">${escapeXml(line)}</text>`
    )).join('')
  }
  if (vAlign === 'bottom') {
    const startY = b.maxY - padY - (lines.length - 1) * lineHeight - fontSize * 0.2
    return lines.map((line, i) => (
      `<text x="${x.toFixed(2)}" y="${(startY + i * lineHeight).toFixed(2)}" fill="${escapeXml(color)}" font-size="${fontSize}" font-family="${family}" text-anchor="${anchor}">${escapeXml(line)}</text>`
    )).join('')
  }
  const firstLineY = b.minY + b.height / 2 - ((lines.length - 1) * lineHeight) / 2
  return lines.map((line, i) => (
    `<text x="${x.toFixed(2)}" y="${(firstLineY + i * lineHeight).toFixed(2)}" fill="${escapeXml(color)}" font-size="${fontSize}" font-family="${family}" text-anchor="${anchor}" dominant-baseline="central">${escapeXml(line)}</text>`
  )).join('')
}

export function exportToSvgString(elements, { dark = false, withBackground = true, padding = 32 } = {}) {
  const bounds = getSelectionBounds(elements) ?? { minX: 0, minY: 0, maxX: 400, maxY: 300, width: 400, height: 300 }
  const width = Math.max(1, Math.ceil(bounds.width + padding * 2))
  const height = Math.max(1, Math.ceil(bounds.height + padding * 2))
  const offsetX = padding - bounds.minX
  const offsetY = padding - bounds.minY

  const generator = rough.generator()
  const chunks = []

  if (withBackground) {
    chunks.push(`<rect width="${width}" height="${height}" fill="${dark ? '#121216' : '#ffffff'}" />`)
  }

  chunks.push(`<g transform="translate(${offsetX.toFixed(2)}, ${offsetY.toFixed(2)})">`)

  for (const el of elements) {
    const b = getElementBounds(el)
    const opts = getRoughOptions(el, dark)
    const dash = getStrokeDash(el.strokeStyle, el.strokeWidth)
    const opacity = (el.opacity ?? 100) / 100
    let inner = ''

    switch (el.type) {
      case 'rectangle': {
        const w = Math.max(1, b.width)
        const h = Math.max(1, b.height)
        const drawable = el.roundness === 'round'
          ? generator.path(buildRoundedRectPath(b.minX, b.minY, w, h, Math.min(20, Math.min(w, h) * 0.2)), opts)
          : generator.rectangle(b.minX, b.minY, w, h, opts)
        inner += drawableToSvgPaths(generator, drawable, dash)
        if (el.text) inner += buildTextSvg(el, dark, true)
        break
      }
      case 'pill': {
        const w = Math.max(1, b.width)
        const h = Math.max(1, b.height)
        inner += drawableToSvgPaths(generator, generator.path(buildRoundedRectPath(b.minX, b.minY, w, h, h / 2), opts), dash)
        if (el.text) inner += buildTextSvg(el, dark, true)
        break
      }
      case 'diamond':
      case 'parallelogram':
      case 'trapezoid': {
        inner += drawableToSvgPaths(generator, generator.polygon(getPolygonVertices(el), opts), dash)
        if (el.text) inner += buildTextSvg(el, dark, true)
        break
      }
      case 'sticky': {
        inner += drawableToSvgPaths(generator, generator.polygon(getPolygonVertices(el), opts), dash)
        const fold = getStickyFoldSize(b)
        inner += drawableToSvgPaths(generator, generator.polygon(
          [[b.maxX - fold, b.maxY], [b.maxX - fold, b.maxY - fold], [b.maxX, b.maxY - fold]],
          { ...opts, fill: undefined },
        ))
        if (el.text) inner += buildTextSvg(el, dark, true)
        break
      }
      case 'ellipse': {
        const cx = (b.minX + b.maxX) / 2
        const cy = (b.minY + b.maxY) / 2
        const drawable = generator.ellipse(cx, cy, Math.max(1, b.width), Math.max(1, b.height), opts)
        inner += drawableToSvgPaths(generator, drawable, dash)
        if (el.text) inner += buildTextSvg(el, dark, true)
        break
      }
      case 'line':
      case 'arrow': {
        const p0 = el.points[0] || [0, 0]
        const p1 = el.points[el.points.length - 1] || [0, 0]
        const x1 = el.x + p0[0]
        const y1 = el.y + p0[1]
        const x2 = el.x + p1[0]
        const y2 = el.y + p1[1]
        inner += drawableToSvgPaths(generator, generator.line(x1, y1, x2, y2, opts), dash)
        if (el.type === 'arrow' && Math.hypot(x2 - x1, y2 - y1) > 4) {
          const headOpts = { ...opts, strokeLineDash: undefined }
          for (const [hx1, hy1, hx2, hy2] of buildArrowheadLines(x1, y1, x2, y2, el.strokeWidth)) {
            inner += drawableToSvgPaths(generator, generator.line(hx1, hy1, hx2, hy2, headOpts))
          }
        }
        break
      }
      case 'freedraw': {
        const d = buildFreehandSvgD(el.points, el.x, el.y)
        const stroke = resolveThemeColor(el.strokeColor, dark)
        const dashAttr = dash ? ` stroke-dasharray="${dash.join(' ')}"` : ''
        inner += `<path d="${d}" fill="none" stroke="${escapeXml(stroke)}" stroke-width="${el.strokeWidth || 2}" stroke-linecap="round" stroke-linejoin="round"${dashAttr} />`
        break
      }
      case 'text': {
        inner += buildTextSvg(el, dark, false)
        break
      }
      default:
        break
    }

    chunks.push(`<g opacity="${opacity}">${inner}</g>`)
  }

  chunks.push('</g>')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${chunks.join('')}</svg>`
}

export async function exportToPngBlob(elements, { dark = false, withBackground = true, padding = 32, scale = 2 } = {}) {
  const bounds = getSelectionBounds(elements) ?? { minX: 0, minY: 0, maxX: 400, maxY: 300, width: 400, height: 300 }
  const width = Math.max(1, Math.ceil(bounds.width + padding * 2))
  const height = Math.max(1, Math.ceil(bounds.height + padding * 2))

  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)

  if (withBackground) {
    ctx.fillStyle = dark ? '#121216' : '#ffffff'
    ctx.fillRect(0, 0, width, height)
  }

  ctx.translate(padding - bounds.minX, padding - bounds.minY)
  const rc = rough.canvas(canvas)
  for (const el of elements) {
    drawElement(ctx, rc, el, { dark })
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob)
      else reject(new Error('Failed to generate PNG'))
    }, 'image/png')
  })
}

export function triggerDownload(filename, blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function safeFilename(name, ext = '') {
  const base = String(name || 'sketch')
    .replace(/[<>:"/\\|?*\r\n]+/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 64) || 'sketch'
  return `${base}${ext}`
}

export function buildSelectionFilename(designName, selectedElements) {
  if (selectedElements?.length === 1) {
    const firstLine = String(selectedElements[0]?.text || '')
      .split('\n')
      .map(line => line.trim())
      .find(Boolean)
    if (firstLine) {
      return safeFilename(firstLine.slice(0, 40), '.png')
    }
    return safeFilename(`${designName || 'sketch'}-${selectedElements[0]?.type || 'object'}`, '.png')
  }
  const suffix = selectedElements?.length > 1 ? 'group' : 'selection'
  return safeFilename(`${designName || 'sketch'}-${suffix}`, '.png')
}

export async function copyElementsAsPng(elements, { dark = false, withBackground = true, padding = 32, scale = 2 } = {}) {
  if (!elements || elements.length === 0) {
    throw new Error('No elements selected to copy.')
  }
  if (typeof navigator === 'undefined' || !navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
    throw new Error('Clipboard image copy is not supported in this browser context (requires HTTPS or localhost).')
  }

  // Pass the PNG blob promise directly so Safari preserves user activation,
  // with a resolved-Blob fallback for browsers that reject Promise values in ClipboardItem.
  const blobPromise = exportToPngBlob(elements, { dark, withBackground, padding, scale })
  try {
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blobPromise }),
    ])
  } catch (promiseErr) {
    const blob = await blobPromise
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ])
    } catch {
      throw promiseErr
    }
  }
}

export async function downloadElementsAsPng(
  elements,
  filename,
  { dark = false, withBackground = true, padding = 32, scale = 2 } = {},
) {
  if (!elements || elements.length === 0) {
    throw new Error('No elements selected to save.')
  }
  const blob = await exportToPngBlob(elements, { dark, withBackground, padding, scale })
  triggerDownload(filename, blob)
}
