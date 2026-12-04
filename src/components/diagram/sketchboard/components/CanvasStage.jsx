import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getFontCss, resolveThemeColor } from '../engine/constants.js'
import {
  DEFAULT_TEXT_MIN_HEIGHT,
  DEFAULT_TEXT_MIN_WIDTH,
  canGroupSelection,
  canUngroupSelection,
  clampZoom,
  cleanupSingletonGroups,
  computeWheelPanDelta,
  computeWheelZoomFactor,
  createElement,
  expandSelectionWithGroups,
  findAnchorSnap,
  findElementsInBox,
  findHitElement,
  getElementBounds,
  getGroupMemberIds,
  getSelectionBounds,
  getSelectionHandles,
  getShapeTextBox,
  hitTestHandle,
  isElementTooSmall,
  isLinearElement,
  isPointInBounds,
  isShapeWithLabel,
  moveElements,
  normalizeElement,
  resizeElement,
  sceneToScreen,
  screenToScene,
  setLinearEndpoints,
  syncBoundArrows,
  zoomAroundPoint,
} from '../engine/elements.js'
import { renderCanvas } from '../engine/renderer.js'
import { PALETTE_MIME } from '../engine/diagramBlocks.js'
import { DiagramPalette } from './DiagramPalette.jsx'

const SHAPE_DRAW_TOOLS = new Set([
  'rectangle', 'diamond', 'ellipse', 'pill', 'parallelogram', 'trapezoid', 'sticky',
  'arrow', 'line', 'freedraw',
])

