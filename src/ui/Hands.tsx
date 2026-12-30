import { finger, instruction, type Finger } from '../keyboard/fingers'
import type { Hand, Position } from '../keyboard/geometry'

// Dorsal view of the left hand. Mirror the whole outline, including the thumb.
const digits: Record<Finger, { path: string; x: number; y: number }> = {
  pinky: { path: 'M18 98 L7 61 Q5 50 14 48 Q23 46 26 57 L36 94 Z', x: 16.5, y: 59 },
  ring: { path: 'M39 91 L30 32 Q29 20 39 19 Q49 18 51 30 L59 88 Z', x: 41, y: 31 },
  middle: { path: 'M62 88 L59 18 Q59 5 70 5 Q81 5 81 18 L82 88 Z', x: 70, y: 18 },
  index: { path: 'M86 89 L91 30 Q93 17 103 18 Q114 19 113 32 L108 97 Z', x: 102, y: 31 },
  thumb: {
    path: 'M110 128 Q118 122 129 104 Q136 92 146 96 Q155 101 148 116 L129 150 Z',
    x: 140,
    y: 108,
  },
}
export function HandGuide({
  side,
  target,
  colors,
}: {
  side: Hand
  target?: Position
  colors: boolean
}) {
  const active = target?.hand === side ? finger(target) : null
  return (
    <svg
      className={'hand-guide ' + side}
      viewBox="0 0 158 202"
      role="img"
      aria-label={
        active && target ? instruction(target) : side === 'left' ? 'Mano izquierda' : 'Mano derecha'
      }
    >
      <g transform={side === 'right' ? 'translate(158 0) scale(-1 1)' : undefined}>
        <path
          className="palm"
          d="M18 98 Q26 94 36 94 L39 91 L59 88 H82 L86 89 L108 97 Q107 116 110 128 L129 150 Q121 165 103 179 Q100 182 100 195 H45 Q45 183 39 174 Q22 154 21 128 Z"
        />
        {(Object.keys(digits) as Finger[]).map((name) => {
          const { path, x, y } = digits[name]
          return (
            <g
              key={name}
              data-finger={name}
              className={
                'digit ' +
                (colors ? 'finger-' + name : '') +
                (active === name ? ' recommended' : '')
              }
            >
              <path d={path} />
              <circle cx={x} cy={y} r={active === name ? 4 : 2.8} />
            </g>
          )
        })}
      </g>
    </svg>
  )
}
