import React, { useRef, useState } from 'react'
import { DIAGRAM_EXAMPLES, DIAGRAM_TYPES, parseFlowJson } from '../engine/flowFromJson.js'

export function FlowJsonDialog({
  open,
  dark,
  hasExistingElements,
  initialFile = null,
  onGenerate,
  onClose,
}) {
  const [text, setText] = useState(initialFile?.content || '')
  const [exampleType, setExampleType] = useState(
    initialFile?.diagramType && DIAGRAM_EXAMPLES[initialFile.diagramType] ? initialFile.diagramType : 'flowchart',
  )
  const [direction, setDirection] = useState(() => {
    if (initialFile?.content) {
      try {
        const parsed = JSON.parse(initialFile.content)
        if (parsed?.direction) return String(parsed.direction).toUpperCase() === 'LR' ? 'LR' : 'TB'
        if (parsed?.diagramType === 'workflow') return 'LR'
      } catch {
        // fallback below
      }
    }
    return 'TB'
  })
  const [replaceCanvas, setReplaceCanvas] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  if (!open) return null

  const surface = dark
    ? 'bg-[#1e1e26] border-[#32323e] text-[#f1f3f5]'
    : 'bg-white border-[#e5e7eb] text-[#1e1e1e]'
  const muted = dark ? 'text-[#9ca3af]' : 'text-[#6b7280]'
  const inputBg = dark
    ? 'bg-[#121216] border-[#343440] text-[#f1f3f5]'
    : 'bg-[#f9fafb] border-[#d1d5db] text-[#1e1e1e]'

  async function handleCopyJson() {
    const value = text.trim()
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setError('Gagal menyalin ke clipboard.')
    }
  }

  async function handleFileSelect(file) {
    try {
      const content = await file.text()
      setText(content)
      setError('')
      const parsed = JSON.parse(content)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.direction) {
        setDirection(String(parsed.direction).toUpperCase() === 'LR' ? 'LR' : 'TB')
      }
    } catch {
      setError('File bukan JSON yang valid.')
    }
  }

  function handleLoadExample(typeId) {
    setExampleType(typeId)
    const sample = DIAGRAM_EXAMPLES[typeId] || DIAGRAM_EXAMPLES.flowchart
    setText(sample)
    setDirection(typeId === 'workflow' ? 'LR' : 'TB')
    setError('')
  }

  function handleSubmit() {
    const trimmed = text.trim()
    if (!trimmed) {
      setError('Tempel JSON atau pilih file .json terlebih dahulu.')
      return
    }
    try {
      const raw = JSON.parse(trimmed)
      const spec = parseFlowJson(raw)
      setError('')
      const effectiveDirection = raw && typeof raw === 'object' && !Array.isArray(raw) && raw.direction
        ? spec.direction
        : (spec.diagramType === 'workflow' && !text.includes('"direction"') ? 'LR' : direction)
      onGenerate(spec, { direction: effectiveDirection, replaceCanvas })
      onClose()
    } catch (err) {
      setError(err?.message || 'JSON tidak valid.')
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Generate diagram from JSON"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
    >
      <div
        onClick={event => event.stopPropagation()}
        className={`w-full max-w-xl rounded-2xl border p-5 shadow-2xl ${surface}`}
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="m-0 text-base font-semibold">
              {initialFile ? initialFile.filename : 'Load JSON → Diagram'}
            </h2>
            <p className={`m-0 text-xs ${muted}`}>
              {initialFile
                ? `${initialFile.title} (${initialFile.diagramType})${initialFile.createdAt ? ` · ${new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(initialFile.createdAt)).replace('.', ':')}` : ''}`
                : 'Flowchart, Workflow, Tree, Swimlane, SWOT, Eisenhower, Gantt, Journey Map, Funnel.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-lg text-inherit opacity-70 hover:opacity-100"
          >
            ×
          </button>
        </div>

        <div className="mb-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-7 cursor-pointer rounded-md border border-current/20 bg-transparent px-2.5 text-xs font-medium text-inherit hover:bg-current/5"
          >
            Upload .json
          </button>

          <select
            aria-label="Choose example diagram"
            value={exampleType}
            onChange={event => handleLoadExample(event.target.value)}
            className={`h-7 cursor-pointer rounded-md border px-2 text-xs outline-none ${inputBg}`}
          >
            {DIAGRAM_TYPES.map(item => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => handleLoadExample(exampleType)}
            className="h-7 cursor-pointer rounded-md border border-primary/50 bg-primary/10 px-2.5 text-xs font-medium text-primary hover:bg-primary/20"
          >
            Load Example
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={event => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) void handleFileSelect(file)
            }}
          />

          <div className="ml-auto flex items-center gap-1">
            {[
              ['TB', 'Top ↓'],
              ['LR', 'Left →'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setDirection(val)}
                className={`h-7 cursor-pointer rounded-md border px-2 text-xs font-medium ${
                  direction === val
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-current/20 bg-transparent text-inherit'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          value={text}
          onChange={event => {
            setText(event.target.value)
            if (error) setError('')
          }}
          rows={12}
          spellCheck={false}
          placeholder={'Tempel JSON diagram di sini atau klik "Upload .json" / "Load Example"...'}
          className={`font-mono-code w-full resize-y rounded-xl border p-3 text-xs leading-relaxed outline-none focus:border-primary ${inputBg}`}
        />

        {error && (
          <p role="alert" className="mt-2 mb-0 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-500">
            {error}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-3">
          {hasExistingElements ? (
            <label className="flex cursor-pointer items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={replaceCanvas}
                onChange={event => setReplaceCanvas(event.target.checked)}
                className="h-3.5 w-3.5 accent-primary"
              />
              <span>Ganti isi kanvas aktif</span>
            </label>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!text.trim()}
              onClick={handleCopyJson}
              className="h-8 cursor-pointer rounded-lg border border-primary/50 bg-primary/10 px-3 text-xs font-semibold text-primary hover:bg-primary/20 disabled:cursor-default disabled:opacity-40"
            >
              {copied ? 'Copied!' : 'Copy JSON'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-8 cursor-pointer rounded-lg border border-current/20 bg-transparent px-3 text-xs font-medium text-inherit hover:bg-current/5"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="h-8 cursor-pointer rounded-lg border-0 bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Generate Diagram
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
