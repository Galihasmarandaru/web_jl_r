import React from 'react'
import { FILL_COLORS, STROKE_COLORS } from '../engine/constants.js'
import { isShapeWithLabel } from '../engine/elements.js'

const DRAW_TOOLS = new Set(['rectangle', 'diamond', 'ellipse', 'arrow', 'line', 'freedraw', 'text'])

function AlignIcon({ kind }) {
  switch (kind) {
    case 'left':
      return (
        <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <path d="M3 4.5h12M3 9h8M3 13.5h10" />
        </svg>
      )
    case 'center':
      return (
        <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <path d="M3 4.5h12M5 9h8M4 13.5h10" />
        </svg>
      )
    case 'right':
      return (
        <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <path d="M3 4.5h12M7 9h8M5 13.5h10" />
        </svg>
      )
    case 'top':
      return (
        <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 3.5h11M9 14.5v-8m-2.5 2.5L9 6.5l2.5 2.5" />
        </svg>
      )
    case 'middle':
      return (
        <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 9h11M9 3v3.5m0 5V15m-2-10 2 2 2-2m-4 8 2-2 2 2" />
        </svg>
      )
    case 'bottom':
      return (
        <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 14.5h11M9 3.5v8M6.5 9 9 11.5 11.5 9" />
        </svg>
      )
    default:
      return null
  }
}

