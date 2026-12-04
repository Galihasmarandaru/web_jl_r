export const TOOLS = [
  { id: 'select', label: 'Select', shortcut: 'V', digit: '1' },
  { id: 'hand', label: 'Hand (Pan)', shortcut: 'H', digit: '' },
  { id: 'rectangle', label: 'Rectangle', shortcut: 'R', digit: '2' },
  { id: 'diamond', label: 'Diamond', shortcut: 'D', digit: '3' },
  { id: 'ellipse', label: 'Ellipse', shortcut: 'O', digit: '4' },
  { id: 'arrow', label: 'Arrow', shortcut: 'A', digit: '5' },
  { id: 'line', label: 'Line', shortcut: 'L', digit: '6' },
  { id: 'freedraw', label: 'Pencil', shortcut: 'P', digit: '7' },
  { id: 'text', label: 'Text', shortcut: 'T', digit: '8' },
  { id: 'eraser', label: 'Eraser', shortcut: 'E', digit: '9' },
]

export const STROKE_COLORS = [
  '#1e1e1e',
  '#e03131',
  '#2f9e44',
  '#1971c2',
  '#f08c00',
  '#7048e8',
  '#0c8599',
]

export const FILL_COLORS = [
  'transparent',
  '#ffc9c9',
  '#b2f2bb',
  '#a5d8ff',
  '#ffec99',
  '#d0bfff',
  '#f1f3f5',
]

export const DEFAULT_STYLE = {
  strokeColor: '#1e1e1e',
  backgroundColor: 'transparent',
  fillStyle: 'hachure',
  strokeWidth: 2,
  strokeStyle: 'solid',
  roughness: 1,
  roundness: 'round',
  opacity: 100,
  fontSize: 20,
  fontFamily: 'hand',
  textAlign: 'center',
  verticalAlign: 'middle',
}

export const DEFAULT_VIEWPORT = {
  x: 0,
  y: 0,
  zoom: 1,
}

export const MIN_ZOOM = 0.15
export const MAX_ZOOM = 4

export function getFontCss(fontFamily) {
  switch (fontFamily) {
    case 'sans':
      return 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    case 'mono':
      return '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace'
    case 'hand':
    default:
      return '"Patrick Hand", "Bradley Hand", "Segoe Print", "Chalkboard SE", cursive'
  }
}

export function resolveThemeColor(color, dark) {
  if (!dark || !color || color === 'transparent') return color
  const normalized = color.toLowerCase()
  if (normalized === '#1e1e1e' || normalized === '#000000' || normalized === '#000') {
    return '#f1f3f5'
  }
  return color
}

export function getStrokeDash(strokeStyle, strokeWidth = 2) {
  if (strokeStyle === 'dashed') return [Math.max(8, strokeWidth * 4), Math.max(6, strokeWidth * 3)]
  if (strokeStyle === 'dotted') return [Math.max(2, strokeWidth), Math.max(5, strokeWidth * 2.5)]
  return undefined
}
