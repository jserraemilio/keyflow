import { positions } from './geometry'

// Browser codes represent the provisional firmware output, before OS translation.
const codes = {
  left: [
    'Escape Digit1 Digit2 Digit3 Digit4 Digit5',
    'Tab KeyQ KeyW KeyE KeyR KeyT',
    'ShiftLeft KeyA KeyS KeyD KeyF KeyG',
    'ControlLeft KeyZ KeyX KeyC KeyV KeyB',
    'MetaLeft AltLeft Space',
  ],
  right: [
    'Digit6 Digit7 Digit8 Digit9 Digit0 Minus',
    'KeyY KeyU KeyI KeyO KeyP Backspace',
    'KeyH KeyJ KeyK KeyL Semicolon Quote',
    'KeyN KeyM Comma Period Slash IntlBackslash',
    'Enter Fn AltRight',
  ],
}
const spanish: Record<string, string[]> = {
  Escape: ['Esc'],
  Tab: ['Tab'],
  ShiftLeft: ['Shift'],
  ControlLeft: ['Ctrl'],
  MetaLeft: ['Win'],
  AltLeft: ['Alt'],
  Space: ['Espacio'],
  Enter: ['Enter'],
  Fn: ['Fn'],
  AltRight: ['AltGr'],
  Backspace: ['Retroceso'],
  Minus: ["'", '?'],
  Semicolon: ['Ñ'],
  Quote: ['´', '¨'],
  Comma: [',', ';'],
  Period: ['.', ':'],
  Slash: ['-', '_'],
  IntlBackslash: ['<', '>'],
}
export const layoutId = 'silakka54-qwerty-es-base'
export const layout = positions.map((position) => {
  const { hand, row, column } = position
  const code = codes[hand][row].split(' ')[column]
  const legends = spanish[code] ?? [code.replace(/^(Key|Digit)/, '')]
  const characters =
    code === 'Space'
      ? [' ']
      : legends.filter((key) => key.length === 1).map((key) => key.toLowerCase())
  return { position, code, legends, characters }
})
export type Key = (typeof layout)[number]
export const keyFor = (character: string) =>
  layout.find((k) => k.characters.includes(character.toLowerCase()))
