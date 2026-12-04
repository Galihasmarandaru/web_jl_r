import { DEFAULT_STYLE } from './constants.js'
import {
  createElement,
  estimateLineWidth,
  getAnchorPoint,
  getElementBounds,
  getRequiredTextBoxHeight,
  setLinearEndpoints,
  syncBoundArrows,
} from './elements.js'

export const DIAGRAM_TYPES = [
  { id: 'flowchart', label: 'Flowchart' },
  { id: 'workflow', label: 'Workflow' },
  { id: 'tree', label: 'Tree' },
  { id: 'swimlane', label: 'Swimlane' },
  { id: 'swot', label: 'SWOT Matrix' },
  { id: 'eisenhower', label: 'Eisenhower Matrix' },
  { id: 'gantt', label: 'Gantt Chart' },
  { id: 'journey', label: 'Customer Journey Map' },
  { id: 'funnel', label: 'Funnel Diagram' },
]

export const DIAGRAM_EXAMPLES = {
  flowchart: JSON.stringify({
    diagramType: 'flowchart',
    title: 'Form Submission Flow',
    direction: 'TB',
    nodes: [
      { id: 'start', label: 'Start', type: 'start' },
      { id: 'input', label: 'Submit Form', type: 'process' },
      { id: 'valid', label: 'Data Valid?', type: 'decision' },
      { id: 'save', label: 'Save to Database', type: 'process' },
      { id: 'error', label: 'Show Error', type: 'process' },
      { id: 'done', label: 'Finish', type: 'end' },
    ],
    edges: [
      { from: 'start', to: 'input' },
      { from: 'input', to: 'valid' },
      { from: 'valid', to: 'save', label: 'Yes' },
      { from: 'valid', to: 'error', label: 'No' },
      { from: 'error', to: 'input' },
      { from: 'save', to: 'done' },
    ],
  }, null, 2),

  workflow: JSON.stringify({
    diagramType: 'workflow',
    title: 'Content Publishing Workflow',
    direction: 'LR',
    stages: [
      { label: 'Draft Article', owner: 'Writer', status: 'todo' },
      { label: 'Editorial Review', owner: 'Editor', status: 'in_progress' },
      { label: 'Design Cover', owner: 'Designer', status: 'review' },
      { label: 'Publish Live', owner: 'Marketing', status: 'done' },
    ],
  }, null, 2),

  tree: JSON.stringify({
    diagramType: 'tree',
    title: 'Product Structure',
    direction: 'TB',
    root: {
      label: 'Mobile App',
      children: [
        {
          label: 'Auth',
          children: [{ label: 'Login' }, { label: 'Register' }],
        },
        {
          label: 'Checkout',
          children: [{ label: 'Cart' }, { label: 'Payment' }],
        },
        { label: 'Profile' },
      ],
    },
  }, null, 2),

  swimlane: JSON.stringify({
    diagramType: 'swimlane',
    title: 'Order Fulfillment',
    lanes: [
      { id: 'customer', label: 'Customer' },
      { id: 'sales', label: 'Sales' },
      { id: 'warehouse', label: 'Warehouse' },
    ],
    nodes: [
      { id: 'n1', lane: 'customer', label: 'Place Order', type: 'start' },
      { id: 'n2', lane: 'sales', label: 'Verify Payment', type: 'decision' },
      { id: 'n3', lane: 'warehouse', label: 'Pack & Ship', type: 'process' },
      { id: 'n4', lane: 'customer', label: 'Receive Item', type: 'end' },
    ],
    edges: [
      { from: 'n1', to: 'n2' },
      { from: 'n2', to: 'n3', label: 'Paid' },
      { from: 'n3', to: 'n4' },
    ],
  }, null, 2),

  swot: JSON.stringify({
    diagramType: 'swot',
    title: 'SWOT Analysis',
    strengths: ['Fast local-first canvas', 'No login required'],
    weaknesses: ['Single-device storage', 'Small team'],
    opportunities: ['AI diagram generation', 'Team export templates'],
    threats: ['Established whiteboard tools'],
  }, null, 2),

  eisenhower: JSON.stringify({
    diagramType: 'eisenhower',
    title: 'Weekly Priority Matrix',
    doFirst: ['Fix checkout crash', 'Reply key client'],
    schedule: ['Plan Q3 roadmap', 'Refactor auth tests'],
    delegate: ['Format slide deck', 'Update FAQ'],
    eliminate: ['Unstructured status meetings'],
  }, null, 2),

  gantt: JSON.stringify({
    diagramType: 'gantt',
    title: 'Product Launch Schedule',
    periods: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
    tasks: [
      { label: 'Discovery & Research', start: 1, end: 2, group: 'Discovery' },
      { label: 'Wireframe & UI Design', start: 2, end: 3, group: 'Design' },
      { label: 'Core Development', start: 3, end: 5, group: 'Build' },
      { label: 'QA & Public Launch', start: 5, end: 6, group: 'Launch' },
    ],
  }, null, 2),

  journey: JSON.stringify({
    diagramType: 'journey',
    title: 'SaaS Customer Journey',
    stages: ['Awareness', 'Consideration', 'Purchase', 'Retention'],
    rows: [
      { label: 'Actions', cells: ['Reads blog post', 'Tries free demo', 'Subscribes plan', 'Invites team'] },
      { label: 'Touchpoints', cells: ['Social & SEO', 'Landing page', 'Checkout', 'In-app & Email'] },
      { label: 'Emotions', cells: ['Curious', 'Evaluating', 'Confident', 'Advocate'] },
      { label: 'Pain Points', cells: ['Hard to compare', 'Pricing unclear', 'Too many fields', 'Needs templates'] },
    ],
  }, null, 2),

  funnel: JSON.stringify({
    diagramType: 'funnel',
    title: 'Conversion Funnel',
    stages: [
      { label: 'Website Visitors', value: '10,000 (100%)' },
      { label: 'Sign Ups', value: '2,400 (24%)' },
      { label: 'Active Users', value: '960 (9.6%)' },
      { label: 'Paid Customers', value: '240 (2.4%)' },
    ],
  }, null, 2),
}

export const FLOW_JSON_EXAMPLE = DIAGRAM_EXAMPLES.flowchart

