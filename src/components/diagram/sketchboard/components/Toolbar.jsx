import React from 'react'
import { TOOLS } from '../engine/constants.js'

function ToolIcon({ id }) {
  switch (id) {
    case 'select':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M4.5 3.5 15 10l-4.8 1.2L8.5 16 4.5 3.5Z" strokeLinejoin="round" />
        </svg>
      )
    case 'hand':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M7.5 10V4.8a1 1 0 1 1 2 0V9m0-4.8a1 1 0 1 1 2 0V9m0-3.5a1 1 0 1 1 2 0V10m0-2.8a1 1 0 1 1 2 0V12a4.5 4.5 0 0 1-4.5 4.5H9.2a4.2 4.2 0 0 1-3.3-1.6L3.6 11.8a1.1 1.1 0 0 1 1.6-1.4L7.5 12" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'rectangle':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="3.5" y="4.5" width="13" height="11" rx="2" />
        </svg>
      )
    case 'diamond':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <polygon points="10,3 17,10 10,17 3,10" strokeLinejoin="round" />
        </svg>
      )
    case 'ellipse':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <ellipse cx="10" cy="10" rx="6.5" ry="5.5" />
        </svg>
      )
    case 'arrow':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M4 15 15.5 4.5m0 0H9.5m6 0v6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'line':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M4 15.5 16 4.5" strokeLinecap="round" />
        </svg>
      )
    case 'freedraw':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M4 15.5 5.3 11.4 13.6 3.2a1.4 1.4 0 0 1 2 0l1.2 1.2a1.4 1.4 0 0 1 0 2l-8.3 8.2L4 15.5Z" strokeLinejoin="round" />
        </svg>
      )
    case 'text':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4.5 5.5V4h11v1.5M10 4v12m-2.5 0h5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'eraser':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="m11.5 4 5 5-6.8 6.8H5.8L3.5 13.5 11.5 4ZM8.5 7l5 5" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      )
    default:
      return null
  }
}

export function Toolbar({
  tool,
  dark,
  showGrid,
  onSelectTool,
  onToggleGrid,
  onToggleDark,
  onOpenFlowJson,
  onClearCanvas,
}) {
  const island = dark
    ? 'bg-[#1e1e26]/95 border-[#32323e] text-[#e9ecef]'
    : 'bg-white/95 border-[#e5e7eb] text-[#1e1e1e]'
  const hover = dark ? 'hover:bg-[#2c2c38]' : 'hover:bg-[#f1f3f5]'

  return (
    <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex items-center justify-between gap-2">
      <div className="hidden w-32 md:block" />

      {/* Center tool island */}
      <div
        role="toolbar"
        aria-label="Drawing tools"
        className={`pointer-events-auto mx-auto flex items-center gap-0.5 overflow-x-auto rounded-xl border p-1 shadow-md backdrop-blur ${island}`}
      >
        {TOOLS.map(item => {
          const active = tool === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTool(item.id)}
              title={`${item.label} (${item.shortcut})`}
              aria-pressed={active}
              className={`relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 transition-colors ${
                active
                  ? 'bg-primary text-primary-foreground'
                  : `bg-transparent text-inherit ${hover}`
              }`}
            >
              <ToolIcon id={item.id} />
              <span className={`pointer-events-none absolute right-1 bottom-0.5 text-[9px] leading-none ${active ? 'text-primary-foreground/80' : 'opacity-45'}`}>
                {item.digit || item.shortcut}
              </span>
            </button>
          )
        })}
      </div>

      {/* Top-right utility actions */}
      <div className={`pointer-events-auto flex shrink-0 items-center gap-1 rounded-xl border p-1 shadow-md backdrop-blur ${island}`}>
        <button
          type="button"
          onClick={onToggleGrid}
          title={showGrid ? 'Hide dot grid' : 'Show dot grid'}
          aria-pressed={showGrid}
          className={`flex h-8 cursor-pointer items-center justify-center rounded-lg border-0 px-2 text-xs font-medium ${
            showGrid ? 'bg-primary/15 text-primary' : `bg-transparent text-inherit ${hover}`
          }`}
        >
          Grid
        </button>
        <button
          type="button"
          onClick={onToggleDark}
          title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-sm text-inherit ${hover}`}
        >
          {dark ? '☀' : '☾'}
        </button>
        <button
          type="button"
          onClick={onClearCanvas}
          title="Clear active canvas"
          className={`flex h-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent px-2 text-xs font-medium text-inherit ${hover}`}
        >
          Clear
        </button>
        <button
          type="button"
          onClick={onOpenFlowJson}
          title="Generate diagram from JSON (Flow, Tree, Swimlane, SWOT, Eisenhower, Gantt, Journey, Funnel)"
          className="flex h-8 cursor-pointer items-center justify-center rounded-lg border border-primary/45 bg-primary/10 px-2.5 text-xs font-semibold text-primary hover:bg-primary/20"
        >
          JSON Diagram
        </button>
      </div>
    </div>
  )
}
