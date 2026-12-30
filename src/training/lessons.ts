export const goal = { accuracy: 95, consecutive: 2 }
export const home = 'Apoya los dedos en A S D F y J K L Ñ, con los pulgares relajados.'
export const lessons = [
  {
    title: 'Índices y posición de reposo',
    keys: 'fj ',
    objective: 'Alterna F y J con los índices y usa el pulgar izquierdo para el espacio.',
    tip: 'Localiza F y J por sus marcas de relieve. Mantén las muñecas rectas y vuelve a la posición inicial después de cada pulsación.',
    drills: ['fff jjj ff jj fj jf ff jj', 'fj fj jf jf fjf jfj ff jj', 'ffj jjf fjfj jfjf fjf jfj'],
  },
  {
    title: 'Dedos corazón',
    keys: 'dk',
    objective: 'Añade D y K sin mover los índices de F y J.',
    tip: 'Deja que el dedo corazón baje sin arrastrar al anular. Alterna ambas manos a un ritmo cómodo.',
    drills: ['dd kk dd kk dk kd df kj', 'df jk fd kj dj kf fj dk', 'dfj kjf dfd kjk djfk kfdj'],
  },
  {
    title: 'Dedos anulares',
    keys: 'sl',
    objective: 'Practica S y L con los anulares sin levantar las manos.',
    tip: 'Relaja los hombros y pulsa con suavidad. Evita inclinar la mano hacia fuera al alcanzar S y L.',
    drills: ['ss ll sl ls sd lk ds kl', 'sdf jkl fds lkj slf lsj', 'sld kfs jdl fks sdfj lkfd'],
  },
  {
    title: 'Meñiques y extremos',
    keys: 'añ',
    objective: 'Usa los meñiques para llegar a A y Ñ sin tensar la mano.',
    tip: 'Mantén cerca los otros dedos. Lee cada palabra completa antes de empezar a escribirla.',
    drills: ['aa ññ añ ña as ñl sa lñ', 'asdf jklñ fda jlñ las sal', 'ala sal sala las alas daña'],
  },
  {
    title: 'Desplazamiento de los índices',
    keys: 'gh',
    objective: 'Desplaza los índices hasta G y H y vuelve a F y J.',
    tip: 'Mueve solo el índice hacia dentro. Recupera la referencia de la fila de reposo antes de seguir.',
    drills: [
      'fgf jhj fg jh gf hj gh hg',
      'gaf haj gal has haga haga',
      'gala hadas haga salgas gas',
    ],
  },
  {
    title: 'Toda la fila de reposo',
    keys: '',
    objective: 'Combina toda la fila manteniendo un ritmo preciso y regular.',
    tip: 'Evita mirar las teclas. Si pierdes la referencia, para y busca de nuevo los relieves de F y J.',
    drills: [
      'asdf jklñ fg hj dksl añgh',
      'las hadas las alas la sala',
      'la salsa la saga las gafas',
    ],
  },
]
export interface Progress {
  lesson: number
  completed: number
  streak: number
  passed: boolean
  exercise: number
}
export function advance(
  lesson: number,
  exercise: number,
  accuracy: number,
  previous?: Progress,
): Progress {
  const streak = accuracy >= goal.accuracy ? (previous?.streak ?? 0) + 1 : 0
  return {
    lesson,
    exercise,
    streak,
    completed: (previous?.completed ?? 0) + 1,
    passed: !!previous?.passed || streak >= goal.consecutive,
  }
}