const NODE_PRESETS = {
  start: { shape: 'pill', width: 156, height: 64, backgroundColor: '#b2f2bb', strokeColor: '#2f9e44' },
  end: { shape: 'pill', width: 156, height: 64, backgroundColor: '#ffc9c9', strokeColor: '#e03131' },
  pill: { shape: 'pill', width: 164, height: 64, backgroundColor: '#b2f2bb', strokeColor: '#2f9e44' },
  decision: { shape: 'diamond', width: 190, height: 116, backgroundColor: '#ffec99', strokeColor: '#f08c00' },
  diamond: { shape: 'diamond', width: 190, height: 116, backgroundColor: '#ffec99', strokeColor: '#f08c00' },
  io: { shape: 'parallelogram', width: 196, height: 74, backgroundColor: '#d0bfff', strokeColor: '#7048e8' },
  input: { shape: 'parallelogram', width: 196, height: 74, backgroundColor: '#d0bfff', strokeColor: '#7048e8' },
  output: { shape: 'parallelogram', width: 196, height: 74, backgroundColor: '#d0bfff', strokeColor: '#7048e8' },
  parallelogram: { shape: 'parallelogram', width: 196, height: 74, backgroundColor: '#d0bfff', strokeColor: '#7048e8' },
  trapezoid: { shape: 'trapezoid', width: 220, height: 76, backgroundColor: '#99e9f2', strokeColor: '#0c8599' },
  sticky: { shape: 'sticky', width: 176, height: 152, backgroundColor: '#ffec99', strokeColor: '#f08c00' },
  note: { shape: 'sticky', width: 176, height: 152, backgroundColor: '#ffec99', strokeColor: '#f08c00' },
  ellipse: { shape: 'ellipse', width: 164, height: 84, backgroundColor: '#d0bfff', strokeColor: '#7048e8' },
  process: { shape: 'rectangle', width: 184, height: 76, backgroundColor: '#a5d8ff', strokeColor: '#1971c2' },
  rectangle: { shape: 'rectangle', width: 184, height: 76, backgroundColor: '#a5d8ff', strokeColor: '#1971c2' },
}

const WORKFLOW_STATUS_COLORS = {
  todo: { bg: '#f1f3f5', stroke: '#495057' },
  in_progress: { bg: '#a5d8ff', stroke: '#1971c2' },
  review: { bg: '#ffec99', stroke: '#f08c00' },
  done: { bg: '#b2f2bb', stroke: '#2f9e44' },
  blocked: { bg: '#ffc9c9', stroke: '#e03131' },
}

const TREE_LEVEL_COLORS = [
  { bg: '#d0bfff', stroke: '#7048e8' },
  { bg: '#a5d8ff', stroke: '#1971c2' },
  { bg: '#b2f2bb', stroke: '#2f9e44' },
  { bg: '#ffec99', stroke: '#f08c00' },
  { bg: '#f1f3f5', stroke: '#495057' },
]

const GANTT_BAR_COLORS = [
  { bg: '#a5d8ff', stroke: '#1971c2' },
  { bg: '#d0bfff', stroke: '#7048e8' },
  { bg: '#b2f2bb', stroke: '#2f9e44' },
  { bg: '#ffec99', stroke: '#f08c00' },
  { bg: '#ffc9c9', stroke: '#e03131' },
]

const FUNNEL_COLORS = [
  { bg: '#d0bfff', stroke: '#7048e8' },
  { bg: '#a5d8ff', stroke: '#1971c2' },
  { bg: '#99e9f2', stroke: '#0c8599' },
  { bg: '#b2f2bb', stroke: '#2f9e44' },
  { bg: '#ffec99', stroke: '#f08c00' },
  { bg: '#ffc9c9', stroke: '#e03131' },
]

const TYPE_ALIASES = {
  flowchart: 'flowchart',
  flow: 'flowchart',
  workflow: 'workflow',
  tree: 'tree',
  hierarchy: 'tree',
  mindmap: 'tree',
  swimlane: 'swimlane',
  swot: 'swot',
  'swot-matrix': 'swot',
  eisenhower: 'eisenhower',
  'eisenhower-matrix': 'eisenhower',
  gantt: 'gantt',
  'gantt-chart': 'gantt',
  journey: 'journey',
  'customer-journey': 'journey',
  'customer-journey-map': 'journey',
  funnel: 'funnel',
  'funnel-diagram': 'funnel',
}

function normalizeNodeType(rawType) {
  const key = String(rawType || 'process').trim().toLowerCase()
  return NODE_PRESETS[key] ? key : 'process'
}

function detectDiagramType(raw) {
  const explicit = raw.diagramType ?? raw.diagram ?? raw.chartType ?? (typeof raw.type === 'string' ? raw.type : '')
  const normalized = TYPE_ALIASES[String(explicit || '').trim().toLowerCase()]
  if (normalized) return normalized
  if (raw.root && typeof raw.root === 'object') return 'tree'
  if (Array.isArray(raw.lanes)) return 'swimlane'
  if (raw.strengths || raw.weaknesses || raw.opportunities || raw.threats) return 'swot'
  if (raw.doFirst || raw.schedule || raw.delegate || raw.eliminate) return 'eisenhower'
  if (Array.isArray(raw.tasks) && Array.isArray(raw.periods)) return 'gantt'
  if (Array.isArray(raw.rows) && Array.isArray(raw.stages)) return 'journey'
  if (Array.isArray(raw.stages) && raw.stages.some(s => s && typeof s === 'object' && ('value' in s || 'count' in s || 'percent' in s))) {
    return 'funnel'
  }
  if (Array.isArray(raw.stages)) return 'workflow'
  return 'flowchart'
}

function toStringList(value) {
  if (!Array.isArray(value)) return []
  return value.map(v => String(v ?? '').trim()).filter(Boolean)
}

function formatBulletList(items) {
  if (!items || items.length === 0) return '—'
  return items.map(item => `• ${item}`).join('\n')
}

function makeTitleElement(title, x, y, width, style) {
  if (!title) return null
  return createElement('text', x, y, {
    ...style,
    strokeColor: '#1e1e1e',
    fontSize: 26,
    textAlign: 'left',
    verticalAlign: 'middle',
  }, {
    width: Math.max(240, width),
    height: 40,
    text: title,
  })
}

function makeEdgeLabel(label, startPt, endPt, style) {
  if (!label) return null
  const labelFontSize = 15
  const labelWidth = Math.max(48, Math.ceil(estimateLineWidth(label, labelFontSize, style.fontFamily)) + 16)
  const labelHeight = 26
  const midX = (startPt.x + endPt.x) / 2
  const midY = (startPt.y + endPt.y) / 2
  return createElement('text', Math.round(midX - labelWidth / 2), Math.round(midY - labelHeight / 2), {
    ...style,
    strokeColor: '#1e1e1e',
    fontSize: labelFontSize,
    textAlign: 'center',
    verticalAlign: 'middle',
  }, {
    width: labelWidth,
    height: labelHeight,
    text: label,
  })
}

