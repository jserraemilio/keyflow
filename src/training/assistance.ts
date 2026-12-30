export const controls = {
  keyboard: 'Teclado en pantalla',
  colors: 'Colores por dedo',
  hints: 'Resaltar la siguiente tecla',
  instruction: 'Indicar mano y dedo',
  hands: 'Guía visual de manos',
  errors: 'Detalle de los errores',
}
export type Assistance = Record<keyof typeof controls, boolean>
export const options = Object.keys(controls) as (keyof Assistance)[]
export const presets: Record<string, Assistance> = {
  Aprendizaje: {
    keyboard: true,
    colors: true,
    hints: true,
    instruction: true,
    hands: true,
    errors: true,
  },
  Práctica: {
    keyboard: true,
    colors: true,
    hints: false,
    instruction: false,
    hands: false,
    errors: true,
  },
  Experto: {
    keyboard: false,
    colors: false,
    hints: false,
    instruction: false,
    hands: false,
    errors: true,
  },
}
export function level(p: Assistance) {
  return (
    Object.keys(presets).find((name) => options.every((k) => p[k] === presets[name][k])) ??
    'Personalizado'
  )
}
