import { Delete, CornerDownLeft, ArrowBigUp, ArrowRightToLine, Space } from 'lucide-react'
import { finger, resting, instruction } from '../keyboard/fingers'
import { boardWidth } from '../keyboard/geometry'
import { type Key } from '../keyboard/layout'

const symbols: Record<string, typeof Delete> = {
  Backspace: Delete,
  Enter: CornerDownLeft,
  ShiftLeft: ArrowBigUp,
  Tab: ArrowRightToLine,
  Space,
}
function Legend({ legends, code }: Key) {
  const Symbol = symbols[code]
  return Symbol ? (
    <Symbol x={-11} y={-11} size={22} strokeWidth={1.7} />
  ) : (
    <text
      textAnchor="middle"
      y={legends[0].length > 1 ? 5 : 6.5}
      fontSize={legends[0].length > 1 ? 14 : 19}
    >
      {legends[0]}
      {legends[1] && (
        <tspan dx={6} dy={-6} fontSize={14} opacity={0.8}>
          {legends[1]}
        </tspan>
      )}
    </text>
  )
}

type Props = {
  layout: Key[]
  target?: Key
  colors: boolean
  pressed: string[]
  feedback?: { code: string; correct: boolean }
  inspect: (key?: Key) => void
}
export function Keyboard({ layout, target, colors, pressed, feedback, inspect }: Props) {
  return (
    <svg
      className="board"
      viewBox={`0 0 ${boardWidth} 376`}
      role="img"
      aria-label="Teclado Silakka54"
      onMouseLeave={() => inspect()}
    >
      {layout.map((key) => {
        const { position: p, code } = key
        const group =
          target && finger(p) === finger(target.position) && p.hand === target.position.hand
        const next = target === key
        const flash = feedback?.code === code
        const status = flash ? (feedback.correct ? 'good' : 'wrong') : ''
        const down = pressed.includes(code)
        const classes = [
          'cap',
          colors ? 'finger-' + finger(p) : '',
          group ? 'related' : '',
          next ? 'target' : '',
          down ? 'pressed' : '',
          status,
        ].join(' ')
        return (
          <g
            key={p.id}
            data-code={code}
            className={classes}
            transform={`translate(${p.x},${p.y}) rotate(${p.rotation})`}
            onMouseEnter={() => inspect(key)}
          >
            <title>
              {key.legends.join(' ')} · {instruction(p)}
            </title>
            <rect
              x={-p.width / 2}
              y={-p.height / 2 + 3}
              width={p.width}
              height={p.height}
              rx="10"
              className="edge"
            />
            <g className="top">
              <rect
                x={-p.width / 2}
                y={-p.height / 2}
                width={p.width}
                height={p.height - 3}
                rx="10"
                className="face"
              />
              <Legend {...key} />
              {resting(p) && <rect x="-7" y="15" rx="1.5" width="14" height="3" className="home" />}
              {next && <path d="M-5 -21H5L0 -16Z" fill="currentColor" />}
            </g>
          </g>
        )
      })}
    </svg>
  )
}