function parseStepsArray(steps, rawDirection, title = '') {
  if (steps.length === 0) {
    throw new Error('Array steps tidak boleh kosong.')
  }
  const nodes = steps.map((step, idx) => {
    const isObj = step && typeof step === 'object'
    const defaultType = idx === 0 ? 'start' : idx === steps.length - 1 ? 'end' : 'process'
    return {
      id: isObj && step.id ? String(step.id) : `step-${idx + 1}`,
      label: isObj ? String(step.label ?? step.text ?? step.title ?? `Step ${idx + 1}`) : String(step),
      type: normalizeNodeType(isObj ? (step.type ?? step.shape ?? defaultType) : defaultType),
      backgroundColor: isObj ? (step.backgroundColor ?? step.color ?? null) : null,
      strokeColor: isObj ? (step.strokeColor ?? null) : null,
    }
  })
  const edges = []
  for (let i = 0; i < nodes.length - 1; i += 1) {
    edges.push({ from: nodes[i].id, to: nodes[i + 1].id, label: '' })
  }
  const direction = String(rawDirection || 'TB').toUpperCase() === 'LR' ? 'LR' : 'TB'
  return { diagramType: 'flowchart', title, nodes, edges, direction }
}

function parseNodesEdges(raw, diagramType, defaultDirection = 'TB') {
  if (!Array.isArray(raw.nodes) || raw.nodes.length === 0) {
    throw new Error('JSON harus memiliki array "nodes" (minimal 1 node) atau array "steps".')
  }
  const seenIds = new Set()
  const nodes = raw.nodes.map((item, idx) => {
    const id = String(item?.id ?? `n${idx + 1}`).trim()
    if (!id || seenIds.has(id)) {
      throw new Error(`ID node tidak valid atau duplikat: "${id}".`)
    }
    seenIds.add(id)
    const label = String(item?.label ?? item?.text ?? item?.title ?? id).trim() || id
    return {
      id,
      label,
      type: normalizeNodeType(item?.type ?? item?.shape),
      lane: item?.lane ? String(item.lane).trim() : null,
      owner: item?.owner ? String(item.owner).trim() : '',
      status: item?.status ? String(item.status).trim().toLowerCase() : '',
      backgroundColor: item?.backgroundColor ?? item?.color ?? null,
      strokeColor: item?.strokeColor ?? null,
    }
  })

  const rawEdges = Array.isArray(raw.edges) ? raw.edges : []
  const edges = []
  for (const edge of rawEdges) {
    const from = String(edge?.from ?? edge?.source ?? '').trim()
    const to = String(edge?.to ?? edge?.target ?? '').trim()
    if (!from || !to || !seenIds.has(from) || !seenIds.has(to) || from === to) continue
    edges.push({
      from,
      to,
      label: String(edge?.label ?? edge?.text ?? '').trim(),
    })
  }
  const direction = String(raw.direction || defaultDirection).toUpperCase() === 'LR' ? 'LR' : 'TB'
  return { diagramType, title: String(raw.title || '').trim(), nodes, edges, direction }
}

function parseTreeNode(node, counter) {
  if (!node || typeof node !== 'object') {
    return { id: `t-${++counter.n}`, label: String(node ?? 'Node'), children: [] }
  }
  const id = String(node.id ?? `t-${++counter.n}`)
  const label = String(node.label ?? node.name ?? node.title ?? node.text ?? id).trim() || id
  const children = Array.isArray(node.children) ? node.children.map(ch => parseTreeNode(ch, counter)) : []
  return { id, label, children }
}

function buildTreeFromFlat(nodes, edges) {
  const byId = new Map(nodes.map(n => [n.id, { id: n.id, label: n.label, children: [] }]))
  const hasParent = new Set()
  for (const edge of edges) {
    if (byId.has(edge.from) && byId.has(edge.to) && !hasParent.has(edge.to)) {
      byId.get(edge.from).children.push(byId.get(edge.to))
      hasParent.add(edge.to)
    }
  }
  const roots = nodes.filter(n => !hasParent.has(n.id)).map(n => byId.get(n.id))
  if (roots.length === 1) return roots[0]
  return { id: 'tree-root', label: 'Root', children: roots.length > 0 ? roots : [byId.get(nodes[0].id)] }
}

