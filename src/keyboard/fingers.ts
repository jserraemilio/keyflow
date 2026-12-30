import type { Position } from './geometry'

export const fingers = ['pinky', 'ring', 'middle', 'index', 'thumb'] as const
export type Finger = (typeof fingers)[number]
export const names: Record<Finger, string> = {
  pinky: 'Meñique',
  ring: 'Anular',
  middle: 'Corazón',
  index: 'Índice',
  thumb: 'Pulgar',
}
const columns: Finger[] = ['pinky', 'pinky', 'ring', 'middle', 'index', 'index']
export function finger(p: Position) {
  return p.row === 4 ? 'thumb' : columns[p.hand === 'left' ? p.column : 5 - p.column]
}
export function instruction(p: Position) {
  return names[finger(p)] + (p.hand === 'left' ? ' izquierdo' : ' derecho')
}
export function resting(p: Position) {
  return p.row === 2 && p.column >= 1 && p.column <= 4
}
