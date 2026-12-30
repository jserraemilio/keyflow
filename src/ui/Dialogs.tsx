import { useEffect, useRef, type ReactNode } from 'react'
import { Check, ChevronRight, X, ArrowRight, RotateCcw, CheckCheck } from 'lucide-react'
import { goal, lessons, home, type Progress } from '../training/lessons'
import { type Preferences } from '../storage'
import { type Session } from '../training/engine'
import { metrics, summarize, formatTime, percent } from '../training/metrics'
import { keyFor } from '../keyboard/layout'
import { instruction } from '../keyboard/fingers'

export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-content">
        <div className="flex items-center justify-between mb-5">
          <h2>{title}</h2>
          <button className="icon" aria-label="Cerrar" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function LessonList({
  prefs,
  progress,
  choose,
}: {
  prefs: Preferences
  progress: Progress[]
  choose: (i: number, j: number) => void
}) {
  return (
    <>
      <p className="mb-4">
        Fila de reposo · {progress.filter((p) => p.passed).length} de {lessons.length} superadas
      </p>
      {lessons.map((lesson, i) => {
        const stats = progress.find((p) => p.lesson === i)
        return (
          <button
            className={'lesson ' + (i === prefs.lesson ? 'selected' : '')}
            key={i}
            onClick={() => choose(i, stats?.exercise ?? 0)}
          >
            <span className="number">{stats?.passed ? <Check /> : '0' + (i + 1)}</span>
            <span className="grow">
              {lesson.title}
              <small>{stats ? stats.completed + ' ejercicios completados' : 'Sin empezar'}</small>
            </span>
            <ChevronRight size={17} />
          </button>
        )
      })}
      <p className="mt-4">
        Consigue al menos un {goal.accuracy} % de precisión en {goal.consecutive} ejercicios
        seguidos para superar cada lección. Puedes practicar en cualquier orden.
      </p>
    </>
  )
}

export function Guide({
  prefs,
  choose,
}: {
  prefs: Preferences
  choose: (i: number, j: number) => void
}) {
  const lesson = lessons[prefs.lesson]
  return (
    <>
      <p>
        {home} {lesson.tip}
      </p>
      <h3>{lesson.keys ? 'Nuevas teclas' : 'Repaso'}</h3>
      {lesson.keys ? (
        [...lesson.keys].map((char) => (
          <div key={char} className="flex items-center gap-3 my-2">
            <kbd>{keyFor(char)?.legends[0]}</kbd>
            {instruction(keyFor(char)!.position)}
          </div>
        ))
      ) : (
        <p>Combina todas las teclas de la fila central y el espacio.</p>
      )}
      <h3>Ejercicios</h3>
      {lesson.drills.map((text, j) => (
        <button
          key={j}
          className={'lesson ' + (prefs.exercise === j ? 'selected' : '')}
          onClick={() => choose(prefs.lesson, j)}
        >
          <span className="number">{j + 1}</span>
          <span className="font-mono">{text}</span>
        </button>
      ))}
      <p className="mt-4">
        Busca un {goal.accuracy} % de precisión en {goal.consecutive} ejercicios seguidos. No hay
        velocidad mínima.
      </p>
    </>
  )
}

export function Toggle({
  label,
  value,
  change,
}: {
  label: string
  value: boolean
  change: () => void
}) {
  return (
    <button className="toggle" role="switch" aria-checked={value} onClick={change}>
      {label}
      <span />
    </button>
  )
}
export function Settings({
  prefs,
  update,
}: {
  prefs: Preferences
  update: (value: Partial<Preferences>) => void
}) {
  return (
    <>
      <p>Silakka54 · QWERTY español (España)</p>
      <Toggle
        label="Guía de la siguiente tecla"
        value={prefs.hints}
        change={() => update({ hints: !prefs.hints })}
      />
      <Toggle
        label="Colores por dedo"
        value={prefs.colors}
        change={() => update({ colors: !prefs.colors })}
      />
      <Toggle
        label="Marcar espacios con puntos"
        value={prefs.spaces}
        change={() => update({ spaces: !prefs.spaces })}
      />
      <p className="mt-5">
        Esc pausa el ejercicio. Al volver, pulsa Continuar. El progreso se guarda en este navegador
        al terminar cada ejercicio.
      </p>
    </>
  )
}

export function Results({
  session,
  progress,
  repeat,
  next,
}: {
  session: Session
  progress: Progress
  repeat: () => void
  next: () => void
}) {
  const m = metrics(session, 0)
  const misses = summarize(session)
    .filter((c) => c.errors)
    .slice(0, 3)
  const passed = progress.streak >= goal.consecutive
  const last = progress.lesson === lessons.length - 1
  const advice = passed
    ? last
      ? 'Has consolidado la fila de reposo. Repite los patrones que más te cuesten.'
      : 'Ya puedes avanzar a la siguiente lección.'
    : progress.streak
      ? 'Buen ritmo. Mantén la precisión en el siguiente ejercicio para superar la lección.'
      : 'Reduce el ritmo y repite el ejercicio. Vuelve a la posición de reposo tras cada pulsación.'
  return (
    <section className="results panel" role="region" aria-label="Resultados">
      <div className="eyebrow flex gap-2 items-center">
        <CheckCheck size={18} />
        Ejercicio {progress.exercise + 1} de {lessons[progress.lesson].drills.length}
      </div>
      <h2>{passed ? '¡Lección superada!' : 'Ejercicio completado'}</h2>
      <div className="summary">
        {[
          ['Velocidad', m.wpm === null ? '—' : Math.round(m.wpm) + ' WPM'],
          ['Precisión', percent(m.accuracy)],
          ['Tiempo activo', formatTime(m.ms)],
          ['Errores', m.errors],
          ['Mejor racha', m.best],
        ].map(([label, value]) => (
          <div key={label}>
            {label}
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <p>
        {misses.length
          ? 'Más errores en ' +
            misses
              .map(
                (m) =>
                  (m.character === ' ' ? 'Espacio' : m.character.toUpperCase()) +
                  ' (' +
                  m.errors +
                  ')',
              )
              .join(', ') +
            '. '
          : 'Sin errores. '}
        {advice}
      </p>
      <div className="flex flex-wrap gap-3 mt-6">
        <button className="outline-btn" onClick={repeat}>
          <RotateCcw />
          Repetir
        </button>
        <button className="primary" onClick={next}>
          Continuar
          <ArrowRight />
        </button>
      </div>
    </section>
  )
}
