const MAX_HISTORY = 100

function cloneElements(elements) {
  return elements.map(el => ({
    ...el,
    points: el.points ? el.points.map(pt => [...pt]) : undefined,
  }))
}

export function createHistory(initialElements = []) {
  return {
    past: [],
    present: cloneElements(initialElements),
    future: [],
  }
}

export function pushHistory(history, nextElements) {
  const snapshot = cloneElements(nextElements)
  const past = [...history.past, history.present]
  if (past.length > MAX_HISTORY) past.shift()
  return {
    past,
    present: snapshot,
    future: [],
  }
}

export function undoHistory(history) {
  if (history.past.length === 0) return history
  const previous = history.past[history.past.length - 1]
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  }
}

export function redoHistory(history) {
  if (history.future.length === 0) return history
  const next = history.future[0]
  return {
    past: [...history.past, history.present],
    present: next,
    future: history.future.slice(1),
  }
}

export function canUndo(history) {
  return history.past.length > 0
}

export function canRedo(history) {
  return history.future.length > 0
}
