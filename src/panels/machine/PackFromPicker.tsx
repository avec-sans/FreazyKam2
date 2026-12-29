// WHERE A NEST STARTS AND WHICH WAY IT FILLS, on a picture of the stock. Two choices, a corner
// and a direction, make eight ways to pack; the picture shows the one picked: the first part in
// its corner, the parts after it, and the offcut that is left. A corner is picked by clicking
// that quarter of the board.

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import type { PackCorner } from '../../importers/svgImporter'

/** 'bottom' fills in rows, 'left' in columns (NestStamp packFrom). */
type PackFrom = 'left' | 'bottom'

const CORNERS: readonly PackCorner[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right']
const words = (c: PackCorner) => c.replace('-', ' ')
const isRight = (c: PackCorner) => c.endsWith('right')
const isTop = (c: PackCorner) => c.startsWith('top')

/** What the choice does and leaves over, in a sentence each. */
export function packFromText(from: PackFrom, corner: PackCorner): string {
  return from === 'bottom'
    ? `Rows along the ${isTop(corner) ? 'top' : 'bottom'}, from the ${isRight(corner) ? 'right' : 'left'}. The offcut is a full-width band at the ${isTop(corner) ? 'bottom' : 'top'}.`
    : `Columns along the ${isRight(corner) ? 'right' : 'left'}, from the ${isTop(corner) ? 'top' : 'bottom'}. The offcut is a full-height strip on the ${isRight(corner) ? 'left' : 'right'}.`
}

// The parts of the picture as fractions of the board, packed in rows from the bottom left, in
// the order they are placed: along the row, across it, and their size both ways.
const PARTS = [
  [0, 0, 0.3, 0.27], [0.3, 0, 0.42, 0.27], [0.72, 0, 0.28, 0.27],
  [0, 0.27, 0.46, 0.24], [0.46, 0.27, 0.26, 0.24],
] as const

const BOX_W = 104, BOX_H = 84

export function PackFromPicker({ from, corner, widthMM, heightMM, onChange }: {
  from: PackFrom
  corner: PackCorner
  widthMM: number
  heightMM: number
  onChange: (from: PackFrom, corner: PackCorner) => void
}) {
  // The stock's own proportions, kept from getting too thin to click a corner of.
  const ratio = Math.min(1.8, Math.max(0.6, widthMM > 0 && heightMM > 0 ? widthMM / heightMM : 1))
  const w = Math.round(Math.min(BOX_W, BOX_H * ratio)), h = Math.round(w / ratio)
  const right = isRight(corner), top = isTop(corner)
  const directions = [
    { value: 'bottom' as const, label: 'Horizontal', Arrow: right ? ArrowLeft : ArrowRight },
    { value: 'left' as const, label: 'Vertical', Arrow: top ? ArrowDown : ArrowUp },
  ]
  return (
    <div>
      <div className="block text-section uppercase text-tertiary mb-1">Pack From</div>
      <div className="flex items-center gap-3">
        <div role="group" aria-label="Start corner" className="flex-shrink-0 flex items-center justify-center" style={{ width: BOX_W }}>
          <div className="relative rounded-[3px] bg-app border border-strong box-content overflow-hidden" style={{ width: w, height: h }}>
            {PARTS.map(([along, across, size, depth], i) => {
              const [x, y, pw, ph] = from === 'bottom' ? [along, across, size, depth] : [across, along, depth, size]
              return (
                <span key={i} aria-hidden className={`absolute rounded-[2px] transition-all duration-200 motion-reduce:transition-none ${i === 0 ? 'bg-tint-select-fg' : 'bg-tint-select-fg/30'}`}
                  style={{
                    left: (right ? 1 - x - pw : x) * w + 1.5, top: (top ? y : 1 - y - ph) * h + 1.5,
                    width: pw * w - 3, height: ph * h - 3,
                  }} />
              )
            })}
            <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
              {CORNERS.map((c) => (
                <button key={c} type="button" aria-pressed={c === corner} aria-label={`Start ${words(c)}`} title={`Start ${words(c)}`}
                  onClick={() => onChange(from, c)}
                  className="group relative focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-tint-select-fg">
                  {/* A corner that can be picked shows its mark; the picked one has the first part. */}
                  {c !== corner && (
                    <span aria-hidden className={`absolute w-1.5 h-1.5 rounded-full bg-tertiary group-hover:bg-tint-select-fg group-hover:scale-150 transition-all ${isTop(c) ? 'top-1.5' : 'bottom-1.5'} ${isRight(c) ? 'right-1.5' : 'left-1.5'}`} />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div role="group" aria-label="Fill direction" className="flex-1 min-w-0 flex flex-col gap-0.5 p-0.5 rounded-md bg-app border border-default">
          {directions.map(({ value, label, Arrow }) => (
            <button key={value} type="button" aria-pressed={from === value} onClick={() => onChange(value, corner)}
              className={`flex items-center gap-1.5 px-2 h-[28px] text-label rounded-[5px] transition-colors ${from === value
                ? 'bg-hover text-primary font-semibold shadow-sm' : 'text-secondary hover:text-primary'}`}>
              <Arrow size={14} aria-hidden className="flex-shrink-0" />{label}
            </button>
          ))}
        </div>
      </div>
      <p className="text-label text-secondary normal-case mt-1.5">{packFromText(from, corner)}</p>
    </div>
  )
}
