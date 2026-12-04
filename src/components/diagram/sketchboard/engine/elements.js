import { DEFAULT_STYLE, MAX_ZOOM, MIN_ZOOM } from './constants.js'

function randomId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `el-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function randomSeed() {
  return Math.floor(Math.random() * 2147483646) + 1
}

export function clampZoom(zoom) {
  if (!Number.isFinite(zoom)) return 1
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
}

export const WHEEL_PAN_SPEED = 2.2

export function computeWheelPanDelta(deltaX, deltaY, deltaMode = 0) {
  const scale = deltaMode === 1 ? 16 : deltaMode === 2 ? 100 : 1
  return {
    dx: -deltaX * scale * WHEEL_PAN_SPEED,
    dy: -deltaY * scale * WHEEL_PAN_SPEED,
  }
}

export function computeWheelZoomFactor(deltaY, deltaMode = 0) {
  const normalized = deltaMode === 1 ? deltaY * 16 : deltaMode === 2 ? deltaY * 100 : deltaY
  const abs = Math.abs(normalized)
  if (abs === 0) return 1
  // Snappy exponential response for fine trackpad pinch deltas while keeping coarse mouse-wheel notches controlled
  const magnitude = abs <= 18
    ? abs * 0.015
    : Math.min(0.4, 18 * 0.015 + (abs - 18) * 0.0015)
  return Math.exp(-Math.sign(normalized) * magnitude)
}

export function screenToScene(clientX, clientY, rect, viewport) {
  return {
    x: (clientX - rect.left - viewport.x) / viewport.zoom,
    y: (clientY - rect.top - viewport.y) / viewport.zoom,
  }
}

export function sceneToScreen(sceneX, sceneY, viewport) {
  return {
    x: sceneX * viewport.zoom + viewport.x,
    y: sceneY * viewport.zoom + viewport.y,
  }
}

export function zoomAroundPoint(viewport, nextZoomRaw, screenPoint) {
  const nextZoom = clampZoom(nextZoomRaw)
  if (nextZoom === viewport.zoom) return viewport
  const sceneX = (screenPoint.x - viewport.x) / viewport.zoom
  const sceneY = (screenPoint.y - viewport.y) / viewport.zoom
  return {
    zoom: nextZoom,
    x: screenPoint.x - sceneX * nextZoom,
    y: screenPoint.y - sceneY * nextZoom,
  }
}

export const DEFAULT_TEXT_MIN_WIDTH = 200
export const DEFAULT_TEXT_MIN_HEIGHT = 60

export function estimateLineWidth(line, fontSize = 20, fontFamily = 'hand') {
  const charRatio = fontFamily === 'mono' ? 0.62 : fontFamily === 'sans' ? 0.56 : 0.52
  return String(line || '').length * fontSize * charRatio
}

export function estimateTextBounds(text, fontSize = 20, fontFamily = 'hand') {
  const lines = String(text || '').split('\n')
  const maxWidth = Math.max(fontSize * 0.6, ...lines.map(line => estimateLineWidth(line, fontSize, fontFamily)))
  const lineHeight = Math.round(fontSize * 1.32)
  return {
    width: Math.max(24, Math.ceil(maxWidth) + 8),
    height: Math.max(lineHeight, lines.length * lineHeight),
  }
}

export function getShapeTextBox(el) {
  const b = getElementBounds(el)
  if (!isShapeWithLabel(el.type)) {
    return { bounds: b, padX: 4, padY: 4, maxWidth: Math.max(20, b.width - 8) }
  }
  let padX
  if (el.type === 'diamond') padX = Math.min(b.width * 0.22, Math.max(12, b.width * 0.2))
  else if (el.type === 'parallelogram') padX = Math.min(32, Math.max(12, b.width * 0.22))
  else if (el.type === 'trapezoid') padX = Math.min(36, Math.max(12, b.width * 0.18))
  else if (el.type === 'pill') padX = Math.min(b.width * 0.22, Math.max(14, b.height * 0.32))
  else if (el.type === 'ellipse') padX = Math.min(b.width * 0.16, Math.max(10, b.width * 0.14))
  else padX = Math.min(14, b.width * 0.12)

  const padY = el.type === 'diamond'
    ? Math.min(b.height * 0.2, Math.max(10, b.height * 0.16))
    : Math.min(14, b.height * 0.12)
  return {
    bounds: b,
    padX,
    padY,
    maxWidth: Math.max(20, b.width - padX * 2),
  }
}

export function wrapTextLines(text, maxWidth, measureWidth) {
  const limit = Math.max(20, maxWidth)
  const paragraphs = String(text || '').split('\n')
  const result = []

  for (const paragraph of paragraphs) {
    if (!paragraph) {
      result.push('')
      continue
    }
    const words = paragraph.split(/(\s+)/).filter(Boolean)
    let current = ''

    for (const token of words) {
      const candidate = current ? current + token : token.trimStart()
      if (!candidate) continue
      if (measureWidth(candidate) <= limit) {
        current = candidate
        continue
      }
      if (current.trimEnd()) {
        result.push(current.trimEnd())
        current = ''
      }
      const trimmedToken = token.trimStart()
      if (!trimmedToken) continue
      if (measureWidth(trimmedToken) <= limit) {
        current = trimmedToken
        continue
      }
      // Break an overly long unbroken word character-by-character so it never overflows shape width
      let chunk = ''
      for (const ch of trimmedToken) {
        if (chunk && measureWidth(chunk + ch) > limit) {
          result.push(chunk)
          chunk = ch
        } else {
          chunk += ch
        }
      }
      current = chunk
    }
    if (current) result.push(current.trimEnd())
  }

  return result.length > 0 ? result : ['']
}

export function getRequiredTextBoxHeight(el, text = el.text, widthOverride) {
  const target = widthOverride !== undefined ? { ...el, width: widthOverride } : el
  const { padY, maxWidth } = getShapeTextBox(target)
  const fontSize = target.fontSize || 20
  const lineHeight = Math.round(fontSize * 1.32)
  const lines = wrapTextLines(text, maxWidth, s => estimateLineWidth(s, fontSize, target.fontFamily))
  return Math.ceil(lines.length * lineHeight + padY * 2 + 8)
}

export function createElement(type, x, y, style = DEFAULT_STYLE, overrides = {}) {
  const isShape = isShapeWithLabel(type)
  const base = {
    id: overrides.id ?? randomId(),
    type,
    x,
    y,
    width: 0,
    height: 0,
    strokeColor: style.strokeColor ?? DEFAULT_STYLE.strokeColor,
    backgroundColor: style.backgroundColor ?? DEFAULT_STYLE.backgroundColor,
    fillStyle: style.fillStyle ?? DEFAULT_STYLE.fillStyle,
    strokeWidth: style.strokeWidth ?? DEFAULT_STYLE.strokeWidth,
    strokeStyle: style.strokeStyle ?? DEFAULT_STYLE.strokeStyle,
    roughness: style.roughness ?? DEFAULT_STYLE.roughness,
    roundness: style.roundness ?? DEFAULT_STYLE.roundness,
    opacity: style.opacity ?? DEFAULT_STYLE.opacity,
    fontSize: style.fontSize ?? DEFAULT_STYLE.fontSize,
    fontFamily: style.fontFamily ?? DEFAULT_STYLE.fontFamily,
    // Shapes always default to horizontal & vertical center unless explicitly overridden
    textAlign: overrides.textAlign ?? (isShape ? 'center' : (style.textAlign ?? DEFAULT_STYLE.textAlign)),
    verticalAlign: overrides.verticalAlign ?? (isShape ? 'middle' : (style.verticalAlign ?? DEFAULT_STYLE.verticalAlign)),
    seed: overrides.seed ?? randomSeed(),
    text: '',
  }

  if (type === 'line' || type === 'arrow') {
    return {
      ...base,
      points: [[0, 0], [0, 0]],
      startBinding: null,
      endBinding: null,
      ...overrides,
    }
  }
  if (type === 'freedraw') {
    return { ...base, points: [[0, 0]], ...overrides }
  }
  if (type === 'text') {
    const initialText = overrides.text ?? ''
    const bounds = estimateTextBounds(initialText || 'A', base.fontSize, base.fontFamily)
    return {
      ...base,
      width: Math.max(DEFAULT_TEXT_MIN_WIDTH, bounds.width),
      height: Math.max(DEFAULT_TEXT_MIN_HEIGHT, bounds.height),
      text: initialText,
      ...overrides,
    }
  }
  return { ...base, ...overrides }
}

export function getElementBounds(el) {
  if (el.type === 'line' || el.type === 'arrow' || el.type === 'freedraw') {
    const points = el.points && el.points.length > 0 ? el.points : [[0, 0]]
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity
    for (const [px, py] of points) {
      const wx = el.x + px
      const wy = el.y + py
      if (wx < minX) minX = wx
      if (wy < minY) minY = wy
      if (wx > maxX) maxX = wx
      if (wy > maxY) maxY = wy
    }
    return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY }
  }

  const minX = Math.min(el.x, el.x + el.width)
  const minY = Math.min(el.y, el.y + el.height)
  const maxX = Math.max(el.x, el.x + el.width)
  const maxY = Math.max(el.y, el.y + el.height)
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY }
}

export function getSelectionBounds(elements) {
  if (!elements || elements.length === 0) return null
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const el of elements) {
    const b = getElementBounds(el)
    if (b.minX < minX) minX = b.minX
    if (b.minY < minY) minY = b.minY
    if (b.maxX > maxX) maxX = b.maxX
    if (b.maxY > maxY) maxY = b.maxY
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY }
}

export function normalizeElement(el) {
  if (el.type === 'freedraw') {
    const bounds = getElementBounds(el)
    const offsetX = bounds.minX - el.x
    const offsetY = bounds.minY - el.y
    return {
      ...el,
      x: bounds.minX,
      y: bounds.minY,
      width: Math.max(1, bounds.width),
      height: Math.max(1, bounds.height),
      points: el.points.map(([px, py]) => [px - offsetX, py - offsetY]),
    }
  }
  if (el.type === 'line' || el.type === 'arrow') {
    const bounds = getElementBounds(el)
    return { ...el, width: bounds.width, height: bounds.height }
  }
  if (el.width < 0 || el.height < 0) {
    return {
      ...el,
      x: el.width < 0 ? el.x + el.width : el.x,
      y: el.height < 0 ? el.y + el.height : el.y,
      width: Math.abs(el.width),
      height: Math.abs(el.height),
    }
  }
  return el
}

export function isElementTooSmall(el) {
  if (el.type === 'text') return !String(el.text || '').trim()
  if (el.type === 'freedraw') return !el.points || el.points.length < 2
  const b = getElementBounds(el)
  if (el.type === 'line' || el.type === 'arrow') {
    const p0 = el.points[0] || [0, 0]
    const p1 = el.points[el.points.length - 1] || [0, 0]
    return Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 4
  }
  return b.width < 4 && b.height < 4
}

export function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1
  const dy = y2 - y1
  const lengthSq = dx * dx + dy * dy
  if (lengthSq === 0) return Math.hypot(px - x1, py - y1)
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSq))
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))
}

export function hitTestElement(el, px, py, zoom = 1, { includeInterior = false } = {}) {
  const tol = Math.max(6, 8 / zoom) + (el.strokeWidth || 2) / 2
  const b = getElementBounds(el)

  // Quick bounding box reject
  if (px < b.minX - tol || px > b.maxX + tol || py < b.minY - tol || py > b.maxY + tol) {
    return false
  }

  if (el.type === 'line' || el.type === 'arrow') {
    const [x1, y1] = [el.x + el.points[0][0], el.y + el.points[0][1]]
    const [x2, y2] = [el.x + el.points[el.points.length - 1][0], el.y + el.points[el.points.length - 1][1]]
    return pointToSegmentDistance(px, py, x1, y1, x2, y2) <= tol
  }

  if (el.type === 'freedraw') {
    for (let i = 1; i < el.points.length; i += 1) {
      const [x1, y1] = [el.x + el.points[i - 1][0], el.y + el.points[i - 1][1]]
      const [x2, y2] = [el.x + el.points[i][0], el.y + el.points[i][1]]
      if (pointToSegmentDistance(px, py, x1, y1, x2, y2) <= tol) return true
    }
    return false
  }

  if (el.type === 'text') {
    return px >= b.minX - 4 && px <= b.maxX + 4 && py >= b.minY - 4 && py <= b.maxY + 4
  }

  const filled = includeInterior || (el.backgroundColor && el.backgroundColor !== 'transparent') || Boolean(el.text?.trim())

  if (el.type === 'rectangle' || el.type === 'pill') {
    const inside = px >= b.minX && px <= b.maxX && py >= b.minY && py <= b.maxY
    if (filled) return inside
    const onEdge =
      pointToSegmentDistance(px, py, b.minX, b.minY, b.maxX, b.minY) <= tol ||
      pointToSegmentDistance(px, py, b.maxX, b.minY, b.maxX, b.maxY) <= tol ||
      pointToSegmentDistance(px, py, b.maxX, b.maxY, b.minX, b.maxY) <= tol ||
      pointToSegmentDistance(px, py, b.minX, b.maxY, b.minX, b.minY) <= tol
    return onEdge
  }

  const poly = getPolygonVertices(el)
  if (poly) {
    if (filled && pointInPolygon(px, py, poly)) return true
    for (let i = 0; i < poly.length; i += 1) {
      const [x1, y1] = poly[i]
      const [x2, y2] = poly[(i + 1) % poly.length]
      if (pointToSegmentDistance(px, py, x1, y1, x2, y2) <= tol) return true
    }
    return false
  }

  if (el.type === 'ellipse') {
    const cx = (b.minX + b.maxX) / 2
    const cy = (b.minY + b.maxY) / 2
    const rx = Math.max(1, b.width / 2)
    const ry = Math.max(1, b.height / 2)
    const val = ((px - cx) ** 2) / (rx ** 2) + ((py - cy) ** 2) / (ry ** 2)
    if (filled) return val <= 1.08
    const outerRx = rx + tol
    const outerRy = ry + tol
    const innerRx = Math.max(0.5, rx - tol)
    const innerRy = Math.max(0.5, ry - tol)
    const outerVal = ((px - cx) ** 2) / (outerRx ** 2) + ((py - cy) ** 2) / (outerRy ** 2)
    const innerVal = ((px - cx) ** 2) / (innerRx ** 2) + ((py - cy) ** 2) / (innerRy ** 2)
    return outerVal <= 1 && innerVal >= 1
  }

  return false
}

export function findHitElement(elements, px, py, zoom = 1, opts) {
  for (let i = elements.length - 1; i >= 0; i -= 1) {
    if (hitTestElement(elements[i], px, py, zoom, opts)) return elements[i]
  }
  return null
}

export function findElementsInBox(elements, box) {
  const minX = Math.min(box.x1, box.x2)
  const maxX = Math.max(box.x1, box.x2)
  const minY = Math.min(box.y1, box.y2)
  const maxY = Math.max(box.y1, box.y2)
  return elements.filter(el => {
    const b = getElementBounds(el)
    return b.maxX >= minX && b.minX <= maxX && b.maxY >= minY && b.minY <= maxY
  })
}

export function getSelectionHandles(selectedElements, zoom = 1) {
  if (!selectedElements || selectedElements.length !== 1) return []
  const el = selectedElements[0]
  if (el.type === 'line' || el.type === 'arrow') {
    const p0 = el.points[0]
    const p1 = el.points[el.points.length - 1]
    return [
      { id: 'start', x: el.x + p0[0], y: el.y + p0[1], cursor: 'move' },
      { id: 'end', x: el.x + p1[0], y: el.y + p1[1], cursor: 'move' },
    ]
  }
  const bounds = getElementBounds(el)
  if (!bounds) return []
  const pad = 6 / zoom
  const x1 = bounds.minX - pad
  const y1 = bounds.minY - pad
  const x2 = bounds.maxX + pad
  const y2 = bounds.maxY + pad
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  return [
    { id: 'nw', x: x1, y: y1, cursor: 'nwse-resize' },
    { id: 'n', x: mx, y: y1, cursor: 'ns-resize' },
    { id: 'ne', x: x2, y: y1, cursor: 'nesw-resize' },
    { id: 'e', x: x2, y: my, cursor: 'ew-resize' },
    { id: 'se', x: x2, y: y2, cursor: 'nwse-resize' },
    { id: 's', x: mx, y: y2, cursor: 'ns-resize' },
    { id: 'sw', x: x1, y: y2, cursor: 'nesw-resize' },
    { id: 'w', x: x1, y: my, cursor: 'ew-resize' },
  ]
}

export function hitTestHandle(handles, px, py, zoom = 1) {
  const radius = 8 / zoom
  for (const handle of handles) {
    if (Math.hypot(px - handle.x, py - handle.y) <= radius) {
      return handle
    }
  }
  return null
}

export function moveElements(elements, selectedIdSet, dx, dy) {
  const moved = elements.map(el => {
    if (!selectedIdSet.has(el.id)) return el
    if (isLinearElement(el.type)) {
      // Detach bindings whose target shape isn't moving alongside this arrow/line
      const startBinding = el.startBinding && selectedIdSet.has(el.startBinding.elementId) ? el.startBinding : null
      const endBinding = el.endBinding && selectedIdSet.has(el.endBinding.elementId) ? el.endBinding : null
      return { ...el, x: el.x + dx, y: el.y + dy, startBinding, endBinding }
    }
    return { ...el, x: el.x + dx, y: el.y + dy }
  })
  return syncBoundArrows(moved)
}

export function resizeElement(originalEl, handleId, dx, dy) {
  if (originalEl.type === 'line' || originalEl.type === 'arrow') {
    const p0 = originalEl.points[0]
    const p1 = originalEl.points[originalEl.points.length - 1]
    if (handleId === 'start') {
      const nextX = originalEl.x + p0[0] + dx
      const nextY = originalEl.y + p0[1] + dy
      const endWorldX = originalEl.x + p1[0]
      const endWorldY = originalEl.y + p1[1]
      const nextPoints = [[0, 0], [endWorldX - nextX, endWorldY - nextY]]
      return normalizeElement({ ...originalEl, x: nextX, y: nextY, points: nextPoints })
    }
    if (handleId === 'end') {
      const nextPoints = [[p0[0], p0[1]], [p1[0] + dx, p1[1] + dy]]
      return normalizeElement({ ...originalEl, points: nextPoints })
    }
  }

  const orig = getElementBounds(originalEl)
  let minX = orig.minX
  let minY = orig.minY
  let maxX = orig.maxX
  let maxY = orig.maxY

  if (handleId.includes('w')) minX += dx
  if (handleId.includes('e')) maxX += dx
  if (handleId.includes('n')) minY += dy
  if (handleId.includes('s')) maxY += dy

  const minSize = 12
  if (maxX - minX < minSize) {
    if (handleId.includes('w')) minX = maxX - minSize
    else maxX = minX + minSize
  }
  if (maxY - minY < minSize) {
    if (handleId.includes('n')) minY = maxY - minSize
    else maxY = minY + minSize
  }

  const nextWidth = maxX - minX
  const nextHeight = maxY - minY

  if (originalEl.type === 'freedraw') {
    const scaleX = orig.width > 0 ? nextWidth / orig.width : 1
    const scaleY = orig.height > 0 ? nextHeight / orig.height : 1
    return {
      ...originalEl,
      x: minX,
      y: minY,
      width: nextWidth,
      height: nextHeight,
      points: originalEl.points.map(([px, py]) => [px * scaleX, py * scaleY]),
    }
  }

  if (originalEl.type === 'text') {
    const minTextWidth = 40
    let finalWidth = Math.max(minTextWidth, nextWidth)
    const minWrappedHeight = originalEl.text?.trim()
      ? getRequiredTextBoxHeight(originalEl, originalEl.text, finalWidth)
      : Math.round((originalEl.fontSize || 20) * 1.32) + 8
    const finalHeight = Math.max(nextHeight, minWrappedHeight)
    const nextX = handleId.includes('w') ? orig.maxX - finalWidth : minX
    const nextY = handleId.includes('n') ? orig.maxY - finalHeight : minY
    return {
      ...originalEl,
      x: nextX,
      y: nextY,
      width: finalWidth,
      height: finalHeight,
    }
  }

  if (isShapeWithLabel(originalEl.type) && originalEl.text?.trim()) {
    const minWrappedHeight = getRequiredTextBoxHeight(originalEl, originalEl.text, nextWidth)
    const finalHeight = Math.max(nextHeight, minWrappedHeight)
    const nextY = handleId.includes('n') ? orig.maxY - finalHeight : minY
    return {
      ...originalEl,
      x: minX,
      y: nextY,
      width: nextWidth,
      height: finalHeight,
    }
  }

  return {
    ...originalEl,
    x: minX,
    y: minY,
    width: nextWidth,
    height: nextHeight,
  }
}

export function reorderElements(elements, selectedIdSet, action) {
  if (selectedIdSet.size === 0) return elements
  const list = [...elements]
  if (action === 'front') {
    const unselected = list.filter(el => !selectedIdSet.has(el.id))
    const selected = list.filter(el => selectedIdSet.has(el.id))
    return [...unselected, ...selected]
  }
  if (action === 'back') {
    const unselected = list.filter(el => !selectedIdSet.has(el.id))
    const selected = list.filter(el => selectedIdSet.has(el.id))
    return [...selected, ...unselected]
  }
  if (action === 'forward') {
    for (let i = list.length - 2; i >= 0; i -= 1) {
      if (selectedIdSet.has(list[i].id) && !selectedIdSet.has(list[i + 1].id)) {
        ;[list[i], list[i + 1]] = [list[i + 1], list[i]]
      }
    }
    return list
  }
  if (action === 'backward') {
    for (let i = 1; i < list.length; i += 1) {
      if (selectedIdSet.has(list[i].id) && !selectedIdSet.has(list[i - 1].id)) {
        ;[list[i], list[i - 1]] = [list[i - 1], list[i]]
      }
    }
    return list
  }
  return list
}

export function duplicateElements(elements, selectedIdSet, offset = 24, createId = randomId) {
  const idMap = new Map()
  const groupCounts = new Map()
  for (const el of elements) {
    if (!selectedIdSet.has(el.id)) continue
    idMap.set(el.id, createId())
    if (el.groupId) {
      groupCounts.set(el.groupId, (groupCounts.get(el.groupId) ?? 0) + 1)
    }
  }
  const groupIdMap = new Map()
  for (const [oldGroupId, count] of groupCounts.entries()) {
    if (count >= 2) groupIdMap.set(oldGroupId, createId())
  }
  const clones = []
  for (const el of elements) {
    if (!selectedIdSet.has(el.id)) continue
    const clone = {
      ...el,
      id: idMap.get(el.id),
      seed: randomSeed(),
      x: el.x + offset,
      y: el.y + offset,
      points: el.points ? el.points.map(pt => [...pt]) : undefined,
    }
    if (el.groupId) {
      clone.groupId = groupIdMap.get(el.groupId) ?? null
    }
    if (isLinearElement(el.type)) {
      clone.startBinding = el.startBinding && idMap.has(el.startBinding.elementId)
        ? { ...el.startBinding, elementId: idMap.get(el.startBinding.elementId) }
        : null
      clone.endBinding = el.endBinding && idMap.has(el.endBinding.elementId)
        ? { ...el.endBinding, elementId: idMap.get(el.endBinding.elementId) }
        : null
    }
    clones.push(clone)
  }
  return clones
}

export function isPointInBounds(px, py, bounds, padding = 0) {
  if (!bounds) return false
  return (
    px >= bounds.minX - padding &&
    px <= bounds.maxX + padding &&
    py >= bounds.minY - padding &&
    py <= bounds.maxY + padding
  )
}

export function getGroupMemberIds(elements, groupId) {
  if (!groupId) return []
  return elements.filter(el => el.groupId === groupId).map(el => el.id)
}

export function expandSelectionWithGroups(elements, idSet) {
  if (!idSet || idSet.size === 0) return new Set()
  const expanded = new Set(idSet)
  const groupIds = new Set()
  for (const el of elements) {
    if (expanded.has(el.id) && el.groupId) {
      groupIds.add(el.groupId)
    }
  }
  if (groupIds.size > 0) {
    for (const el of elements) {
      if (el.groupId && groupIds.has(el.groupId)) {
        expanded.add(el.id)
      }
    }
  }
  return expanded
}

export function canGroupSelection(elements, selectedIdSet) {
  if (!selectedIdSet || selectedIdSet.size < 2) return false
  const selected = elements.filter(el => selectedIdSet.has(el.id))
  if (selected.length < 2) return false
  const firstGroup = selected[0].groupId
  if (firstGroup && selected.every(el => el.groupId === firstGroup)) {
    return false
  }
  return true
}

export function canUngroupSelection(elements, selectedIdSet) {
  if (!selectedIdSet || selectedIdSet.size === 0) return false
  return elements.some(el => selectedIdSet.has(el.id) && Boolean(el.groupId))
}

export function groupElements(elements, selectedIdSet, createGroupId = randomId) {
  const expanded = expandSelectionWithGroups(elements, selectedIdSet)
  if (!canGroupSelection(elements, expanded)) return elements
  const nextGroupId = createGroupId()
  return elements.map(el => (expanded.has(el.id) ? { ...el, groupId: nextGroupId } : el))
}

export function ungroupElements(elements, selectedIdSet) {
  const expanded = expandSelectionWithGroups(elements, selectedIdSet)
  if (!canUngroupSelection(elements, expanded)) return elements
  return elements.map(el => (expanded.has(el.id) && el.groupId ? { ...el, groupId: null } : el))
}

export function cleanupSingletonGroups(elements) {
  const counts = new Map()
  for (const el of elements) {
    if (el.groupId) {
      counts.set(el.groupId, (counts.get(el.groupId) ?? 0) + 1)
    }
  }
  let changed = false
  const next = elements.map(el => {
    if (el.groupId && (counts.get(el.groupId) ?? 0) < 2) {
      changed = true
      return { ...el, groupId: null }
    }
    return el
  })
  return changed ? next : elements
}

export function isShapeWithLabel(type) {
  return (
    type === 'rectangle' ||
    type === 'diamond' ||
    type === 'ellipse' ||
    type === 'pill' ||
    type === 'parallelogram' ||
    type === 'trapezoid' ||
    type === 'sticky'
  )
}

export function getStickyFoldSize(b) {
  return Math.min(20, Math.max(10, Math.min(b.width, b.height) * 0.16))
}

export function getPolygonVertices(el) {
  const b = getElementBounds(el)
  const cx = (b.minX + b.maxX) / 2
  const cy = (b.minY + b.maxY) / 2

  if (el.type === 'diamond') {
    return [[cx, b.minY], [b.maxX, cy], [cx, b.maxY], [b.minX, cy]]
  }
  if (el.type === 'parallelogram') {
    const skew = Math.min(28, b.width * 0.2)
    return [[b.minX + skew, b.minY], [b.maxX, b.minY], [b.maxX - skew, b.maxY], [b.minX, b.maxY]]
  }
  if (el.type === 'trapezoid') {
    const inset = Math.min(34, b.width * 0.14)
    return [[b.minX, b.minY], [b.maxX, b.minY], [b.maxX - inset, b.maxY], [b.minX + inset, b.maxY]]
  }
  if (el.type === 'sticky') {
    const fold = getStickyFoldSize(b)
    return [[b.minX, b.minY], [b.maxX, b.minY], [b.maxX, b.maxY - fold], [b.maxX - fold, b.maxY], [b.minX, b.maxY]]
  }
  return null
}

function pointInPolygon(px, py, verts) {
  let inside = false
  for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
    const [xi, yi] = verts[i]
    const [xj, yj] = verts[j]
    const intersect = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)
    if (intersect) inside = !inside
  }
  return inside
}

export function isLinearElement(type) {
  return type === 'arrow' || type === 'line'
}

const DIAG = Math.SQRT1_2

export function getShapeAnchors(el) {
  if (!isShapeWithLabel(el.type)) return []
  const b = getElementBounds(el)
  const cx = (b.minX + b.maxX) / 2
  const cy = (b.minY + b.maxY) / 2
  const rx = b.width / 2
  const ry = b.height / 2

  if (el.type === 'ellipse') {
    return [
      { id: 'n', x: cx, y: b.minY },
      { id: 'ne', x: cx + rx * DIAG, y: cy - ry * DIAG },
      { id: 'e', x: b.maxX, y: cy },
      { id: 'se', x: cx + rx * DIAG, y: cy + ry * DIAG },
      { id: 's', x: cx, y: b.maxY },
      { id: 'sw', x: cx - rx * DIAG, y: cy + ry * DIAG },
      { id: 'w', x: b.minX, y: cy },
      { id: 'nw', x: cx - rx * DIAG, y: cy - ry * DIAG },
    ]
  }

  if (el.type === 'diamond') {
    return [
      { id: 'n', x: cx, y: b.minY },
      { id: 'ne', x: cx + rx * 0.5, y: cy - ry * 0.5 },
      { id: 'e', x: b.maxX, y: cy },
      { id: 'se', x: cx + rx * 0.5, y: cy + ry * 0.5 },
      { id: 's', x: cx, y: b.maxY },
      { id: 'sw', x: cx - rx * 0.5, y: cy + ry * 0.5 },
      { id: 'w', x: b.minX, y: cy },
      { id: 'nw', x: cx - rx * 0.5, y: cy - ry * 0.5 },
    ]
  }

  if (el.type === 'parallelogram' || el.type === 'trapezoid') {
    const [tl, tr, br, bl] = getPolygonVertices(el)
    return [
      { id: 'n', x: (tl[0] + tr[0]) / 2, y: (tl[1] + tr[1]) / 2 },
      { id: 'ne', x: tr[0], y: tr[1] },
      { id: 'e', x: (tr[0] + br[0]) / 2, y: (tr[1] + br[1]) / 2 },
      { id: 'se', x: br[0], y: br[1] },
      { id: 's', x: (br[0] + bl[0]) / 2, y: (br[1] + bl[1]) / 2 },
      { id: 'sw', x: bl[0], y: bl[1] },
      { id: 'w', x: (bl[0] + tl[0]) / 2, y: (bl[1] + tl[1]) / 2 },
      { id: 'nw', x: tl[0], y: tl[1] },
    ]
  }

  return [
    { id: 'n', x: cx, y: b.minY },
    { id: 'ne', x: b.maxX, y: b.minY },
    { id: 'e', x: b.maxX, y: cy },
    { id: 'se', x: b.maxX, y: b.maxY },
    { id: 's', x: cx, y: b.maxY },
    { id: 'sw', x: b.minX, y: b.maxY },
    { id: 'w', x: b.minX, y: cy },
    { id: 'nw', x: b.minX, y: b.minY },
  ]
}

export function getAnchorPoint(shape, anchorId) {
  if (!shape) return null
  const found = getShapeAnchors(shape).find(a => a.id === anchorId)
  return found ? { x: found.x, y: found.y } : null
}

export function findAnchorSnap(elements, px, py, zoom = 1, excludeBinding = null) {
  const snapRadius = 18 / zoom
  const hoverMargin = 24 / zoom
  let bestAnchor = null
  let bestDist = snapRadius
  let hoveredShapeId = null

  for (let i = elements.length - 1; i >= 0; i -= 1) {
    const el = elements[i]
    if (!isShapeWithLabel(el.type)) continue
    const b = getElementBounds(el)
    if (
      px < b.minX - hoverMargin || px > b.maxX + hoverMargin ||
      py < b.minY - hoverMargin || py > b.maxY + hoverMargin
    ) {
      continue
    }
    if (!hoveredShapeId) hoveredShapeId = el.id
    for (const anchor of getShapeAnchors(el)) {
      if (excludeBinding && excludeBinding.elementId === el.id && excludeBinding.anchorId === anchor.id) {
        continue
      }
      const dist = Math.hypot(px - anchor.x, py - anchor.y)
      if (dist <= bestDist) {
        bestDist = dist
        bestAnchor = { elementId: el.id, anchorId: anchor.id, x: anchor.x, y: anchor.y }
        hoveredShapeId = el.id
      }
    }
  }

  if (!hoveredShapeId && !bestAnchor) return null
  return { hoveredShapeId, anchor: bestAnchor }
}

export function setLinearEndpoints(el, startWorld, endWorld) {
  const dx = endWorld.x - startWorld.x
  const dy = endWorld.y - startWorld.y
  return {
    ...el,
    x: startWorld.x,
    y: startWorld.y,
    width: Math.abs(dx),
    height: Math.abs(dy),
    points: [[0, 0], [dx, dy]],
  }
}

export function syncBoundArrows(elements) {
  const byId = new Map(elements.map(el => [el.id, el]))
  let changed = false

  const next = elements.map(el => {
    if (!isLinearElement(el.type) || (!el.startBinding && !el.endBinding)) return el
    const p0 = el.points[0] || [0, 0]
    const p1 = el.points[el.points.length - 1] || [0, 0]
    let startWorld = { x: el.x + p0[0], y: el.y + p0[1] }
    let endWorld = { x: el.x + p1[0], y: el.y + p1[1] }
    let startBinding = el.startBinding ?? null
    let endBinding = el.endBinding ?? null
    let elChanged = false

    if (startBinding) {
      const target = byId.get(startBinding.elementId)
      const pt = getAnchorPoint(target, startBinding.anchorId)
      if (!pt) {
        startBinding = null
        elChanged = true
      } else if (pt.x !== startWorld.x || pt.y !== startWorld.y) {
        startWorld = pt
        elChanged = true
      }
    }

    if (endBinding) {
      const target = byId.get(endBinding.elementId)
      const pt = getAnchorPoint(target, endBinding.anchorId)
      if (!pt) {
        endBinding = null
        elChanged = true
      } else if (pt.x !== endWorld.x || pt.y !== endWorld.y) {
        endWorld = pt
        elChanged = true
      }
    }

    if (!elChanged) return el
    changed = true
    return {
      ...setLinearEndpoints(el, startWorld, endWorld),
      startBinding,
      endBinding,
    }
  })

  return changed ? next : elements
}
