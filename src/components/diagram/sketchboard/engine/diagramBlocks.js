import { DEFAULT_STYLE } from './constants.js'
import { createElement } from './elements.js'

export const PALETTE_MIME = 'application/x-sketchboard-block'

export const DIAGRAM_BLOCKS = [
  { id: 'pill', label: 'Start / End', hint: 'Terminator', accent: '#b2f2bb', stroke: '#2f9e44' },
  { id: 'parallelogram', label: 'Input / Out', hint: 'Flowchart I/O', accent: '#d0bfff', stroke: '#7048e8' },
  { id: 'trapezoid', label: 'Funnel Tier', hint: 'Funnel stage', accent: '#99e9f2', stroke: '#0c8599' },
  { id: 'sticky', label: 'Sticky Note', hint: 'Note / SWOT', accent: '#ffec99', stroke: '#f08c00' },
  { id: 'workflow-stage', label: 'Stage Card', hint: 'Workflow', accent: '#a5d8ff', stroke: '#1971c2' },
  { id: 'swimlane-row', label: 'Swimlane', hint: 'Actor track', accent: '#edf2ff', stroke: '#495057' },
  { id: 'matrix-card', label: 'Quadrant', hint: 'SWOT / Matrix', accent: '#ebfbee', stroke: '#2f9e44' },
  { id: 'gantt-bar', label: 'Gantt Bar', hint: 'Timeline bar', accent: '#a5d8ff', stroke: '#1971c2' },
  { id: 'journey-card', label: 'Journey Box', hint: 'Stage cell', accent: '#fff4e6', stroke: '#f08c00' },
]

export function buildDiagramBlock(blockId, center, style = DEFAULT_STYLE) {
  const base = { ...style, fillStyle: 'solid' }
  const cx = Math.round(center.x)
  const cy = Math.round(center.y)

  switch (blockId) {
    case 'pill':
      return [createElement('pill', cx - 80, cy - 32, {
        ...base, backgroundColor: '#b2f2bb', strokeColor: '#2f9e44', fontSize: 18,
      }, { width: 160, height: 64, text: 'Start' })]

    case 'parallelogram':
      return [createElement('parallelogram', cx - 98, cy - 37, {
        ...base, backgroundColor: '#d0bfff', strokeColor: '#7048e8', fontSize: 18,
      }, { width: 196, height: 74, text: 'Input / Output' })]

    case 'trapezoid':
      return [createElement('trapezoid', cx - 130, cy - 38, {
        ...base, backgroundColor: '#99e9f2', strokeColor: '#0c8599', fontSize: 17,
      }, { width: 260, height: 76, text: 'Stage\n1,000 (100%)' })]

    case 'sticky':
      return [createElement('sticky', cx - 90, cy - 82, {
        ...base, backgroundColor: '#ffec99', strokeColor: '#f08c00', fontSize: 17,
      }, { width: 180, height: 164, text: 'Note...' })]

    case 'workflow-stage':
      return [createElement('rectangle', cx - 96, cy - 42, {
        ...base, backgroundColor: '#a5d8ff', strokeColor: '#1971c2', roundness: 'round', fontSize: 17,
      }, { width: 192, height: 84, text: 'Review Stage\n(Owner)' })]

    case 'swimlane-row': {
      const headerW = 140
      const trackW = 460
      const h = 144
      const x = cx - Math.round((headerW + trackW) / 2)
      const y = cy - Math.round(h / 2)
      return [
        createElement('rectangle', x, y, {
          ...base, backgroundColor: '#e9ecef', strokeColor: '#495057', roundness: 'sharp', fontSize: 17,
        }, { width: headerW, height: h, text: 'Actor / Team' }),
        createElement('rectangle', x + headerW, y, {
          ...base, backgroundColor: '#edf2ff', strokeColor: '#adb5bd', roundness: 'sharp', roughness: 0.5,
        }, { width: trackW, height: h }),
      ]
    }

    case 'matrix-card': {
      const w = 260
      const headerH = 42
      const bodyH = 140
      const x = cx - Math.round(w / 2)
      const y = cy - Math.round((headerH + bodyH) / 2)
      return [
        createElement('rectangle', x, y, {
          ...base, backgroundColor: '#b2f2bb', strokeColor: '#2f9e44', roundness: 'sharp', fontSize: 17,
        }, { width: w, height: headerH, text: 'Quadrant Title' }),
        createElement('rectangle', x, y + headerH, {
          ...base, backgroundColor: '#ebfbee', strokeColor: '#2f9e44', roundness: 'sharp', fontSize: 16,
        }, { width: w, height: bodyH, text: '• Point 1\n• Point 2', textAlign: 'left', verticalAlign: 'top' }),
      ]
    }

    case 'gantt-bar':
      return [createElement('rectangle', cx - 110, cy - 18, {
        ...base, backgroundColor: '#a5d8ff', strokeColor: '#1971c2', roundness: 'round', fontSize: 15,
      }, { width: 220, height: 36, text: 'Task · W1–W3' })]

    case 'journey-card': {
      const w = 196
      const headerH = 44
      const bodyH = 92
      const x = cx - Math.round(w / 2)
      const y = cy - Math.round((headerH + bodyH) / 2)
      return [
        createElement('rectangle', x, y, {
          ...base, backgroundColor: '#ffec99', strokeColor: '#f08c00', roundness: 'sharp', fontSize: 16,
        }, { width: w, height: headerH, text: 'Stage' }),
        createElement('rectangle', x, y + headerH, {
          ...base, backgroundColor: '#ffffff', strokeColor: '#adb5bd', roundness: 'sharp', fontSize: 15,
        }, { width: w, height: bodyH, text: 'User action or pain point...' }),
      ]
    }

    default:
      return []
  }
}