export function CanvasStage({
  elements,
  viewport,
  tool,
  style,
  selectedIds,
  dark,
  showGrid,
  accentColor = '#18181b',
  focusMode = false,
  fitRequest = 0,
  canUndo,
  canRedo,
  onElementsLiveChange,
  onCancelLive,
  onCommitElements,
  onViewportChange,
  onSelectedIdsChange,
  onToolChange,
  onUndo,
  onRedo,
  onReorder,
  onDuplicate,
  onDelete,
  onGroup,
  onUngroup,
  onCopyImage,
  onSavePng,
  onInsertBlock,
  onInsertTemplate,
}) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const textareaRef = useRef(null)
  const interactionRef = useRef(null)
  const spaceHeldRef = useRef(false)
  const editCommittedRef = useRef(false)
  const zoomLabelRef = useRef(null)
  const viewportRef = useRef(viewport)
  const prevViewportPropRef = useRef(viewport)
  const lastCommittedViewportRef = useRef(null)
  const viewportDirtyRef = useRef(false)
  const viewportSyncTimerRef = useRef(null)
  const renderStateRef = useRef(null)

  if (prevViewportPropRef.current !== viewport) {
    prevViewportPropRef.current = viewport
    if (viewport !== lastCommittedViewportRef.current) {
      viewportRef.current = viewport
      viewportDirtyRef.current = false
    }
  }

  const [marquee, setMarquee] = useState(null)
  const [eraseIds, setEraseIds] = useState(new Set())
  const [editing, setEditing] = useState(null) // { id, text, draft, baseHeight?, baseElements? }
  const [snapPreview, setSnapPreview] = useState(null)
  const [contextMenu, setContextMenu] = useState(null) // { x, y }
  const [cursor, setCursor] = useState('default')
  const [resizeTick, setResizeTick] = useState(0)
  const [textareaHeight, setTextareaHeight] = useState(null)

  // Track container resize (including sidebar collapse/expand)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setResizeTick(v => v + 1))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Track Spacebar for temporary panning
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.code === 'Space' && !editing && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        event.preventDefault()
        spaceHeldRef.current = true
        setCursor('grab')
      }
    }
    const onKeyUp = (event) => {
      if (event.code === 'Space') {
        spaceHeldRef.current = false
        setCursor('default')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [editing])

  // Reliably focus textarea after mount so pointerup on canvas cannot steal focus
  useEffect(() => {
    if (!editing?.id) return
    const frame = requestAnimationFrame(() => {
      const node = textareaRef.current
      if (!node) return
      node.focus()
      const len = node.value.length
      node.setSelectionRange(len, len)
    })
    return () => cancelAnimationFrame(frame)
  }, [editing?.id])

  // Auto-size textarea to fit wrapped lines and auto-grow shape height live while typing
  useLayoutEffect(() => {
    if (!editing?.id) {
      setTextareaHeight(null)
      return
    }
    const node = textareaRef.current
    const target = elements.find(el => el.id === editing.id)
    if (!node || !target) return
    node.style.height = '0px'
    const measuredPx = Math.max(node.scrollHeight, Math.round((target.fontSize || 20) * 1.32) * viewport.zoom)
    node.style.height = `${measuredPx}px`
    setTextareaHeight(measuredPx)

    if (isShapeWithLabel(target.type) || target.type === 'text') {
      const { padY } = getShapeTextBox(target)
      const neededSceneHeight = Math.ceil(measuredPx / viewport.zoom + padY * 2 + 8)
      const baseHeight = editing.baseHeight ?? target.height
      const nextHeight = Math.max(baseHeight, neededSceneHeight)
      if (Math.abs(nextHeight - target.height) > 1) {
        onElementsLiveChange(syncBoundArrows(elements.map(el => (
          el.id === target.id ? { ...el, height: nextHeight } : el
        ))))
      }
    }
  }, [editing?.id, editing?.text, editing?.baseHeight, viewport.zoom])

  // Clear anchor snap preview when switching away from linear tools
  useEffect(() => {
    if (!isLinearElement(tool)) setSnapPreview(null)
  }, [tool])

  // Close context menu on Escape or outside pointerdown
  useEffect(() => {
    if (!contextMenu) return
    const close = () => setContextMenu(null)
    const onKey = (event) => { if (event.key === 'Escape') close() }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [contextMenu])

  renderStateRef.current = {
    elements,
    selectedIds,
    marquee,
    eraseIds,
    editingId: editing?.id ?? null,
    snapPreview,
    dark,
    showGrid,
    accentColor,
  }

  const paintLiveViewport = useCallback((nextViewport, { commitNow = false } = {}) => {
    viewportRef.current = nextViewport
    if (zoomLabelRef.current) {
      zoomLabelRef.current.textContent = `${Math.round(nextViewport.zoom * 100)}%`
    }
    const canvas = canvasRef.current
    const state = renderStateRef.current
    if (canvas && state) {
      renderCanvas(canvas, { ...state, viewport: nextViewport })
    }
    if (commitNow || state?.editingId) {
      clearTimeout(viewportSyncTimerRef.current)
      viewportSyncTimerRef.current = null
      viewportDirtyRef.current = false
      lastCommittedViewportRef.current = nextViewport
      onViewportChange(nextViewport)
    } else {
      viewportDirtyRef.current = true
      clearTimeout(viewportSyncTimerRef.current)
      viewportSyncTimerRef.current = setTimeout(() => {
        viewportSyncTimerRef.current = null
        if (!viewportDirtyRef.current) return
        viewportDirtyRef.current = false
        const latest = viewportRef.current
        lastCommittedViewportRef.current = latest
        onViewportChange(latest)
      }, 140)
    }
  }, [onViewportChange])

  useEffect(() => () => {
    clearTimeout(viewportSyncTimerRef.current)
  }, [])

  // Render canvas whenever state changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    renderCanvas(canvas, {
      elements,
      viewport: viewportRef.current,
      selectedIds,
      marquee,
      eraseIds,
      editingId: editing?.id ?? null,
      snapPreview,
      dark,
      showGrid,
      accentColor,
    })
  }, [elements, viewport, selectedIds, marquee, eraseIds, editing, snapPreview, dark, showGrid, accentColor, resizeTick])

  const commitTextEdit = useCallback((stateToCommit) => {
    if (!stateToCommit || editCommittedRef.current) return
    editCommittedRef.current = true
    const trimmed = stateToCommit.text.trim()
    const target = elements.find(el => el.id === stateToCommit.id)
    setEditing(null)
    if (!target) return

    if (target.type === 'text') {
      if (!trimmed) {
        // If text was freshly created in draft, simply cancel draft without polluting Undo history
        if (stateToCommit.draft) {
          onCancelLive()
        } else {
          onCommitElements(elements.filter(el => el.id !== target.id))
        }
        onSelectedIdsChange(new Set())
      } else {
        const next = elements.map(el => (
          el.id === target.id ? { ...el, text: stateToCommit.text } : el
        ))
        onCommitElements(next)
        onSelectedIdsChange(new Set([target.id]))
      }
    } else if (isShapeWithLabel(target.type)) {
      const unchangedText = (target.text || '') === stateToCommit.text
      const unchangedHeight = stateToCommit.baseHeight === undefined || target.height === stateToCommit.baseHeight
      if (unchangedText && unchangedHeight) {
        onCancelLive()
        return
      }
      const next = elements.map(el => (
        el.id === target.id ? { ...el, text: stateToCommit.text } : el
      ))
      onCommitElements(next)
      onSelectedIdsChange(new Set([target.id]))
    }
  }, [elements, onCancelLive, onCommitElements, onSelectedIdsChange])

  // Wheel pan & trackpad pinch/ctrl zoom (rAF-coalesced + Safari gesture support)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let rafId = 0
    let lastGestureScale = 1
    const pending = { dx: 0, dy: 0, zoomFactor: 1, zoomPoint: null }

    const flush = () => {
      rafId = 0
      const { dx, dy, zoomFactor, zoomPoint } = pending
      pending.dx = 0
      pending.dy = 0
      pending.zoomFactor = 1
      pending.zoomPoint = null
      if (!dx && !dy && zoomFactor === 1) return

      let next = viewportRef.current
      if (dx || dy) {
        next = { ...next, x: next.x + dx, y: next.y + dy }
      }
      if (zoomFactor !== 1 && zoomPoint) {
        next = zoomAroundPoint(next, next.zoom * zoomFactor, zoomPoint)
      }
      paintLiveViewport(next)
    }

    const scheduleFlush = () => {
      if (!rafId) rafId = requestAnimationFrame(flush)
    }

    const handleWheel = (event) => {
      event.preventDefault()
      setContextMenu(prev => (prev ? null : prev))
      if (event.ctrlKey || event.metaKey) {
        const rect = canvas.getBoundingClientRect()
        pending.zoomFactor *= computeWheelZoomFactor(event.deltaY, event.deltaMode)
        pending.zoomPoint = {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        }
      } else {
        const { dx, dy } = computeWheelPanDelta(event.deltaX, event.deltaY, event.deltaMode)
        pending.dx += dx
        pending.dy += dy
      }
      scheduleFlush()
    }

    const handleGestureStart = (event) => {
      event.preventDefault()
      lastGestureScale = event.scale || 1
    }

    const handleGestureChange = (event) => {
      event.preventDefault()
      setContextMenu(prev => (prev ? null : prev))
      const scale = event.scale || 1
      if (lastGestureScale > 0 && scale > 0) {
        const rect = canvas.getBoundingClientRect()
        const ratio = scale / lastGestureScale
        pending.zoomFactor *= Math.pow(ratio, 1.5)
        pending.zoomPoint = {
          x: (event.clientX ?? rect.left + rect.width / 2) - rect.left,
          y: (event.clientY ?? rect.top + rect.height / 2) - rect.top,
        }
        scheduleFlush()
      }
      lastGestureScale = scale
    }

    const handleGestureEnd = (event) => {
      event.preventDefault()
      lastGestureScale = 1
    }

    canvas.addEventListener('wheel', handleWheel, { passive: false })
    canvas.addEventListener('gesturestart', handleGestureStart, { passive: false })
    canvas.addEventListener('gesturechange', handleGestureChange, { passive: false })
    canvas.addEventListener('gestureend', handleGestureEnd, { passive: false })
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      canvas.removeEventListener('wheel', handleWheel)
      canvas.removeEventListener('gesturestart', handleGestureStart)
      canvas.removeEventListener('gesturechange', handleGestureChange)
      canvas.removeEventListener('gestureend', handleGestureEnd)
    }
  }, [paintLiveViewport])

  function handlePointerDown(event) {
    if (contextMenu) setContextMenu(null)
    if (editing) {
      commitTextEdit(editing)
      return
    }
    const canvas = canvasRef.current
    if (!canvas) return

    const vp = viewportRef.current
    const rect = canvas.getBoundingClientRect()
    const scenePt = screenToScene(event.clientX, event.clientY, rect, vp)

    // Text tool: prevent default before pointer capture so browser doesn't blur the new textarea on mouseup
    if (event.button === 0 && tool === 'text') {
      event.preventDefault()
      const textEl = createElement(
        'text',
        scenePt.x - DEFAULT_TEXT_MIN_WIDTH / 2,
        scenePt.y - DEFAULT_TEXT_MIN_HEIGHT / 2,
        { ...style, textAlign: 'center', verticalAlign: 'middle' },
        { text: '' },
      )
      onElementsLiveChange([...elements, textEl])
      editCommittedRef.current = false
      setEditing({ id: textEl.id, text: '', draft: true, baseHeight: textEl.height })
      onToolChange('select')
      return
    }

    canvas.setPointerCapture(event.pointerId)

    // Pan mode (middle click, Space held, or Hand tool)
    if (event.button === 1 || spaceHeldRef.current || tool === 'hand') {
      interactionRef.current = {
        mode: 'pan',
        startClientX: event.clientX,
        startClientY: event.clientY,
        startViewport: { ...vp },
      }
      setCursor('grabbing')
      return
    }
    if (event.button !== 0) return

    // Eraser tool
    if (tool === 'eraser') {
      const hit = findHitElement(elements, scenePt.x, scenePt.y, vp.zoom)
      const initialSet = new Set(hit ? [hit.id] : [])
      setEraseIds(initialSet)
      interactionRef.current = { mode: 'erase', ids: initialSet }
      return
    }

    // Drawing tools
    if (SHAPE_DRAW_TOOLS.has(tool)) {
      let startX = scenePt.x
      let startY = scenePt.y
      let startBinding = null
      if (isLinearElement(tool)) {
        const snap = findAnchorSnap(elements, scenePt.x, scenePt.y, vp.zoom)
        if (snap?.anchor) {
          startX = snap.anchor.x
          startY = snap.anchor.y
          startBinding = { elementId: snap.anchor.elementId, anchorId: snap.anchor.anchorId }
        }
        setSnapPreview(snap)
      }
      const draft = createElement(tool, startX, startY, style, startBinding ? { startBinding } : {})
      const next = [...elements, draft]
      onElementsLiveChange(next)
      onSelectedIdsChange(new Set())
      interactionRef.current = {
        mode: 'draw',
        draftId: draft.id,
        startScene: { x: startX, y: startY },
        baseElements: elements,
        currentDraft: draft,
      }
      return
    }

    // Select tool
    if (tool === 'select') {
      const selectedElements = elements.filter(el => selectedIds.has(el.id))
      const handles = getSelectionHandles(selectedElements, vp.zoom)
      const handle = hitTestHandle(handles, scenePt.x, scenePt.y, vp.zoom)

      if (handle && selectedElements.length === 1) {
        interactionRef.current = {
          mode: 'resize',
          handleId: handle.id,
          startScene: scenePt,
          originalElement: selectedElements[0],
          baseElements: elements,
          moved: false,
        }
        return
      }

      const hit = findHitElement(elements, scenePt.x, scenePt.y, vp.zoom)
      if (hit) {
        const hitIds = hit.groupId ? getGroupMemberIds(elements, hit.groupId) : [hit.id]
        let nextSelected = new Set(selectedIds)
        if (event.shiftKey) {
          const allSelected = hitIds.every(id => nextSelected.has(id))
          for (const id of hitIds) {
            if (allSelected) nextSelected.delete(id)
            else nextSelected.add(id)
          }
        } else if (!nextSelected.has(hit.id)) {
          nextSelected = new Set(hitIds)
        }
        onSelectedIdsChange(nextSelected)
        interactionRef.current = {
          mode: 'move',
          startScene: scenePt,
          baseElements: elements,
          selectedSet: nextSelected,
          moved: false,
        }
      } else {
        if (!event.shiftKey) onSelectedIdsChange(new Set())
        const box = { x1: scenePt.x, y1: scenePt.y, x2: scenePt.x, y2: scenePt.y }
        setMarquee(box)
        interactionRef.current = {
          mode: 'marquee',
          startScene: scenePt,
          additive: event.shiftKey,
          initialSelected: new Set(selectedIds),
        }
      }
    }
  }

  function handlePointerMove(event) {
    const active = interactionRef.current
    if (active?.mode === 'pan') {
      const dx = event.clientX - active.startClientX
      const dy = event.clientY - active.startClientY
      paintLiveViewport({
        ...active.startViewport,
        x: active.startViewport.x + dx,
        y: active.startViewport.y + dy,
      })
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return
    const vp = viewportRef.current
    const rect = canvas.getBoundingClientRect()
    const scenePt = screenToScene(event.clientX, event.clientY, rect, vp)

    if (!active) {
      if (spaceHeldRef.current || tool === 'hand') {
        setCursor('grab')
        if (snapPreview) setSnapPreview(null)
      } else if (tool === 'select') {
        const selectedElements = elements.filter(el => selectedIds.has(el.id))
        const handle = hitTestHandle(getSelectionHandles(selectedElements, vp.zoom), scenePt.x, scenePt.y, vp.zoom)
        if (handle) setCursor(handle.cursor)
        else if (findHitElement(elements, scenePt.x, scenePt.y, vp.zoom)) setCursor('move')
        else setCursor('default')
        if (snapPreview) setSnapPreview(null)
      } else if (tool === 'text') {
        setCursor('text')
        if (snapPreview) setSnapPreview(null)
      } else {
        setCursor('crosshair')
        if (isLinearElement(tool)) {
          setSnapPreview(findAnchorSnap(elements, scenePt.x, scenePt.y, vp.zoom))
        } else if (snapPreview) {
          setSnapPreview(null)
        }
      }
      return
    }

    if (active.mode === 'erase') {
      const hit = findHitElement(elements, scenePt.x, scenePt.y, vp.zoom)
      if (hit && !active.ids.has(hit.id)) {
        const nextIds = new Set(active.ids)
        nextIds.add(hit.id)
        active.ids = nextIds
        setEraseIds(nextIds)
      }
      return
    }

    if (active.mode === 'draw') {
      const draft = active.currentDraft
      let updated
      if (draft.type === 'freedraw') {
        const last = draft.points[draft.points.length - 1]
        const nx = scenePt.x - draft.x
        const ny = scenePt.y - draft.y
        if (Math.hypot(nx - last[0], ny - last[1]) < 1.5 / vp.zoom) return
        updated = { ...draft, points: [...draft.points, [nx, ny]] }
      } else if (draft.type === 'line' || draft.type === 'arrow') {
        const snap = findAnchorSnap(active.baseElements, scenePt.x, scenePt.y, vp.zoom, draft.startBinding)
        setSnapPreview(snap)
        let endX = scenePt.x
        let endY = scenePt.y
        let endBinding = null
        if (snap?.anchor) {
          endX = snap.anchor.x
          endY = snap.anchor.y
          endBinding = { elementId: snap.anchor.elementId, anchorId: snap.anchor.anchorId }
        } else if (event.shiftKey) {
          const dx = scenePt.x - draft.x
          const dy = scenePt.y - draft.y
          const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4)
          const dist = Math.hypot(dx, dy)
          endX = draft.x + Math.cos(angle) * dist
          endY = draft.y + Math.sin(angle) * dist
        }
        updated = {
          ...setLinearEndpoints(draft, { x: draft.x, y: draft.y }, { x: endX, y: endY }),
          endBinding,
        }
      } else {
        let width = scenePt.x - active.startScene.x
        let height = scenePt.y - active.startScene.y
        if (event.shiftKey) {
          const side = Math.max(Math.abs(width), Math.abs(height))
          width = Math.sign(width || 1) * side
          height = Math.sign(height || 1) * side
        }
        updated = { ...draft, width, height }
      }
      active.currentDraft = updated
      onElementsLiveChange([...active.baseElements, updated])
      return
    }

    if (active.mode === 'move') {
      const dx = scenePt.x - active.startScene.x
      const dy = scenePt.y - active.startScene.y
      if (Math.hypot(dx, dy) > 1) active.moved = true
      onElementsLiveChange(moveElements(active.baseElements, active.selectedSet, dx, dy))
      return
    }

    if (active.mode === 'resize') {
      const dx = scenePt.x - active.startScene.x
      const dy = scenePt.y - active.startScene.y
      if (Math.hypot(dx, dy) > 1) active.moved = true

      let resized
      if (isLinearElement(active.originalElement.type) && (active.handleId === 'start' || active.handleId === 'end')) {
        const orig = active.originalElement
        const p0 = orig.points[0]
        const p1 = orig.points[orig.points.length - 1]
        const startWorld = { x: orig.x + p0[0], y: orig.y + p0[1] }
        const endWorld = { x: orig.x + p1[0], y: orig.y + p1[1] }
        const otherBinding = active.handleId === 'start' ? orig.endBinding : orig.startBinding
        const dragged = active.handleId === 'start'
          ? { x: startWorld.x + dx, y: startWorld.y + dy }
          : { x: endWorld.x + dx, y: endWorld.y + dy }
        const snap = findAnchorSnap(active.baseElements, dragged.x, dragged.y, vp.zoom, otherBinding)
        setSnapPreview(snap)
        const nextPt = snap?.anchor ? { x: snap.anchor.x, y: snap.anchor.y } : dragged
        const nextBinding = snap?.anchor ? { elementId: snap.anchor.elementId, anchorId: snap.anchor.anchorId } : null
        resized = {
          ...setLinearEndpoints(
            orig,
            active.handleId === 'start' ? nextPt : startWorld,
            active.handleId === 'end' ? nextPt : endWorld,
          ),
          startBinding: active.handleId === 'start' ? nextBinding : orig.startBinding,
          endBinding: active.handleId === 'end' ? nextBinding : orig.endBinding,
        }
      } else {
        resized = resizeElement(active.originalElement, active.handleId, dx, dy)
      }

      onElementsLiveChange(syncBoundArrows(
        active.baseElements.map(el => (el.id === resized.id ? resized : el)),
      ))
      return
    }

    if (active.mode === 'marquee') {
      const box = {
        x1: active.startScene.x,
        y1: active.startScene.y,
        x2: scenePt.x,
        y2: scenePt.y,
      }
      setMarquee(box)
      const hits = findElementsInBox(elements, box)
      const next = active.additive ? new Set(active.initialSelected) : new Set()
      for (const el of hits) next.add(el.id)
      onSelectedIdsChange(expandSelectionWithGroups(elements, next))
    }
  }

  function handlePointerUp(event) {
    const active = interactionRef.current
    interactionRef.current = null
    if (canvasRef.current?.hasPointerCapture(event.pointerId)) {
      canvasRef.current.releasePointerCapture(event.pointerId)
    }
    if (!active) return

    if (active.mode === 'pan') {
      setCursor(spaceHeldRef.current || tool === 'hand' ? 'grab' : 'default')
      paintLiveViewport(viewportRef.current, { commitNow: true })
      return
    }

    if (active.mode === 'erase') {
      if (active.ids.size > 0) {
        onCommitElements(cleanupSingletonGroups(syncBoundArrows(elements.filter(el => !active.ids.has(el.id)))))
        onSelectedIdsChange(new Set())
      }
      setEraseIds(new Set())
      return
    }

    if (active.mode === 'draw') {
      setSnapPreview(null)
      const finished = normalizeElement(active.currentDraft)
      if (isElementTooSmall(finished)) {
        onCancelLive()
      } else {
        onCommitElements([...active.baseElements, finished])
        if (finished.type !== 'freedraw') {
          onSelectedIdsChange(new Set([finished.id]))
          onToolChange('select')
        }
      }
      return
    }

    if (active.mode === 'move' || active.mode === 'resize') {
      setSnapPreview(null)
      if (active.moved) {
        onCommitElements(elements)
      } else {
        onCancelLive()
      }
      return
    }

    if (active.mode === 'marquee') {
      setMarquee(null)
    }
  }

  function handleContextMenu(event) {
    const canvas = canvasRef.current
    if (!canvas || editing) return
    const vp = viewportRef.current
    const rect = canvas.getBoundingClientRect()
    const scenePt = screenToScene(event.clientX, event.clientY, rect, vp)
    const hit = findHitElement(elements, scenePt.x, scenePt.y, vp.zoom, { includeInterior: true })
    const currentSelected = elements.filter(el => selectedIds.has(el.id))
    const selectionBounds = currentSelected.length > 1 ? getSelectionBounds(currentSelected) : null
    const insideSelection = selectionBounds
      ? isPointInBounds(scenePt.x, scenePt.y, selectionBounds, 6 / vp.zoom)
      : false

    if (!hit && !insideSelection) {
      setContextMenu(null)
      return
    }

    event.preventDefault()
    let nextSelected = selectedIds
    if (hit && !selectedIds.has(hit.id)) {
      const hitIds = hit.groupId ? getGroupMemberIds(elements, hit.groupId) : [hit.id]
      nextSelected = new Set(hitIds)
      onSelectedIdsChange(nextSelected)
    }

    const showGroup = canGroupSelection(elements, nextSelected)
    const showUngroup = canUngroupSelection(elements, nextSelected)
    const groupRows = (showGroup ? 1 : 0) + (showUngroup ? 1 : 0)
    const menuWidth = 208
    const menuHeight = 324 + (groupRows > 0 ? groupRows * 28 + 9 : 0)
    const x = Math.max(8, Math.min(event.clientX - rect.left, rect.width - menuWidth - 8))
    const y = Math.max(8, Math.min(event.clientY - rect.top, rect.height - menuHeight - 8))
    setContextMenu({ x, y })
  }

  function handleDoubleClick(event) {
    if (tool !== 'select' || !canvasRef.current) return
    event.preventDefault()
    const vp = viewportRef.current
    const rect = canvasRef.current.getBoundingClientRect()
    const scenePt = screenToScene(event.clientX, event.clientY, rect, vp)
    // Include shape interior so double-clicking inside a transparent empty shape edits its centered label
    const hit = findHitElement(elements, scenePt.x, scenePt.y, vp.zoom, { includeInterior: true })
    if (hit && (hit.type === 'text' || isShapeWithLabel(hit.type))) {
      onSelectedIdsChange(new Set([hit.id]))
      editCommittedRef.current = false
      const b = getElementBounds(hit)
      setEditing({ id: hit.id, text: hit.text || '', draft: false, baseHeight: b.height })
      return
    }
    // Double-click empty canvas creates centered text right there
    if (!hit) {
      const textEl = createElement(
        'text',
        scenePt.x - DEFAULT_TEXT_MIN_WIDTH / 2,
        scenePt.y - DEFAULT_TEXT_MIN_HEIGHT / 2,
        { ...style, textAlign: 'center', verticalAlign: 'middle' },
        { text: '' },
      )
      onElementsLiveChange([...elements, textEl])
      editCommittedRef.current = false
      setEditing({ id: textEl.id, text: '', draft: true, baseHeight: textEl.height })
    }
  }

  function handleZoomBy(delta) {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const vp = viewportRef.current
    paintLiveViewport(zoomAroundPoint(vp, clampZoom(vp.zoom + delta), {
      x: rect.width / 2,
      y: rect.height / 2,
    }), { commitNow: true })
  }

  function handleZoomReset() {
    paintLiveViewport({ ...viewportRef.current, zoom: 1 }, { commitNow: true })
  }

  function handleZoomToFit() {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const bounds = getSelectionBounds(elements)
    if (!bounds) {
      onViewportChange({ x: 0, y: 0, zoom: 1 })
      return
    }
    const pad = 80
    const zoom = clampZoom(Math.min(
      (rect.width - pad * 2) / Math.max(1, bounds.width),
      (rect.height - pad * 2) / Math.max(1, bounds.height),
      1.5,
    ))
    const cx = bounds.minX + bounds.width / 2
    const cy = bounds.minY + bounds.height / 2
    onViewportChange({
      zoom,
      x: rect.width / 2 - cx * zoom,
      y: rect.height / 2 - cy * zoom,
    })
  }

  // Trigger Zoom-to-Fit automatically when parent increments fitRequest (e.g., after generating JSON flow)
  useEffect(() => {
    if (!fitRequest) return
    handleZoomToFit()
  }, [fitRequest])

  // Compute floating text editor overlay position
  const activeViewport = viewportRef.current
  const editingEl = editing ? elements.find(el => el.id === editing.id) : null
  let editorBox = null
  if (editingEl && editing) {
    const isShape = isShapeWithLabel(editingEl.type)
    const { bounds: b, padX: scenePadX, padY: scenePadY } = getShapeTextBox(editingEl)
    const screenTopLeft = sceneToScreen(b.minX, b.minY, activeViewport)
    const fontSize = (editingEl.fontSize || 20) * activeViewport.zoom
    const lineHeightPx = Math.round((editingEl.fontSize || 20) * 1.32) * activeViewport.zoom
    const lineCount = Math.max(1, editing.text.split('\n').length)
    const textAlign = editingEl.textAlign || 'center'
    const vAlign = editingEl.verticalAlign || 'middle'
    const padX = scenePadX * activeViewport.zoom
    const padY = scenePadY * activeViewport.zoom
    const boxWidth = Math.max(40, b.width * activeViewport.zoom)
    const minContentHeight = textareaHeight ?? (lineCount * lineHeightPx + 4)
    const boxHeight = Math.max(32, b.height * activeViewport.zoom, minContentHeight + padY * 2)

    editorBox = {
      isShape,
      wrapperStyle: {
        left: screenTopLeft.x,
        top: screenTopLeft.y,
        width: boxWidth,
        height: boxHeight,
        paddingLeft: padX,
        paddingRight: padX,
        paddingTop: vAlign === 'top' ? padY : 0,
        paddingBottom: vAlign === 'bottom' ? padY : 0,
        alignItems: vAlign === 'top' ? 'flex-start' : vAlign === 'bottom' ? 'flex-end' : 'center',
      },
      textareaStyle: {
        width: '100%',
        height: minContentHeight,
        fontSize: `${fontSize}px`,
        lineHeight: `${lineHeightPx}px`,
        fontFamily: getFontCss(editingEl.fontFamily),
        color: resolveThemeColor(editingEl.strokeColor, dark),
        textAlign,
        whiteSpace: 'pre-wrap',
        overflowWrap: 'break-word',
        wordBreak: 'break-word',
      },
    }
  }

  const island = dark
    ? 'bg-[#1e1e26]/95 border-[#32323e] text-[#e9ecef]'
    : 'bg-white/95 border-[#e5e7eb] text-[#1e1e1e]'
  const hover = dark ? 'hover:bg-[#2c2c38]' : 'hover:bg-[#f1f3f5]'

  const insertCascadeRef = useRef(0)

  function handleInsertBlockAtCenter(blockId) {
    const rect = canvasRef.current?.getBoundingClientRect()
    const offset = (insertCascadeRef.current++ % 5) * 24
    const center = rect
      ? screenToScene(rect.left + rect.width / 2, rect.top + rect.height / 2, rect, viewportRef.current)
      : { x: 300, y: 240 }
    onInsertBlock?.(blockId, { x: center.x + offset, y: center.y + offset })
  }

  function handleBlockDragOver(event) {
    if (!event.dataTransfer?.types?.includes(PALETTE_MIME)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }

  function handleBlockDrop(event) {
    if (!event.dataTransfer?.types?.includes(PALETTE_MIME)) return
    event.preventDefault()
    const blockId = event.dataTransfer.getData(PALETTE_MIME)
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!blockId || !rect) return
    const pt = screenToScene(event.clientX, event.clientY, rect, viewportRef.current)
    onInsertBlock?.(blockId, pt)
  }

  return (
    <div
      ref={containerRef}
      onDragOver={handleBlockDragOver}
      onDrop={handleBlockDrop}
      className="relative h-full min-w-0 flex-1 overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        style={{ cursor }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
        className="block h-full w-full touch-none"
      />

      {/* Empty canvas onboarding hint */}
      {elements.length === 0 && !editing && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
          <div className={`max-w-sm space-y-1.5 rounded-2xl px-6 py-4 ${dark ? 'text-white/40' : 'text-black/35'}`}>
            <p className="font-hand m-0 text-2xl">Start sketching anywhere</p>
            <p className="m-0 text-xs">
              Pick a tool above (R, O, A, P, T) · Double-click canvas to type · Hold Space or scroll to pan
            </p>
          </div>
        </div>
      )}

      {/* Inline text editor */}
      {editing && editorBox && (
        <div
          style={editorBox.wrapperStyle}
          className={`pointer-events-none absolute z-30 flex justify-center ${
            editorBox.isShape ? '' : 'rounded border border-dashed border-primary'
          }`}
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={editing.text}
            onChange={event => setEditing(prev => ({ ...prev, text: event.target.value }))}
            onBlur={() => commitTextEdit(editing)}
            onKeyDown={event => {
              if (event.key === 'Escape' || ((event.metaKey || event.ctrlKey) && event.key === 'Enter')) {
                event.preventDefault()
                commitTextEdit(editing)
              }
            }}
            style={editorBox.textareaStyle}
            placeholder="Type text..."
            className="pointer-events-auto resize-none overflow-hidden border-0 bg-transparent p-0 outline-none"
          />
        </div>
      )}

      {/* Shape right-click context menu */}
      {contextMenu && (() => {
        const showGroup = canGroupSelection(elements, selectedIds)
        const showUngroup = canUngroupSelection(elements, selectedIds)
        const selectedCount = selectedIds.size
        const dividerCls = `my-1 border-t ${dark ? 'border-[#32323e]' : 'border-[#e5e7eb]'}`
        const itemCls = `flex w-full cursor-pointer items-center justify-between rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-xs font-medium text-inherit ${hover}`
        return (
          <div
            role="menu"
            onPointerDown={event => event.stopPropagation()}
            onContextMenu={event => event.preventDefault()}
            style={{ left: contextMenu.x, top: contextMenu.y }}
            className={`absolute z-40 w-52 rounded-xl border p-1 shadow-xl backdrop-blur ${island}`}
          >
            <div className="px-2.5 py-1 text-[10px] font-medium opacity-55">
              {selectedCount > 1
                ? (showUngroup && !showGroup ? `Group · ${selectedCount} objects` : `${selectedCount} objects selected`)
                : '1 object selected'}
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setContextMenu(null)
                onCopyImage?.()
              }}
              className={itemCls}
            >
              <span>Copy as PNG</span>
              <span className="text-[10px] opacity-55">⇧⌘C</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setContextMenu(null)
                onSavePng?.()
              }}
              className={itemCls}
            >
              <span>Save as PNG</span>
            </button>

            {(showGroup || showUngroup) && (
              <>
                <div className={dividerCls} />
                {showGroup && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setContextMenu(null)
                      onGroup?.()
                    }}
                    className={itemCls}
                  >
                    <span>Group</span>
                    <span className="text-[10px] opacity-55">⌘G</span>
                  </button>
                )}
                {showUngroup && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setContextMenu(null)
                      onUngroup?.()
                    }}
                    className={itemCls}
                  >
                    <span>Ungroup</span>
                    <span className="text-[10px] opacity-55">⇧⌘G</span>
                  </button>
                )}
              </>
            )}

            <div className={dividerCls} />
            {[
              ['Bring to Front', () => onReorder('front')],
              ['Bring Forward', () => onReorder('forward')],
              ['Send Backward', () => onReorder('backward')],
              ['Send to Back', () => onReorder('back')],
            ].map(([label, action]) => (
              <button
                key={label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setContextMenu(null)
                  action()
                }}
                className={itemCls}
              >
                <span>{label}</span>
              </button>
            ))}
            <div className={dividerCls} />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setContextMenu(null)
                onDuplicate()
              }}
              className={itemCls}
            >
              <span>Duplicate</span>
              <span className="text-[10px] opacity-55">⌘D</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setContextMenu(null)
                onDelete()
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-xs font-medium text-red-500 hover:bg-red-500/10"
            >
              <span>Delete</span>
              <span className="text-[10px] opacity-65">Del</span>
            </button>
          </div>
        )
      })()}

      {/* Bottom-left Shapes & Templates quick-insert palette */}
      {!focusMode && (
        <DiagramPalette
          dark={dark}
          onInsertBlock={handleInsertBlockAtCenter}
          onInsertTemplate={onInsertTemplate}
        />
      )}

      {/* Bottom-right Zoom + Undo/Redo controls */}
      {!focusMode && (
        <div className="pointer-events-none absolute right-3 bottom-3 z-20 flex items-center gap-2">
          <div className={`pointer-events-auto flex items-center rounded-xl border p-1 shadow-md backdrop-blur ${island}`}>
            <button
              type="button"
              onClick={() => handleZoomBy(-0.15)}
              title="Zoom out"
              className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-sm text-inherit ${hover}`}
            >
              −
            </button>
            <button
              ref={zoomLabelRef}
              type="button"
              onClick={handleZoomReset}
              title="Reset zoom to 100%"
              className={`flex h-7 min-w-12 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent px-1.5 text-xs font-medium text-inherit ${hover}`}
            >
              {Math.round(activeViewport.zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => handleZoomBy(0.15)}
              title="Zoom in"
              className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-sm text-inherit ${hover}`}
            >
              +
            </button>
            <button
              type="button"
              onClick={handleZoomToFit}
              title="Zoom to fit content"
              className={`ml-0.5 flex h-7 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent px-2 text-xs font-medium text-inherit ${hover}`}
            >
              Fit
            </button>
          </div>

          <div className={`pointer-events-auto flex items-center rounded-xl border p-1 shadow-md backdrop-blur ${island}`}>
            <button
              type="button"
              disabled={!canUndo}
              onClick={onUndo}
              title="Undo (Ctrl/Cmd+Z)"
              className={`flex h-7 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-sm text-inherit disabled:cursor-default disabled:opacity-35 ${hover}`}
            >
              ↶
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={onRedo}
              title="Redo (Ctrl/Cmd+Shift+Z)"
              className={`flex h-7 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-sm text-inherit disabled:cursor-default disabled:opacity-35 ${hover}`}
            >
              ↷
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