export function parseFlowJson(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('JSON harus berupa object atau array langkah.')
  }

  if (Array.isArray(raw)) return parseStepsArray(raw)
  if (Array.isArray(raw.steps) && !Array.isArray(raw.nodes) && !raw.diagramType) {
    return parseStepsArray(raw.steps, raw.direction, String(raw.title || '').trim())
  }

  const diagramType = detectDiagramType(raw)
  const title = String(raw.title || '').trim()

  if (diagramType === 'tree') {
    const direction = String(raw.direction || 'TB').toUpperCase() === 'LR' ? 'LR' : 'TB'
    if (raw.root && typeof raw.root === 'object') {
      return { diagramType: 'tree', title, direction, root: parseTreeNode(raw.root, { n: 0 }) }
    }
    const flat = parseNodesEdges(raw, 'tree', direction)
    return { diagramType: 'tree', title, direction, root: buildTreeFromFlat(flat.nodes, flat.edges) }
  }

  if (diagramType === 'workflow') {
    const direction = String(raw.direction || 'LR').toUpperCase() === 'TB' ? 'TB' : 'LR'
    if (Array.isArray(raw.stages) && raw.stages.length > 0) {
      const nodes = raw.stages.map((st, idx) => {
        const isObj = st && typeof st === 'object'
        const owner = isObj && st.owner ? String(st.owner).trim() : ''
        const status = isObj && st.status ? String(st.status).trim().toLowerCase() : ''
        const baseLabel = isObj ? String(st.label ?? st.name ?? st.title ?? `Stage ${idx + 1}`) : String(st)
        const palette = WORKFLOW_STATUS_COLORS[status]
        return {
          id: isObj && st.id ? String(st.id) : `wf-${idx + 1}`,
          label: owner ? `${baseLabel}\n(${owner})` : baseLabel,
          type: 'process',
          backgroundColor: (isObj && (st.backgroundColor || st.color)) || palette?.bg || '#a5d8ff',
          strokeColor: (isObj && st.strokeColor) || palette?.stroke || '#1971c2',
        }
      })
      const edges = Array.isArray(raw.edges) && raw.edges.length > 0
        ? raw.edges.map(e => ({ from: String(e.from ?? e.source ?? ''), to: String(e.to ?? e.target ?? ''), label: String(e.label ?? '') }))
        : nodes.slice(0, -1).map((n, i) => ({ from: n.id, to: nodes[i + 1].id, label: '' }))
      return { diagramType: 'workflow', title, direction, nodes, edges }
    }
    if (Array.isArray(raw.steps) && raw.steps.length > 0) {
      return { ...parseStepsArray(raw.steps, direction, title), diagramType: 'workflow' }
    }
    return parseNodesEdges(raw, 'workflow', direction)
  }

  if (diagramType === 'swimlane') {
    if (!Array.isArray(raw.lanes) || raw.lanes.length === 0) {
      throw new Error('Swimlane memerlukan array "lanes" minimal 1 aktor/tim.')
    }
    const lanes = raw.lanes.map((lane, idx) => {
      const isObj = lane && typeof lane === 'object'
      return {
        id: isObj && lane.id ? String(lane.id).trim() : `lane-${idx + 1}`,
        label: isObj ? String(lane.label ?? lane.name ?? lane.id ?? `Lane ${idx + 1}`).trim() : String(lane).trim(),
      }
    })
    const parsed = parseNodesEdges(raw, 'swimlane', 'LR')
    const laneIds = new Set(lanes.map(l => l.id))
    const nodes = parsed.nodes.map(n => ({
      ...n,
      lane: n.lane && laneIds.has(n.lane) ? n.lane : lanes[0].id,
    }))
    return { diagramType: 'swimlane', title, lanes, nodes, edges: parsed.edges }
  }

  if (diagramType === 'swot') {
    const strengths = toStringList(raw.strengths)
    const weaknesses = toStringList(raw.weaknesses)
    const opportunities = toStringList(raw.opportunities)
    const threats = toStringList(raw.threats)
    if (strengths.length + weaknesses.length + opportunities.length + threats.length === 0) {
      throw new Error('SWOT Matrix memerlukan minimal satu poin di strengths/weaknesses/opportunities/threats.')
    }
    return { diagramType: 'swot', title: title || 'SWOT Matrix', strengths, weaknesses, opportunities, threats }
  }

  if (diagramType === 'eisenhower') {
    const doFirst = toStringList(raw.doFirst ?? raw.do ?? raw.q1)
    const schedule = toStringList(raw.schedule ?? raw.decide ?? raw.q2)
    const delegate = toStringList(raw.delegate ?? raw.q3)
    const eliminate = toStringList(raw.eliminate ?? raw.delete ?? raw.q4)
    if (doFirst.length + schedule.length + delegate.length + eliminate.length === 0) {
      throw new Error('Eisenhower Matrix memerlukan minimal satu item di doFirst/schedule/delegate/eliminate.')
    }
    return { diagramType: 'eisenhower', title: title || 'Eisenhower Matrix', doFirst, schedule, delegate, eliminate }
  }

  if (diagramType === 'gantt') {
    const periods = toStringList(raw.periods)
    if (periods.length === 0) throw new Error('Gantt Chart memerlukan array "periods" (mis. ["W1", "W2", "W3"]).')
    if (!Array.isArray(raw.tasks) || raw.tasks.length === 0) {
      throw new Error('Gantt Chart memerlukan array "tasks" minimal 1 task.')
    }
    const maxP = periods.length
    const tasks = raw.tasks.map((task, idx) => {
      const start = Math.max(1, Math.min(maxP, Math.round(Number(task?.start ?? 1))))
      const end = Math.max(start, Math.min(maxP, Math.round(Number(task?.end ?? start))))
      return {
        label: String(task?.label ?? task?.name ?? `Task ${idx + 1}`).trim(),
        start,
        end,
        group: String(task?.group ?? '').trim(),
      }
    })
    return { diagramType: 'gantt', title: title || 'Gantt Chart', periods, tasks }
  }

  if (diagramType === 'journey') {
    const stages = toStringList(raw.stages)
    if (stages.length === 0) throw new Error('Customer Journey Map memerlukan array "stages".')
    if (!Array.isArray(raw.rows) || raw.rows.length === 0) {
      throw new Error('Customer Journey Map memerlukan array "rows" (mis. Actions, Touchpoints, Emotions).')
    }
    const rows = raw.rows.map((row, idx) => ({
      label: String(row?.label ?? row?.name ?? `Row ${idx + 1}`).trim(),
      cells: stages.map((_, colIdx) => String(row?.cells?.[colIdx] ?? '—').trim() || '—'),
    }))
    return { diagramType: 'journey', title: title || 'Customer Journey Map', stages, rows }
  }

  if (diagramType === 'funnel') {
    if (!Array.isArray(raw.stages) || raw.stages.length === 0) {
      throw new Error('Funnel Diagram memerlukan array "stages" minimal 1 tahap.')
    }
    const stages = raw.stages.map((st, idx) => {
      const isObj = st && typeof st === 'object'
      return {
        label: isObj ? String(st.label ?? st.name ?? `Stage ${idx + 1}`).trim() : String(st).trim(),
        value: isObj ? String(st.value ?? st.count ?? st.percent ?? '').trim() : '',
      }
    })
    return { diagramType: 'funnel', title: title || 'Funnel Diagram', stages }
  }

  return parseNodesEdges(raw, 'flowchart', 'TB')
}

function assignLayers(nodes, edges) {
  const outgoing = new Map(nodes.map(n => [n.id, []]))
  const inDegree = new Map(nodes.map(n => [n.id, 0]))
  for (const edge of edges) {
    if (!outgoing.has(edge.from) || !outgoing.has(edge.to)) continue
    outgoing.get(edge.from).push(edge.to)
    inDegree.set(edge.to, (inDegree.get(edge.to) || 0) + 1)
  }

  const rank = new Map()
  const queue = []
  for (const node of nodes) {
    if ((inDegree.get(node.id) || 0) === 0) {
      rank.set(node.id, 0)
      queue.push(node.id)
    }
  }
  if (queue.length === 0 && nodes.length > 0) {
    rank.set(nodes[0].id, 0)
    queue.push(nodes[0].id)
  }

  const maxRank = Math.max(1, nodes.length - 1)
  let head = 0
  while (head < queue.length) {
    const id = queue[head++]
    const currentRank = rank.get(id)
    for (const nextId of outgoing.get(id) || []) {
      const candidate = currentRank + 1
      if (candidate > maxRank) continue
      if (!rank.has(nextId)) {
        rank.set(nextId, candidate)
        queue.push(nextId)
      }
    }
  }

  for (const node of nodes) {
    if (!rank.has(node.id)) rank.set(node.id, 0)
  }

  const layers = []
  for (const node of nodes) {
    const r = rank.get(node.id)
    while (layers.length <= r) layers.push([])
    layers[r].push(node)
  }
  return { layers, rank }
}

