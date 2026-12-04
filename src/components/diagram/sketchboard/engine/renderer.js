import rough from 'roughjs'
import { getFontCss, getStrokeDash, resolveThemeColor } from './constants.js'
import {
  getElementBounds,
  getPolygonVertices,
  getSelectionBounds,
  getSelectionHandles,
  getShapeAnchors,
  getShapeTextBox,
  getStickyFoldSize,
  isShapeWithLabel,
  wrapTextLines,
} from './elements.js'

export function buildRoundedRectPath(x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  return [
    `M ${x + r} ${y}`,
    `L ${x + width - r} ${y}`,
    `Q ${x + width} ${y} ${x + width} ${y + r}`,
    `L ${x + width} ${y + height - r}`,
    `Q ${x + width} ${y + height} ${x + width - r} ${y + height}`,
    `L ${x + r} ${y + height}`,
    `Q ${x} ${y + height} ${x} ${y + height - r}`,
    `L ${x} ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    'Z',
  ].join(' ')
}

export function buildArrowheadLines(x1, y1, x2, y2, strokeWidth = 2) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const headLength = Math.max(14, strokeWidth * 5.5)
  const spread = Math.PI / 6.5
  return [
    [x2, y2, x2 - headLength * Math.cos(angle - spread), y2 - headLength * Math.sin(angle - spread)],
    [x2, y2, x2 - headLength * Math.cos(angle + spread), y2 - headLength * Math.sin(angle + spread)],
  ]
}

export function getRoughOptions(el, dark) {
  const stroke = resolveThemeColor(el.strokeColor, dark)
  const hasFill = el.backgroundColor && el.backgroundColor !== 'transparent'
  const dash = getStrokeDash(el.strokeStyle, el.strokeWidth)
  return {
    seed: el.seed || 1,
    stroke,
    strokeWidth: el.strokeWidth || 2,
    roughness: el.roughness ?? 1,
    bowing: el.roughness === 0 ? 0 : 1,
    fill: hasFill ? el.backgroundColor : undefined,
    fillStyle: el.fillStyle || 'hachure',
    fillWeight: Math.max(1, (el.strokeWidth || 2) * 0.65),
    hachureGap: Math.max(5, (el.strokeWidth || 2) * 3.2),
    strokeLineDash: dash,
  }
}

export function drawFreehandPath(ctx, points, offsetX, offsetY) {
  if (!points || points.length === 0) return
  ctx.beginPath()
  ctx.moveTo(offsetX + points[0][0], offsetY + points[0][1])
  if (points.length === 1) {
    ctx.lineTo(offsetX + points[0][0] + 0.5, offsetY + points[0][1] + 0.5)
  } else {
    for (let i = 1; i < points.length - 1; i += 1) {
      const midX = (points[i][0] + points[i + 1][0]) / 2
      const midY = (points[i][1] + points[i + 1][1]) / 2
      ctx.quadraticCurveTo(
        offsetX + points[i][0],
        offsetY + points[i][1],
        offsetX + midX,
        offsetY + midY,
      )
    }
    const last = points[points.length - 1]
    ctx.lineTo(offsetX + last[0], offsetY + last[1])
  }
  ctx.stroke()
}

const textLinesCache = new WeakMap()
const roughCanvasCache = new WeakMap()

function getCachedWrappedLines(ctx, el, text, maxWidth) {
  const fontsLoaded = typeof document === 'undefined' || !document.fonts || document.fonts.status === 'loaded'
  if (fontsLoaded) {
    const cached = textLinesCache.get(el)
    if (cached && cached.maxWidth === maxWidth) return cached.lines
  }
  const lines = wrapTextLines(text, maxWidth, str => ctx.measureText(str).width)
  if (fontsLoaded) {
    textLinesCache.set(el, { maxWidth, lines })
  }
  return lines
}

export function drawTextLines(ctx, el, dark, inShape = false) {
  const text = String(el.text || '')
  if (!text) return
  const fontSize = el.fontSize || 20
  const lineHeight = Math.round(fontSize * 1.32)
  const align = el.textAlign || 'center'
  const vAlign = el.verticalAlign || 'middle'
  const { bounds: b, padX, padY, maxWidth } = getShapeTextBox(el)
  const x = align === 'left' ? b.minX + padX : align === 'right' ? b.maxX - padX : b.minX + b.width / 2

  ctx.save()
  ctx.font = `${fontSize}px ${getFontCss(el.fontFamily)}`
  ctx.fillStyle = resolveThemeColor(el.strokeColor, dark)
  ctx.textAlign = align

  const lines = getCachedWrappedLines(ctx, el, text, maxWidth)

  let firstLineY
  if (vAlign === 'top') {
    ctx.textBaseline = 'top'
    firstLineY = b.minY + padY
  } else if (vAlign === 'bottom') {
    ctx.textBaseline = 'bottom'
    firstLineY = b.maxY - padY - (lines.length - 1) * lineHeight
  } else {
    ctx.textBaseline = 'middle'
    firstLineY = b.minY + b.height / 2 - ((lines.length - 1) * lineHeight) / 2
  }
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], x, firstLineY + i * lineHeight)
  }
  ctx.restore()
}

const roughGen = rough.generator()
const drawableCacheLight = new WeakMap()
const drawableCacheDark = new WeakMap()

function getElementDrawables(el, dark) {
  const cache = dark ? drawableCacheDark : drawableCacheLight
  const cached = cache.get(el)
  if (cached) return cached

  const b = getElementBounds(el)
  const opts = getRoughOptions(el, dark)
  let drawables = []

  switch (el.type) {
    case 'rectangle': {
      const w = Math.max(1, b.width)
      const h = Math.max(1, b.height)
      if (el.roundness === 'round') {
        const radius = Math.min(20, Math.min(w, h) * 0.2)
        drawables = [roughGen.path(buildRoundedRectPath(b.minX, b.minY, w, h, radius), opts)]
      } else {
        drawables = [roughGen.rectangle(b.minX, b.minY, w, h, opts)]
      }
      break
    }

    case 'pill': {
      const w = Math.max(1, b.width)
      const h = Math.max(1, b.height)
      drawables = [roughGen.path(buildRoundedRectPath(b.minX, b.minY, w, h, h / 2), opts)]
      break
    }

    case 'diamond':
    case 'parallelogram':
    case 'trapezoid': {
      drawables = [roughGen.polygon(getPolygonVertices(el), opts)]
      break
    }

    case 'sticky': {
      const fold = getStickyFoldSize(b)
      drawables = [
        roughGen.polygon(getPolygonVertices(el), opts),
        roughGen.polygon(
          [
            [b.maxX - fold, b.maxY],
            [b.maxX - fold, b.maxY - fold],
            [b.maxX, b.maxY - fold],
          ],
          { ...opts, fill: undefined },
        ),
      ]
      break
    }

    case 'ellipse': {
      const cx = (b.minX + b.maxX) / 2
      const cy = (b.minY + b.maxY) / 2
      drawables = [roughGen.ellipse(cx, cy, Math.max(1, b.width), Math.max(1, b.height), opts)]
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
      drawables = [roughGen.line(x1, y1, x2, y2, opts)]
      if (el.type === 'arrow' && Math.hypot(x2 - x1, y2 - y1) > 4) {
        const headOpts = { ...opts, strokeLineDash: undefined }
        for (const [hx1, hy1, hx2, hy2] of buildArrowheadLines(x1, y1, x2, y2, el.strokeWidth)) {
          drawables.push(roughGen.line(hx1, hy1, hx2, hy2, headOpts))
        }
      }
      break
    }

    default:
      break
  }

  cache.set(el, drawables)
  return drawables
}

export function drawElement(ctx, rc, el, { dark = false, dimmed = false, hideText = false } = {}) {
  ctx.save()
  ctx.globalAlpha = ((el.opacity ?? 100) / 100) * (dimmed ? 0.3 : 1)

  if (el.type === 'freedraw') {
    ctx.strokeStyle = resolveThemeColor(el.strokeColor, dark)
    ctx.lineWidth = el.strokeWidth || 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const dash = getStrokeDash(el.strokeStyle, el.strokeWidth)
    if (dash) ctx.setLineDash(dash)
    drawFreehandPath(ctx, el.points, el.x, el.y)
  } else if (el.type === 'text') {
    if (!hideText) drawTextLines(ctx, el, dark, false)
  } else {
    for (const drawable of getElementDrawables(el, dark)) {
      rc.draw(drawable)
    }
    if (!hideText && el.text && isShapeWithLabel(el.type)) {
      drawTextLines(ctx, el, dark, true)
    }
  }

  ctx.restore()
}

function drawGrid(ctx, width, height, viewport, dark) {
  const baseStep = 24
  let step = baseStep * viewport.zoom
  while (step < 18) step *= 2
  while (step > 80) step /= 2

  const offsetX = ((viewport.x % step) + step) % step
  const offsetY = ((viewport.y % step) + step) % step

  ctx.save()
  ctx.fillStyle = dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'
  ctx.beginPath()
  for (let x = offsetX; x < width; x += step) {
    for (let y = offsetY; y < height; y += step) {
      ctx.rect(x - 0.75, y - 0.75, 1.5, 1.5)
    }
  }
  ctx.fill()
  ctx.restore()
}

function colorWithAlpha(hex, alpha) {
  if (typeof hex === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex.trim())) {
    const clean = hex.trim().slice(1)
    const full = clean.length === 3
      ? clean.split('').map(c => c + c).join('')
      : clean
    const r = parseInt(full.slice(0, 2), 16)
    const g = parseInt(full.slice(2, 4), 16)
    const b = parseInt(full.slice(4, 6), 16)
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }
  return hex
}

export function renderCanvas(canvas, {
  elements,
  viewport,
  selectedIds,
  marquee,
  eraseIds,
  editingId,
  snapPreview,
  dark,
  showGrid,
  accentColor = '#18181b',
}) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const dpr = window.devicePixelRatio || 1
  const rect = canvas.getBoundingClientRect()
  const targetWidth = Math.max(1, Math.floor(rect.width * dpr))
  const targetHeight = Math.max(1, Math.floor(rect.height * dpr))
  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth
    canvas.height = targetHeight
  }

  ctx.save()
  ctx.scale(dpr, dpr)

  // Background
  ctx.fillStyle = dark ? '#121216' : '#ffffff'
  ctx.fillRect(0, 0, rect.width, rect.height)

  if (showGrid) {
    drawGrid(ctx, rect.width, rect.height, viewport, dark)
  }

  // World space
  ctx.translate(viewport.x, viewport.y)
  ctx.scale(viewport.zoom, viewport.zoom)

  let rc = roughCanvasCache.get(canvas)
  if (!rc) {
    rc = rough.canvas(canvas)
    roughCanvasCache.set(canvas, rc)
  }
  const cullMargin = 40 / viewport.zoom
  const viewMinX = -viewport.x / viewport.zoom - cullMargin
  const viewMinY = -viewport.y / viewport.zoom - cullMargin
  const viewMaxX = (rect.width - viewport.x) / viewport.zoom + cullMargin
  const viewMaxY = (rect.height - viewport.y) / viewport.zoom + cullMargin

  for (const el of elements) {
    const b = getElementBounds(el)
    if (b.maxX < viewMinX || b.minX > viewMaxX || b.maxY < viewMinY || b.minY > viewMaxY) {
      continue
    }
    const hideText = editingId === el.id && (el.type === 'text' || isShapeWithLabel(el.type))
    drawElement(ctx, rc, el, {
      dark,
      dimmed: eraseIds?.has(el.id),
      hideText,
    })
  }

  // Selection overlay
  const selectedElements = elements.filter(el => selectedIds.has(el.id))
  if (selectedElements.length > 0 && !editingId) {
    const isSingleLinear = selectedElements.length === 1 && (selectedElements[0].type === 'line' || selectedElements[0].type === 'arrow')
    const bounds = getSelectionBounds(selectedElements)

    if (bounds && !isSingleLinear) {
      const pad = 6 / viewport.zoom
      ctx.save()
      ctx.strokeStyle = accentColor
      ctx.lineWidth = 1.5 / viewport.zoom
      ctx.strokeRect(
        bounds.minX - pad,
        bounds.minY - pad,
        bounds.width + pad * 2,
        bounds.height + pad * 2,
      )
      ctx.restore()
    }

    // Subtle dashed outlines for grouped elements within the active selection
    const groupedBuckets = new Map()
    for (const el of selectedElements) {
      if (!el.groupId) continue
      const bucket = groupedBuckets.get(el.groupId)
      if (bucket) bucket.push(el)
      else groupedBuckets.set(el.groupId, [el])
    }
    if (groupedBuckets.size > 0) {
      ctx.save()
      ctx.strokeStyle = accentColor
      ctx.globalAlpha = 0.6
      ctx.lineWidth = 1.25 / viewport.zoom
      ctx.setLineDash([5 / viewport.zoom, 4 / viewport.zoom])
      for (const members of groupedBuckets.values()) {
        if (members.length < 2) continue
        const gb = getSelectionBounds(members)
        if (!gb) continue
        const isWholeSelection = members.length === selectedElements.length
        const gPad = (isWholeSelection ? 10 : 4) / viewport.zoom
        ctx.strokeRect(
          gb.minX - gPad,
          gb.minY - gPad,
          gb.width + gPad * 2,
          gb.height + gPad * 2,
        )
      }
      ctx.restore()
    }

    const handles = getSelectionHandles(selectedElements, viewport.zoom)
    const size = 8 / viewport.zoom
    ctx.save()
    ctx.strokeStyle = accentColor
    ctx.lineWidth = 1.5 / viewport.zoom
    for (const handle of handles) {
      if (isSingleLinear) {
        const el = selectedElements[0]
        const pinned = (handle.id === 'start' && Boolean(el.startBinding)) || (handle.id === 'end' && Boolean(el.endBinding))
        ctx.fillStyle = pinned ? accentColor : (dark ? '#1e1e24' : '#ffffff')
        ctx.beginPath()
        ctx.arc(handle.x, handle.y, size * 0.6, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      } else {
        ctx.fillStyle = dark ? '#1e1e24' : '#ffffff'
        ctx.fillRect(handle.x - size / 2, handle.y - size / 2, size, size)
        ctx.strokeRect(handle.x - size / 2, handle.y - size / 2, size, size)
      }
    }
    ctx.restore()
  }

  // Magnetic snap anchor dots while drawing/connecting an arrow or line
  if (snapPreview?.hoveredShapeId) {
    const hoveredShape = elements.find(el => el.id === snapPreview.hoveredShapeId)
    if (hoveredShape) {
      const anchors = getShapeAnchors(hoveredShape)
      const dotR = 4.5 / viewport.zoom
      const activeR = 7 / viewport.zoom
      ctx.save()
      for (const anchor of anchors) {
        const isActive = snapPreview.anchor &&
          snapPreview.anchor.elementId === hoveredShape.id &&
          snapPreview.anchor.anchorId === anchor.id
        if (isActive) {
          ctx.fillStyle = colorWithAlpha(accentColor, 0.28)
          ctx.beginPath()
          ctx.arc(anchor.x, anchor.y, activeR * 1.6, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = isActive ? accentColor : (dark ? '#1e1e24' : '#ffffff')
        ctx.strokeStyle = accentColor
        ctx.lineWidth = 1.5 / viewport.zoom
        ctx.beginPath()
        ctx.arc(anchor.x, anchor.y, isActive ? activeR * 0.75 : dotR, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
      ctx.restore()
    }
  }

  // Marquee selection box
  if (marquee) {
    const x = Math.min(marquee.x1, marquee.x2)
    const y = Math.min(marquee.y1, marquee.y2)
    const w = Math.abs(marquee.x2 - marquee.x1)
    const h = Math.abs(marquee.y2 - marquee.y1)
    ctx.save()
    ctx.fillStyle = colorWithAlpha(accentColor, 0.12)
    ctx.strokeStyle = accentColor
    ctx.lineWidth = 1.25 / viewport.zoom
    ctx.fillRect(x, y, w, h)
    ctx.strokeRect(x, y, w, h)
    ctx.restore()
  }

  ctx.restore()
}
