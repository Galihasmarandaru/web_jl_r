import React, { useEffect, useRef, useState } from 'react'
import { DIAGRAM_BLOCKS, PALETTE_MIME } from '../engine/diagramBlocks.js'
import { DIAGRAM_EXAMPLES, DIAGRAM_TYPES, parseFlowJson } from '../engine/flowFromJson.js'

function BlockIcon({ id, accent, stroke }) {
  switch (id) {
    case 'pill':
      return (
        <svg viewBox="0 0 28 20" className="h-5 w-7" aria-hidden="true">
          <rect x="2" y="4" width="24" height="12" rx="6" fill={accent} stroke={stroke} strokeWidth="1.7" />
        </svg>
      )
    case 'parallelogram':
      return (
        <svg viewBox="0 0 28 20" className="h-5 w-7" aria-hidden="true">
          <polygon points="7,4 26,4 21,16 2,16" fill={accent} stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      )
    case 'trapezoid':
      return (
        <svg viewBox="0 0 28 20" className="h-5 w-7" aria-hidden="true">
          <polygon points="2,4 26,4 22,16 6,16" fill={accent} stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      )
    case 'sticky':
      return (
        <svg viewBox="0 0 28 20" className="h-5 w-7" aria-hidden="true">
          <path d="M5 2h18v11l-5 5H5z" fill={accent} stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M18 18v-5h5" fill="none" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )
    case 'workflow-stage':
      return (
        <svg viewBox="0 0 28 20" className="h-5 w-7" aria-hidden="true">
          <rect x="2" y="4" width="24" height="12" rx="3" fill={accent} stroke={stroke} strokeWidth="1.7" />
          <path d="M7 9h14M10 12.5h8" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case 'swimlane-row':
      return (
        <svg viewBox="0 0 28 20" className="h-5 w-7" aria-hidden="true">
          <rect x="2" y="4" width="7" height="12" fill="#e9ecef" stroke={stroke} strokeWidth="1.5" />
          <rect x="9" y="4" width="17" height="12" fill={accent} stroke={stroke} strokeWidth="1.5" />
        </svg>
      )
    case 'matrix-card':
      return (
        <svg viewBox="0 0 28 20" className="h-5 w-7" aria-hidden="true">
          <rect x="3" y="2.5" width="22" height="5" fill="#b2f2bb" stroke={stroke} strokeWidth="1.5" />
          <rect x="3" y="7.5" width="22" height="10" fill={accent} stroke={stroke} strokeWidth="1.5" />
        </svg>
      )
    case 'gantt-bar':
      return (
        <svg viewBox="0 0 28 20" className="h-5 w-7" aria-hidden="true">
          <rect x="2" y="6.5" width="24" height="7" rx="3.5" fill={accent} stroke={stroke} strokeWidth="1.7" />
        </svg>
      )
    case 'journey-card':
      return (
        <svg viewBox="0 0 28 20" className="h-5 w-7" aria-hidden="true">
          <rect x="4" y="2.5" width="20" height="5" fill="#ffec99" stroke={stroke} strokeWidth="1.5" />
          <rect x="4" y="7.5" width="20" height="10" fill="#ffffff" stroke="#adb5bd" strokeWidth="1.5" />
        </svg>
      )
    default:
      return null
  }
}

export function DiagramPalette({ dark, onInsertBlock, onInsertTemplate }) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('blocks')
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const island = dark
    ? 'bg-[#1e1e26]/95 border-[#32323e] text-[#e9ecef]'
    : 'bg-white/95 border-[#e5e7eb] text-[#1e1e1e]'
  const hover = dark ? 'hover:bg-[#2c2c38]' : 'hover:bg-[#f1f3f5]'
  const muted = dark ? 'text-[#9ca3af]' : 'text-[#6b7280]'
  const cardBorder = dark ? 'border-[#32323e]' : 'border-[#e5e7eb]'

  function handleDragStart(event, block) {
    event.dataTransfer.setData(PALETTE_MIME, block.id)
    event.dataTransfer.setData('text/plain', block.label)
    event.dataTransfer.effectAllowed = 'copy'
  }

  return (
    <div ref={panelRef} className="pointer-events-none absolute bottom-3 left-3 z-20 flex flex-col items-start gap-2">
      {open && (
        <div
          role="dialog"
          aria-label="Diagram shapes and templates"
          className={`pointer-events-auto w-76 rounded-2xl border p-2.5 shadow-xl backdrop-blur ${island}`}
        >
          <div className="mb-2 flex items-center gap-1 rounded-lg bg-current/5 p-0.5">
            {[
              ['blocks', 'Shapes & Blocks'],
              ['templates', '9 Templates'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`h-7 flex-1 cursor-pointer rounded-md border-0 text-xs font-semibold transition-colors ${
                  tab === id
                    ? 'bg-primary text-primary-foreground'
                    : `bg-transparent text-inherit ${hover}`
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'blocks' ? (
            <>
              <div className="grid grid-cols-3 gap-1.5">
                {DIAGRAM_BLOCKS.map(block => (
                  <button
                    key={block.id}
                    type="button"
                    draggable
                    onDragStart={event => handleDragStart(event, block)}
                    onClick={() => onInsertBlock(block.id)}
                    title={`${block.label} (${block.hint}) — Click or drag onto canvas`}
                    className={`flex cursor-grab flex-col items-center gap-1 rounded-lg border bg-transparent p-2 text-center text-inherit active:cursor-grabbing ${cardBorder} ${hover}`}
                  >
                    <BlockIcon id={block.id} accent={block.accent} stroke={block.stroke} />
                    <span className="w-full truncate text-[11px] font-medium leading-tight">{block.label}</span>
                  </button>
                ))}
              </div>
              <p className={`mt-2 mb-0 text-center text-[10px] ${muted}`}>
                Click to place at center or drag onto canvas
              </p>
            </>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {DIAGRAM_TYPES.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    const spec = parseFlowJson(JSON.parse(DIAGRAM_EXAMPLES[item.id]))
                    onInsertTemplate(spec)
                    setOpen(false)
                  }}
                  title={`Insert ${item.label} starter template`}
                  className={`flex h-14 cursor-pointer flex-col items-center justify-center rounded-lg border bg-transparent px-1.5 text-center text-[11px] font-medium text-inherit ${cardBorder} ${hover}`}
                >
                  <span className="leading-snug">{item.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        title="Insert diagram shapes, blocks, and 9 starter templates"
        className={`pointer-events-auto flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold shadow-md backdrop-blur ${island} ${hover}`}
      >
        <svg viewBox="0 0 18 18" className="h-3.5 w-3.5 text-primary" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="2" y="2" width="6" height="6" rx="1.5" />
          <polygon points="13,2 16.5,5.5 13,9 9.5,5.5" />
          <rect x="2" y="10.5" width="14" height="5.5" rx="2.75" />
        </svg>
        <span>Shapes & Templates</span>
        <span aria-hidden="true" className="text-[10px] opacity-60">{open ? '▾' : '▸'}</span>
      </button>
    </div>
  )
}