function pickAnchorPair(fromEl, toEl, direction) {
  const a = getElementBounds(fromEl)
  const b = getElementBounds(toEl)
  const acx = (a.minX + a.maxX) / 2
  const acy = (a.minY + a.maxY) / 2
  const bcx = (b.minX + b.maxX) / 2
  const bcy = (b.minY + b.maxY) / 2
  const dx = bcx - acx
  const dy = bcy - acy

  if (direction === 'LR') {
    if (dx > 20) return ['e', 'w']
    if (dx < -20) return dy >= 0 ? ['s', 's'] : ['n', 'n']
    return dy >= 0 ? ['s', 'n'] : ['n', 's']
  }

  if (dy > 20) return ['s', 'n']
  if (dy < -20) return dx >= 0 ? ['e', 'e'] : ['w', 'w']
  return dx >= 0 ? ['e', 'w'] : ['w', 'e']
}

function buildPinnedArrows(edges, nodeElementsById, direction, style) {
  const arrows = []
  const labels = []
  for (const edge of edges) {
    const fromEl = nodeElementsById.get(edge.from)
    const toEl = nodeElementsById.get(edge.to)
    if (!fromEl || !toEl) continue
    const [startAnchorId, endAnchorId] = pickAnchorPair(fromEl, toEl, direction)
    const startPt = getAnchorPoint(fromEl, startAnchorId)
    const endPt = getAnchorPoint(toEl, endAnchorId)
    if (!startPt || !endPt) continue
    const arrowBase = createElement('arrow', startPt.x, startPt.y, {
      ...style,
      strokeColor: '#1e1e1e',
      strokeWidth: 2,
    }, {
      startBinding: { elementId: fromEl.id, anchorId: startAnchorId },
      endBinding: { elementId: toEl.id, anchorId: endAnchorId },
    })
    arrows.push(setLinearEndpoints(arrowBase, startPt, endPt))
    const labelEl = makeEdgeLabel(edge.label, startPt, endPt, style)
    if (labelEl) labels.push(labelEl)
  }
  return { arrows, labels }
}

function layoutLayeredGraph(spec, { direction, originX, originY, style }) {
  const titleEl = makeTitleElement(spec.title, originX, originY, 360, style)
  const contentY = titleEl ? originY + 56 : originY
  const { layers } = assignLayers(spec.nodes, spec.edges)
  const gapMain = direction === 'LR' ? 96 : 76
  const gapCross = direction === 'LR' ? 56 : 72

  const sizedById = new Map()
  for (const node of spec.nodes) {
    const preset = NODE_PRESETS[node.type] || NODE_PRESETS.process
    const draft = {
      type: preset.shape,
      x: 0,
      y: 0,
      width: preset.width,
      height: preset.height,
      fontSize: style.fontSize ?? 18,
      fontFamily: style.fontFamily ?? 'hand',
      text: node.label,
    }
    const neededHeight = getRequiredTextBoxHeight(draft, node.label, preset.width)
    sizedById.set(node.id, {
      ...node,
      preset,
      width: preset.width,
      height: Math.max(preset.height, neededHeight),
    })
  }

  const layerCrossTotals = layers.map(layer => {
    const sizes = layer.map(n => sizedById.get(n.id))
    const sum = sizes.reduce((acc, s) => acc + (direction === 'LR' ? s.height : s.width), 0)
    return sum + Math.max(0, sizes.length - 1) * gapCross
  })
  const maxCross = Math.max(...layerCrossTotals, 0)

  const nodeElementsById = new Map()
  const createdShapes = []
  let mainCursor = direction === 'LR' ? originX : contentY

  for (let layerIdx = 0; layerIdx < layers.length; layerIdx += 1) {
    const layer = layers[layerIdx]
    const crossTotal = layerCrossTotals[layerIdx]
    let crossCursor = (direction === 'LR' ? contentY : originX) + (maxCross - crossTotal) / 2
    let maxMainInLayer = 0

    for (const node of layer) {
      const sized = sizedById.get(node.id)
      const x = Math.round(direction === 'LR' ? mainCursor : crossCursor)
      const y = Math.round(direction === 'LR' ? crossCursor : mainCursor)
      const shapeEl = createElement(sized.preset.shape, x, y, {
        ...style,
        fillStyle: 'solid',
        backgroundColor: sized.backgroundColor ?? sized.preset.backgroundColor,
        strokeColor: sized.strokeColor ?? sized.preset.strokeColor,
        fontSize: style.fontSize ?? 18,
      }, {
        width: sized.width,
        height: sized.height,
        text: sized.label,
        textAlign: 'center',
        verticalAlign: 'middle',
      })
      nodeElementsById.set(node.id, shapeEl)
      createdShapes.push(shapeEl)
      crossCursor += (direction === 'LR' ? sized.height : sized.width) + gapCross
      maxMainInLayer = Math.max(maxMainInLayer, direction === 'LR' ? sized.width : sized.height)
    }
    mainCursor += maxMainInLayer + gapMain
  }

  const { arrows, labels } = buildPinnedArrows(spec.edges, nodeElementsById, direction, style)
  return syncBoundArrows([...(titleEl ? [titleEl] : []), ...createdShapes, ...arrows, ...labels])
}