export function Inspector({
  tool,
  style,
  selectedElements,
  dark,
  onChangeStyle,
  onPreviewStyle,
  onCommitPreview,
}) {
  const hasSelection = selectedElements.length > 0
  if (!hasSelection && !DRAW_TOOLS.has(tool)) return null

  const activeValues = hasSelection ? selectedElements[0] : style
  const showFill = hasSelection
    ? selectedElements.some(el => isShapeWithLabel(el.type))
    : isShapeWithLabel(tool)
  const showRoundness = hasSelection
    ? selectedElements.some(el => el.type === 'rectangle')
    : tool === 'rectangle'
  const showFont = hasSelection
    ? selectedElements.some(el => el.type === 'text' || isShapeWithLabel(el.type))
    : tool === 'text' || isShapeWithLabel(tool)
  const showStrokeDetails = hasSelection
    ? selectedElements.some(el => el.type !== 'text')
    : tool !== 'text'
  const showRoughness = hasSelection
    ? selectedElements.some(el => el.type !== 'text' && el.type !== 'freedraw')
    : tool !== 'text' && tool !== 'freedraw'
  const currentAlign = activeValues.textAlign ?? 'center'
  const currentVerticalAlign = activeValues.verticalAlign ?? 'middle'

  const surface = dark
    ? 'bg-[#1e1e26]/95 border-[#32323e] text-[#e9ecef]'
    : 'bg-white/95 border-[#e5e7eb] text-[#1e1e1e]'
  const labelClass = dark ? 'text-[#9ca3af]' : 'text-[#6b7280]'
  const pillBase = dark
    ? 'border-[#343440] hover:bg-[#2c2c38]'
    : 'border-[#e5e7eb] hover:bg-[#f1f3f5]'
  const pillActive = 'border-primary bg-primary/15 text-primary'

  function optionButton(active, label, onClick) {
    return (
      <button
        key={label}
        type="button"
        onClick={onClick}
        className={`h-7 flex-1 cursor-pointer rounded-md border text-[11px] font-medium transition-colors ${
          active ? pillActive : `bg-transparent text-inherit ${pillBase}`
        }`}
      >
        {label}
      </button>
    )
  }

  return (
    <aside
      aria-label="Properties inspector"
      className={`pointer-events-auto absolute top-16 left-3 z-20 max-h-[calc(100%-6rem)] w-52 space-y-3 overflow-y-auto rounded-xl border p-3 shadow-lg backdrop-blur ${surface}`}
    >
      {/* Stroke color */}
      <div>
        <div className={`mb-1.5 text-[10px] font-semibold tracking-wide uppercase ${labelClass}`}>
          Stroke
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {STROKE_COLORS.map(color => (
            <button
              key={color}
              type="button"
              onClick={() => onChangeStyle({ strokeColor: color })}
              aria-label={`Stroke ${color}`}
              style={{ backgroundColor: color }}
              className={`h-5 w-5 cursor-pointer rounded-md border ${
                activeValues.strokeColor === color
                  ? 'ring-2 ring-primary ring-offset-1 border-white'
                  : 'border-black/15'
              }`}
            />
          ))}
          <input
            type="color"
            value={activeValues.strokeColor?.startsWith('#') ? activeValues.strokeColor : '#1e1e1e'}
            onChange={event => onPreviewStyle({ strokeColor: event.target.value })}
            onBlur={onCommitPreview}
            title="Custom stroke color"
            className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
          />
        </div>
      </div>

      {/* Background fill */}
      {showFill && (
        <div>
          <div className={`mb-1.5 text-[10px] font-semibold tracking-wide uppercase ${labelClass}`}>
            Background
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {FILL_COLORS.map(color => (
              <button
                key={color}
                type="button"
                onClick={() => onChangeStyle({ backgroundColor: color })}
                aria-label={`Background ${color}`}
                style={
                  color === 'transparent'
                    ? { backgroundImage: 'linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%), linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%)', backgroundSize: '8px 8px', backgroundPosition: '0 0, 4px 4px' }
                    : { backgroundColor: color }
                }
                className={`h-5 w-5 cursor-pointer rounded-md border ${
                  activeValues.backgroundColor === color
                    ? 'ring-2 ring-primary ring-offset-1 border-white'
                    : 'border-black/15'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Fill style */}
      {showFill && activeValues.backgroundColor !== 'transparent' && (
        <div>
          <div className={`mb-1 text-[10px] font-semibold tracking-wide uppercase ${labelClass}`}>
            Fill Style
          </div>
          <div className="flex gap-1">
            {optionButton(activeValues.fillStyle === 'hachure', 'Hachure', () => onChangeStyle({ fillStyle: 'hachure' }))}
            {optionButton(activeValues.fillStyle === 'cross-hatch', 'Cross', () => onChangeStyle({ fillStyle: 'cross-hatch' }))}
            {optionButton(activeValues.fillStyle === 'solid', 'Solid', () => onChangeStyle({ fillStyle: 'solid' }))}
          </div>
        </div>
      )}

      {/* Stroke width & style & roughness */}
      {showStrokeDetails && (
        <>
          <div>
            <div className={`mb-1 text-[10px] font-semibold tracking-wide uppercase ${labelClass}`}>
              Stroke Width
            </div>
            <div className="flex gap-1">
              {optionButton(activeValues.strokeWidth === 1, 'Thin', () => onChangeStyle({ strokeWidth: 1 }))}
              {optionButton(activeValues.strokeWidth === 2, 'Medium', () => onChangeStyle({ strokeWidth: 2 }))}
              {optionButton(activeValues.strokeWidth === 4, 'Bold', () => onChangeStyle({ strokeWidth: 4 }))}
            </div>
          </div>

          <div>
            <div className={`mb-1 text-[10px] font-semibold tracking-wide uppercase ${labelClass}`}>
              Stroke Style
            </div>
            <div className="flex gap-1">
              {optionButton(activeValues.strokeStyle === 'solid', 'Solid', () => onChangeStyle({ strokeStyle: 'solid' }))}
              {optionButton(activeValues.strokeStyle === 'dashed', 'Dash', () => onChangeStyle({ strokeStyle: 'dashed' }))}
              {optionButton(activeValues.strokeStyle === 'dotted', 'Dot', () => onChangeStyle({ strokeStyle: 'dotted' }))}
            </div>
          </div>

          {showRoughness && (
            <div>
              <div className={`mb-1 text-[10px] font-semibold tracking-wide uppercase ${labelClass}`}>
                Sloppiness
              </div>
              <div className="flex gap-1">
                {optionButton(activeValues.roughness === 0, 'Clean', () => onChangeStyle({ roughness: 0 }))}
                {optionButton(activeValues.roughness === 1, 'Sketch', () => onChangeStyle({ roughness: 1 }))}
                {optionButton(activeValues.roughness === 2.2, 'Rough', () => onChangeStyle({ roughness: 2.2 }))}
              </div>
            </div>
          )}
        </>
      )}

      {showRoundness && (
        <div>
          <div className={`mb-1 text-[10px] font-semibold tracking-wide uppercase ${labelClass}`}>
            Edges
          </div>
          <div className="flex gap-1">
            {optionButton(activeValues.roundness === 'sharp', 'Sharp', () => onChangeStyle({ roundness: 'sharp' }))}
            {optionButton(activeValues.roundness === 'round', 'Round', () => onChangeStyle({ roundness: 'round' }))}
          </div>
        </div>
      )}

      {showFont && (
        <>
          <div>
            <div className={`mb-1 text-[10px] font-semibold tracking-wide uppercase ${labelClass}`}>
              Font Family
            </div>
            <div className="flex gap-1">
              {optionButton(activeValues.fontFamily === 'hand', 'Hand', () => onChangeStyle({ fontFamily: 'hand' }))}
              {optionButton(activeValues.fontFamily === 'sans', 'Sans', () => onChangeStyle({ fontFamily: 'sans' }))}
              {optionButton(activeValues.fontFamily === 'mono', 'Mono', () => onChangeStyle({ fontFamily: 'mono' }))}
            </div>
          </div>

          <div>
            <div className={`mb-1 text-[10px] font-semibold tracking-wide uppercase ${labelClass}`}>
              Font Size
            </div>
            <div className="flex gap-1">
              {optionButton(activeValues.fontSize === 14, 'S', () => onChangeStyle({ fontSize: 14 }))}
              {optionButton(activeValues.fontSize === 20, 'M', () => onChangeStyle({ fontSize: 20 }))}
              {optionButton(activeValues.fontSize === 28, 'L', () => onChangeStyle({ fontSize: 28 }))}
              {optionButton(activeValues.fontSize === 38, 'XL', () => onChangeStyle({ fontSize: 38 }))}
            </div>
          </div>

          <div>
            <div className={`mb-1 text-[10px] font-semibold tracking-wide uppercase ${labelClass}`}>
              Text Align
            </div>
            <div className="space-y-1">
              <div className="flex gap-1">
                {[
                  ['left', 'Align left'],
                  ['center', 'Align center'],
                  ['right', 'Align right'],
                ].map(([value, title]) => (
                  <button
                    key={value}
                    type="button"
                    title={title}
                    aria-label={title}
                    aria-pressed={currentAlign === value}
                    onClick={() => onChangeStyle({ textAlign: value })}
                    className={`flex h-7 flex-1 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                      currentAlign === value ? pillActive : `bg-transparent text-inherit ${pillBase}`
                    }`}
                  >
                    <AlignIcon kind={value} />
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                {[
                  ['top', 'Align top'],
                  ['middle', 'Align center vertically'],
                  ['bottom', 'Align bottom'],
                ].map(([value, title]) => (
                  <button
                    key={value}
                    type="button"
                    title={title}
                    aria-label={title}
                    aria-pressed={currentVerticalAlign === value}
                    onClick={() => onChangeStyle({ verticalAlign: value })}
                    className={`flex h-7 flex-1 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                      currentVerticalAlign === value ? pillActive : `bg-transparent text-inherit ${pillBase}`
                    }`}
                  >
                    <AlignIcon kind={value} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Opacity */}
      <div>
        <div className={`mb-1 flex justify-between text-[10px] font-semibold tracking-wide uppercase ${labelClass}`}>
          <span>Opacity</span>
          <span>{activeValues.opacity ?? 100}%</span>
        </div>
        <input
          type="range"
          min="10"
          max="100"
          step="5"
          value={activeValues.opacity ?? 100}
          onChange={event => onPreviewStyle({ opacity: Number(event.target.value) })}
          onPointerUp={onCommitPreview}
          onKeyUp={onCommitPreview}
          onBlur={onCommitPreview}
          className="w-full accent-primary"
        />
      </div>
    </aside>
  )
}
