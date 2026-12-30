export type Hand = 'left' | 'right'
export interface Position {
  id: string
  hand: Hand
  row: number
  column: number
  x: number
  y: number
  width: number
  height: number
  rotation: number
}

export const boardWidth = 960
const pitch = 64
// Left switch centres relative to S1.x and S4.y in the official KiCad file.
const stagger = [0.25, 0.25, 0.125, 0, 0.125, 0.25]
const thumbs = [
  [99.75, 114.3, 0],
  [121.09875, 117.08125, 15],
  [142.22875, 123.31125, 30],
]
function half(hand: Hand): Position[] {
  const left = hand === 'left'
  return Array.from({ length: 27 }, (_, index) => {
    const row = Math.floor(index / 6)
    const column = index % 6
    const sideColumn = left ? column : (row === 4 ? 2 : 5) - column
    const [tx, ty, rotation] = thumbs[sideColumn] ?? [0, 0, 0]
    const x = 36 + pitch * (row === 4 ? (tx - 40.21875) / 19.05 : sideColumn)
    const y = 34 + pitch * (row === 4 ? (ty - 35.71875) / 19.05 : row + stagger[sideColumn])
    return {
      id: [hand, row, column].join('-'),
      hand,
      row,
      column,
      x: left ? x : boardWidth - x,
      y,
      width: 56,
      height: 56,
      rotation: row === 4 ? (left ? rotation : -rotation) : 0,
    }
  })
}
export const positions = [...half('left'), ...half('right')]