function layoutTree(spec, { direction, originX, originY, style }) {
  const titleEl = makeTitleElement(spec.title, originX, originY, 360, style)
  const startY = titleEl ? originY + 56 : originY
  const nodeW = 164
  const nodeH = 64
  const gapCross = direction === 'LR' ? 28 : 40
  const gapDepth = direction === 'LR' ? 84 : 74

  function measure(node, depth = 0) {
    const draft = {
      type: 'rectangle', x: 0, y: 0, width: nodeW, height: nodeH,
      fontSize: style.fontSize ?? 18, fontFamily: style.fontFamily ?? 'hand', text: node.label,
    }
    const h = Math.max(nodeH, getRequiredTextBoxHeight(draft, node.label, nodeW))
    const children = (node.children || []).map(ch => measure(ch, depth + 1))
    const selfSpan = direction === 'LR' ? h : nodeW
    const childrenSpan = children.length === 0
      ? 0
      : children.reduce((acc, c) => acc + c.span, 0) + (children.length - 1) * gapCross
    return { node, depth, width: nodeW, height: h, children, span: Math.max(selfSpan, childrenSpan) }
  }

  const measured = measure(spec.root)
  const shapes = []
  const edges = []
  const byId = new Map()

  function place(item, crossStart, depthOffset) {
    const selfSpan = direction === 'LR' ? item.height : item.width
    const centeredCross = crossStart + (item.span - selfSpan) / 2
    const x = Math.round(direction === 'LR' ? originX + depthOffset : originX + centeredCross)
    const y = Math.round(direction === 'LR' ? startY + centeredCross : startY + depthOffset)
    const color = TREE_LEVEL_COLORS[Math.min(item.depth, TREE_LEVEL_COLORS.length - 1)]
    const el = createElement('rectangle', x, y, {
      ...style,
      fillStyle: 'solid',
      backgroundColor: color.bg,
      strokeColor: color.stroke,
      fontSize: style.fontSize ?? 18,
    }, {
      width: item.width,
      height: item.height,
      text: item.node.label,
      textAlign: 'center',
      verticalAlign: 'middle',
    })
    byId.set(item.node.id, el)
    shapes.push(el)

    let childCross = crossStart
    const nextDepth = depthOffset + (direction === 'LR' ? item.width : item.height) + gapDepth
    for (const child of item.children) {
      edges.push({ from: item.node.id, to: child.node.id, label: '' })
      place(child, childCross, nextDepth)
      childCross += child.span + gapCross
    }
  }

  place(measured, 0, 0)
  const { arrows, labels } = buildPinnedArrows(edges, byId, direction, style)
  return syncBoundArrows([...(titleEl ? [titleEl] : []), ...shapes, ...arrows, ...labels])
}

function layoutSwimlane(spec, { originX, originY, style }) {
  const titleEl = makeTitleElement(spec.title, originX, originY, 400, style)
  const startY = titleEl ? originY + 56 : originY
  const headerW = 148
  const colW = 240
  const laneMinH = 148
  const padX = 28
  const { rank } = assignLayers(spec.nodes, spec.edges)

  // Group nodes by (lane, rank) to stack any collisions within the same lane+column cleanly
  const maxRank = Math.max(0, ...spec.nodes.map(n => rank.get(n.id) || 0))
  const trackW = Math.max(colW * (maxRank + 1) + padX * 2, 560)

  const laneBuckets = new Map(spec.lanes.map(l => [l.id, new Map()]))
  for (const node of spec.nodes) {
    const col = rank.get(node.id) || 0
    const colMap = laneBuckets.get(node.lane)
    if (!colMap.has(col)) colMap.set(col, [])
    colMap.get(col).push(node)
  }

  const laneColors = ['#edf2ff', '#f3f0ff', '#ebfbee', '#fff9db', '#fff4e6']
  const laneBgElements = []
  const nodeShapes = []
  const byId = new Map()
  let yCursor = startY

  spec.lanes.forEach((lane, laneIdx) => {
    const colMap = laneBuckets.get(lane.id)
    let maxStack = 1
    for (const list of colMap.values()) maxStack = Math.max(maxStack, list.length)
    const laneH = Math.max(laneMinH, maxStack * 116 + 36)
    const laneTint = laneColors[laneIdx % laneColors.length]

    // Lane header & track body
    laneBgElements.push(
      createElement('rectangle', originX, yCursor, {
        ...style,
        fillStyle: 'solid',
        backgroundColor: '#e9ecef',
        strokeColor: '#495057',
        roundness: 'sharp',
        fontSize: 18,
      }, { width: headerW, height: laneH, text: lane.label, textAlign: 'center', verticalAlign: 'middle' }),
      createElement('rectangle', originX + headerW, yCursor, {
        ...style,
        fillStyle: 'solid',
        backgroundColor: laneTint,
        strokeColor: '#adb5bd',
        roundness: 'sharp',
        roughness: 0.5,
      }, { width: trackW, height: laneH }),
    )

    for (const [col, nodesInCell] of colMap.entries()) {
      const slotH = laneH / nodesInCell.length
      nodesInCell.forEach((node, idx) => {
        const preset = NODE_PRESETS[node.type] || NODE_PRESETS.process
        const w = Math.min(preset.width, colW - 48)
        const draft = { type: preset.shape, x: 0, y: 0, width: w, height: preset.height, fontSize: 16, fontFamily: style.fontFamily ?? 'hand', text: node.label }
        const h = Math.max(preset.height - 6, getRequiredTextBoxHeight(draft, node.label, w))
        const nx = Math.round(originX + headerW + padX + col * colW + (colW - w) / 2)
        const ny = Math.round(yCursor + idx * slotH + (slotH - h) / 2)
        const el = createElement(preset.shape, nx, ny, {
          ...style,
          fillStyle: 'solid',
          backgroundColor: node.backgroundColor ?? preset.backgroundColor,
          strokeColor: node.strokeColor ?? preset.strokeColor,
          fontSize: 16,
        }, { width: w, height: h, text: node.label, textAlign: 'center', verticalAlign: 'middle' })
        byId.set(node.id, el)
        nodeShapes.push(el)
      })
    }

    yCursor += laneH
  })

  const { arrows, labels } = buildPinnedArrows(spec.edges, byId, 'LR', style)
  return syncBoundArrows([...(titleEl ? [titleEl] : []), ...laneBgElements, ...nodeShapes, ...arrows, ...labels])
}

