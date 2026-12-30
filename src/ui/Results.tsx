import { useEffect, useRef } from 'react'
import { ArrowRight, RotateCcw, CheckCheck, Target } from 'lucide-react'
import type { Session } from '../training/engine'
import { metrics, summarize, formatTime, percent } from '../training/metrics'
import { lessons, goal } from '../training/lessons'
import { passed, pending, type Progress, type Score, type Selection } from '../training/progress'
import { Status } from './Dialogs'

const label = (c: string) => (c === ' ' ? 'Espacio' : c)
const speed = (wpm: number | null) => (wpm === null ? '—' : Math.round(wpm) + ' WPM')
type Props = Selection & {
  session: Session
  progress: Progress[]
  previous?: Score
  choose: (lesson: number, exercise: number) => void
  review: () => void
  active: boolean
}
export function Results({
  session,
  lesson,
  exercise,
  progress,
  previous,
  choose,
  review,
  active,
}: Props) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (active) ref.current?.focus({ preventScroll: true })
  }, [active])
  const m = metrics(session, 0)
  const rows = summarize(session)
  const mistakes = rows
    .flatMap((row) =>
      Object.entries(row.confusions).map(([typed, count]) => ({
        typed,
        count,
        expected: row.character,
      })),
    )
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
  const p = progress.find((row) => row.lesson === lesson)!
  const qualified = m.accuracy! >= goal.accuracy
  const retained = p.drills[exercise]?.passed
  const finished = lessons.every((_, i) => passed(progress.find((row) => row.lesson === i)))
  const destination = pending(progress, lesson, exercise)
  const next = () => (destination ? choose(destination.lesson, destination.exercise) : review())
  const repeat = () => choose(lesson, exercise)
  const action = destination
    ? destination.lesson === lesson
      ? 'Ejercicio ' + (destination.exercise + 1)
      : 'Lección ' + (destination.lesson + 1)
    : 'Ver lecciones'
  const title = finished
    ? '¡Módulo completado!'
    : passed(p)
      ? '¡Lección superada!'
      : retained
        ? 'Ejercicio superado'
        : 'Ejercicio pendiente'
  const problem = mistakes[0]
  const advice = problem
    ? problem.typed.toLowerCase() === problem.expected
      ? 'Comprueba el bloqueo de mayúsculas y vuelve a practicar en minúsculas.'
      : 'Has escrito «' +
        label(problem.typed) +
        '» en lugar de «' +
        label(problem.expected) +
        '» ' +
        (problem.count === 1 ? 'una vez' : problem.count + ' veces') +
        '. ' +
        (qualified
          ? 'Mantén un ritmo uniforme al avanzar.'
          : 'Repite más despacio y anticipa «' + label(problem.expected) + '».')
    : finished
      ? 'Has superado los 18 ejercicios. Prueba a repetir una lección con menos ayudas.'
      : 'Sin errores. Mantén este ritmo en el siguiente ejercicio.'
  return (
    <section
      ref={ref}
      className="results panel"
      role="region"
      aria-label="Resultados"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (
          e.target !== e.currentTarget ||
          e.repeat ||
          e.nativeEvent.isComposing ||
          e.metaKey ||
          e.altKey ||
          e.ctrlKey ||
          e.shiftKey
        )
          return
        if (e.key === 'Enter') {
          e.preventDefault()
          next()
        }
        if (e.key.toLowerCase() === 'r') {
          e.preventDefault()
          repeat()
        }
      }}
    >
      <div className="result-head">
        <div>
          <div className="eyebrow flex items-center gap-2">
            {retained ? <CheckCheck /> : <Target />}Ejercicio {exercise + 1}{' '}
            {retained ? 'superado' : 'pendiente'} · Objetivo {goal.accuracy} %
          </div>
          <h2>{title}</h2>
        </div>
        <div className="drill-states">
          {p.drills.map((d, i) => (
            <button
              key={i}
              onClick={() => choose(lesson, i)}
              aria-current={exercise === i ? 'step' : undefined}
            >
              <Status index={i} drill={d} />
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <div className="summary">
        {[
          ['Precisión', percent(m.accuracy)],
          ['Velocidad', speed(m.wpm)],
          ['Tiempo activo', formatTime(m.ms)],
          ['Errores', m.errors],
          ['Mejor racha', m.best],
        ].map(([name, value]) => (
          <div key={name}>
            {name}
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      {previous && (
        <p className="comparison">
          Intento anterior de este ejercicio · {percent(previous.accuracy)} de precisión
          {previous.wpm !== null ? ' · ' + speed(previous.wpm) : ''}
        </p>
      )}
      <div className="analysis">
        <div>
          <h3>Precisión por tecla</h3>
          <div className="breakdown">
            {rows.map((row) => (
              <div key={row.character} className={row.errors ? 'miss' : ''}>
                <kbd>{label(row.character.toUpperCase())}</kbd>
                <span>{percent((100 * row.correct) / (row.errors + row.correct))}</span>
                <small>
                  {row.correct}/{row.errors + row.correct} aciertos
                </small>
              </div>
            ))}
          </div>
        </div>
        {mistakes.length > 0 && (
          <div>
            <h3>Confusiones frecuentes</h3>
            {mistakes.map(({ expected, typed, count }) => (
              <div className="confusion" key={expected + typed}>
                <kbd>{label(expected)}</kbd>
                <ArrowRight size={14} />
                <kbd>{label(typed)}</kbd>
                <span>× {count}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="advice">
        {!qualified && retained
          ? 'Este intento queda por debajo del objetivo. Conservas el aprobado. '
          : ''}
        {advice}
      </p>
      <div className={'actions ' + (qualified ? '' : 'retry')}>
        <button
          className={qualified ? 'outline-btn' : 'primary'}
          aria-label="Repetir"
          onClick={repeat}
        >
          <RotateCcw />
          Repetir<kbd>R</kbd>
        </button>
        <button className={qualified ? 'primary' : 'outline-btn'} onClick={next}>
          {action}
          <ArrowRight />
          <kbd>Intro</kbd>
        </button>
      </div>
    </section>
  )
}