function layout2x2Matrix({ title, quadrants, axisTop, axisLeft, originX, originY, style }) {
  const hasAxes = Boolean(axisTop || axisLeft)
  const leftOffset = hasAxes ? 120 : 0
  const topAxisH = hasAxes ? 40 : 0
  const colW = 300
  const headerH = 44
  const gap = 16
  const titleEl = makeTitleElement(title, originX + leftOffset, originY, colW * 2 + gap, style)
  const gridX = originX + leftOffset
  const gridY = (titleEl ? originY + 56 : originY) + topAxisH

  const bodyTexts = quadrants.map(q => formatBulletList(q.items))
  const bodyHeights = bodyTexts.map(text => Math.max(150, getRequiredTextBoxHeight(
    { type: 'rectangle', x: 0, y: 0, width: colW, height: 150, fontSize: 16, fontFamily: style.fontFamily ?? 'hand', text },
    text,
    colW,
  )))
  const row0H = Math.max(bodyHeights[0], bodyHeights[1])
  const row1H = Math.max(bodyHeights[2], bodyHeights[3])

  const elements = []
  if (titleEl) elements.push(titleEl)

  if (axisTop) {
    elements.push(
      createElement('text', gridX, gridY - topAxisH, { ...style, fontSize: 16, textAlign: 'center', verticalAlign: 'middle' }, { width: colW, height: 32, text: axisTop[0] }),
      createElement('text', gridX + colW + gap, gridY - topAxisH, { ...style, fontSize: 16, textAlign: 'center', verticalAlign: 'middle' }, { width: colW, height: 32, text: axisTop[1] }),
    )
  }
  if (axisLeft) {
    elements.push(
      createElement('text', originX, gridY, { ...style, fontSize: 15, textAlign: 'center', verticalAlign: 'middle' }, { width: leftOffset - 12, height: headerH + row0H, text: axisLeft[0] }),
      createElement('text', originX, gridY + headerH + row0H + gap, { ...style, fontSize: 15, textAlign: 'center', verticalAlign: 'middle' }, { width: leftOffset - 12, height: headerH + row1H, text: axisLeft[1] }),
    )
  }

  quadrants.forEach((q, idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const bodyH = row === 0 ? row0H : row1H
    const x = gridX + col * (colW + gap)
    const y = gridY + (row === 0 ? 0 : headerH + row0H + gap)
    elements.push(
      createElement('rectangle', x, y, {
        ...style, fillStyle: 'solid', backgroundColor: q.headerBg, strokeColor: q.stroke, roundness: 'sharp', fontSize: 18,
      }, { width: colW, height: headerH, text: q.label, textAlign: 'center', verticalAlign: 'middle' }),
      createElement('rectangle', x, y + headerH, {
        ...style, fillStyle: 'solid', backgroundColor: q.bodyBg, strokeColor: q.stroke, roundness: 'sharp', fontSize: 16,
      }, { width: colW, height: bodyH, text: bodyTexts[idx], textAlign: 'left', verticalAlign: 'top' }),
    )
  })

  return elements
}

function layoutGantt(spec, { originX, originY, style }) {
  const labelW = 220
  const periodW = 92
  const headerH = 44
  const rowH = 52
  const totalW = labelW + spec.periods.length * periodW
  const titleEl = makeTitleElement(spec.title, originX, originY, totalW, style)
  const startY = titleEl ? originY + 56 : originY
  const elements = titleEl ? [titleEl] : []

  // Header row
  elements.push(
    createElement('rectangle', originX, startY, {
      ...style, fillStyle: 'solid', backgroundColor: '#e9ecef', strokeColor: '#495057', roundness: 'sharp', fontSize: 16,
    }, { width: labelW, height: headerH, text: 'Task', textAlign: 'left', verticalAlign: 'middle' }),
  )
  spec.periods.forEach((period, i) => {
    elements.push(
      createElement('rectangle', originX + labelW + i * periodW, startY, {
        ...style, fillStyle: 'solid', backgroundColor: '#e9ecef', strokeColor: '#495057', roundness: 'sharp', fontSize: 15,
      }, { width: periodW, height: headerH, text: period, textAlign: 'center', verticalAlign: 'middle' }),
    )
  })

  // Task rows + Gantt bars
  const groupColorMap = new Map()
  let groupSeq = 0
  spec.tasks.forEach((task, rowIdx) => {
    const y = startY + headerH + rowIdx * rowH
    const rowBg = rowIdx % 2 === 0 ? '#ffffff' : '#f8f9fa'
    elements.push(
      createElement('rectangle', originX, y, {
        ...style, fillStyle: 'solid', backgroundColor: rowBg, strokeColor: '#ced4da', roundness: 'sharp', roughness: 0.5, fontSize: 15,
      }, { width: labelW, height: rowH, text: task.label, textAlign: 'left', verticalAlign: 'middle' }),
      createElement('rectangle', originX + labelW, y, {
        ...style, fillStyle: 'solid', backgroundColor: rowBg, strokeColor: '#ced4da', roundness: 'sharp', roughness: 0.5,
      }, { width: spec.periods.length * periodW, height: rowH }),
    )

    const colorKey = task.group || `row-${rowIdx}`
    if (!groupColorMap.has(colorKey)) {
      groupColorMap.set(colorKey, GANTT_BAR_COLORS[groupSeq++ % GANTT_BAR_COLORS.length])
    }
    const barColor = groupColorMap.get(colorKey)
    const barX = originX + labelW + (task.start - 1) * periodW + 6
    const barW = Math.max(28, (task.end - task.start + 1) * periodW - 12)
    elements.push(
      createElement('rectangle', barX, y + 10, {
        ...style, fillStyle: 'solid', backgroundColor: barColor.bg, strokeColor: barColor.stroke, roundness: 'round', fontSize: 14,
      }, { width: barW, height: rowH - 20, text: task.group || `${spec.periods[task.start - 1]}–${spec.periods[task.end - 1]}`, textAlign: 'center', verticalAlign: 'middle' }),
    )
  })

  return elements
}

function layoutJourney(spec, { originX, originY, style }) {
  const rowHeaderW = 148
  const colW = 196
  const stageHeaderH = 50
  const totalW = rowHeaderW + spec.stages.length * colW
  const titleEl = makeTitleElement(spec.title, originX, originY, totalW, style)
  const startY = titleEl ? originY + 56 : originY
  const elements = titleEl ? [titleEl] : []

  const stagePalette = [
    { bg: '#d0bfff', stroke: '#7048e8' },
    { bg: '#a5d8ff', stroke: '#1971c2' },
    { bg: '#b2f2bb', stroke: '#2f9e44' },
    { bg: '#ffec99', stroke: '#f08c00' },
    { bg: '#ffc9c9', stroke: '#e03131' },
  ]

  // Top-left corner + Stage headers
  elements.push(
    createElement('rectangle', originX, startY, {
      ...style, fillStyle: 'solid', backgroundColor: '#e9ecef', strokeColor: '#495057', roundness: 'sharp', fontSize: 16,
    }, { width: rowHeaderW, height: stageHeaderH, text: 'Stage', textAlign: 'center', verticalAlign: 'middle' }),
  )
  spec.stages.forEach((stage, colIdx) => {
    const c = stagePalette[colIdx % stagePalette.length]
    elements.push(
      createElement('rectangle', originX + rowHeaderW + colIdx * colW, startY, {
        ...style, fillStyle: 'solid', backgroundColor: c.bg, strokeColor: c.stroke, roundness: 'sharp', fontSize: 17,
      }, { width: colW, height: stageHeaderH, text: stage, textAlign: 'center', verticalAlign: 'middle' }),
    )
  })

  // Dimension rows
  let yCursor = startY + stageHeaderH
  spec.rows.forEach((row, rowIdx) => {
    const neededHeights = row.cells.map(cell => getRequiredTextBoxHeight(
      { type: 'rectangle', x: 0, y: 0, width: colW, height: 84, fontSize: 15, fontFamily: style.fontFamily ?? 'hand', text: cell },
      cell,
      colW,
    ))
    const rowH = Math.max(84, ...neededHeights)
    const rowBg = rowIdx % 2 === 0 ? '#ffffff' : '#f8f9fa'

    elements.push(
      createElement('rectangle', originX, yCursor, {
        ...style, fillStyle: 'solid', backgroundColor: '#edf2ff', strokeColor: '#495057', roundness: 'sharp', fontSize: 15,
      }, { width: rowHeaderW, height: rowH, text: row.label, textAlign: 'center', verticalAlign: 'middle' }),
    )
    row.cells.forEach((cell, colIdx) => {
      elements.push(
        createElement('rectangle', originX + rowHeaderW + colIdx * colW, yCursor, {
          ...style, fillStyle: 'solid', backgroundColor: rowBg, strokeColor: '#adb5bd', roundness: 'sharp', roughness: 0.6, fontSize: 15,
        }, { width: colW, height: rowH, text: cell, textAlign: 'center', verticalAlign: 'middle' }),
      )
    })
    yCursor += rowH
  })

  return elements
}

function layoutFunnel(spec, { originX, originY, style }) {
  const maxW = 520
  const minW = 190
  const tierH = 74
  const gap = 22
  const titleEl = makeTitleElement(spec.title, originX, originY, maxW, style)
  const startY = titleEl ? originY + 56 : originY
  const count = spec.stages.length

  const shapes = []
  const edges = []
  const byId = new Map()

  spec.stages.forEach((stage, idx) => {
    const ratio = count === 1 ? 0 : idx / (count - 1)
    const w = Math.round(maxW - ratio * (maxW - minW))
    const x = Math.round(originX + (maxW - w) / 2)
    const y = startY + idx * (tierH + gap)
    const color = FUNNEL_COLORS[idx % FUNNEL_COLORS.length]
    const label = stage.value ? `${stage.label}\n${stage.value}` : stage.label
    const h = Math.max(tierH, getRequiredTextBoxHeight(
      { type: 'trapezoid', x, y, width: w, height: tierH, fontSize: 17, fontFamily: style.fontFamily ?? 'hand', text: label },
      label,
      w,
    ))
    const id = `funnel-${idx + 1}`
    const el = createElement('trapezoid', x, y, {
      ...style, fillStyle: 'solid', backgroundColor: color.bg, strokeColor: color.stroke, fontSize: 17,
    }, { width: w, height: h, text: label, textAlign: 'center', verticalAlign: 'middle' })
    byId.set(id, el)
    shapes.push(el)
    if (idx > 0) edges.push({ from: `funnel-${idx}`, to: id, label: '' })
  })

  const { arrows } = buildPinnedArrows(edges, byId, 'TB', style)
  return syncBoundArrows([...(titleEl ? [titleEl] : []), ...shapes, ...arrows])
}

export function generateFlowElements(flowSpec, {
  direction = flowSpec.direction || 'TB',
  originX = 80,
  originY = 80,
  style = DEFAULT_STYLE,
} = {}) {
  switch (flowSpec.diagramType) {
    case 'tree':
      return layoutTree(flowSpec, { direction, originX, originY, style })
    case 'swimlane':
      return layoutSwimlane(flowSpec, { originX, originY, style })
    case 'swot':
      return layout2x2Matrix({
        title: flowSpec.title,
        quadrants: [
          { label: 'Strengths', items: flowSpec.strengths, headerBg: '#b2f2bb', bodyBg: '#ebfbee', stroke: '#2f9e44' },
          { label: 'Weaknesses', items: flowSpec.weaknesses, headerBg: '#ffc9c9', bodyBg: '#fff5f5', stroke: '#e03131' },
          { label: 'Opportunities', items: flowSpec.opportunities, headerBg: '#a5d8ff', bodyBg: '#e7f5ff', stroke: '#1971c2' },
          { label: 'Threats', items: flowSpec.threats, headerBg: '#ffec99', bodyBg: '#fff9db', stroke: '#f08c00' },
        ],
        originX,
        originY,
        style,
      })
    case 'eisenhower':
      return layout2x2Matrix({
        title: flowSpec.title,
        axisTop: ['URGENT', 'NOT URGENT'],
        axisLeft: ['IMPORTANT', 'NOT\nIMPORTANT'],
        quadrants: [
          { label: 'Do First', items: flowSpec.doFirst, headerBg: '#ffc9c9', bodyBg: '#fff5f5', stroke: '#e03131' },
          { label: 'Schedule', items: flowSpec.schedule, headerBg: '#a5d8ff', bodyBg: '#e7f5ff', stroke: '#1971c2' },
          { label: 'Delegate', items: flowSpec.delegate, headerBg: '#ffec99', bodyBg: '#fff9db', stroke: '#f08c00' },
          { label: 'Eliminate', items: flowSpec.eliminate, headerBg: '#e9ecef', bodyBg: '#f8f9fa', stroke: '#495057' },
        ],
        originX,
        originY,
        style,
      })
    case 'gantt':
      return layoutGantt(flowSpec, { originX, originY, style })
    case 'journey':
      return layoutJourney(flowSpec, { originX, originY, style })
    case 'funnel':
      return layoutFunnel(flowSpec, { originX, originY, style })
    case 'workflow':
    case 'flowchart':
    default:
      return layoutLayeredGraph(flowSpec, { direction, originX, originY, style })
  }
}
