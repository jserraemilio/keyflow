import { useEffect, useRef, type ReactNode } from 'react'
import { Check, X, Circle, CircleDot } from 'lucide-react'
import { goal, lessons, home } from '../training/lessons'
import { type Preferences } from '../storage'
import { state, passed, type Progress, type Drill } from '../training/progress'
import { controls, options, level, presets } from '../training/assistance'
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
          <button className="icon" title="Cerrar (Esc)" aria-label="Cerrar" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Status({ drill, index }: { drill?: Drill | null; index: number }) {
  const Icon = drill?.passed ? Check : drill ? CircleDot : Circle
  const title = 'Ejercicio ' + (index + 1) + ' · ' + state(drill)
  return (
    <span
      className={'status ' + (drill?.passed ? 'pass' : drill ? 'tried' : '')}
      title={title}
      aria-label={title}
      role="img"
    >
      <Icon />
    </span>
  )
}

type CourseProps = {
  prefs: Preferences
  progress: Progress[]
  choose: (i: number, j: number) => void
}
export function LessonList({ prefs, progress, choose }: CourseProps) {
  return (
    <>
      <p className="mb-4">
        Fila de reposo · {progress.filter(passed).length} de {lessons.length} superadas
      </p>
      {lessons.map((lesson, i) => {
        const stats = progress.find((p) => p.lesson === i)
        const first = lesson.drills.findIndex((_, j) => !stats?.drills[j]?.passed)
        return (
          <div key={i} className={'course-row ' + (i === prefs.lesson ? 'selected' : '')}>
            <button onClick={() => choose(i, Math.max(first, 0))}>
              <span className="number">0{i + 1}</span>
              {lesson.title}
            </button>
            <div className="flex">
              {lesson.drills.map((_, j) => (
                <button
                  key={j}
                  onClick={() => choose(i, j)}
                  aria-label={
                    'Lección ' +
                    (i + 1) +
                    ', ejercicio ' +
                    (j + 1) +
                    ' · ' +
                    state(stats?.drills[j])
                  }
                >
                  <Status index={j} drill={stats?.drills[j]} />
                </button>
              ))}
            </div>
          </div>
        )
      })}
      <div className="state-key">
        <span>
          <Circle />
          No iniciado
        </span>
        <span>
          <CircleDot />
          Practicado
        </span>
        <span>
          <Check />
          Superado
        </span>
      </div>
      <p>
        Consigue un {goal.accuracy} % de precisión en cada ejercicio. Puedes elegir cualquiera de
        los tres pulsando su símbolo.
      </p>
    </>
  )
}

export function Guide({ prefs, progress, choose }: CourseProps) {
  const lesson = lessons[prefs.lesson]
  const stats = progress.find((p) => p.lesson === prefs.lesson)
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
          <span className="font-mono grow">{text}</span>
          <Status index={j} drill={stats?.drills[j]} />
        </button>
      ))}
      <p className="mt-4">
        Objetivo por ejercicio · {goal.accuracy} % de precisión, sin velocidad mínima.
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
  const mode = level(prefs)
  return (
    <div className="preferences">
      <div className="flex justify-between items-center mb-3">
        Asistencia <span>{mode}</span>
      </div>
      <div className="presets">
        {Object.entries(presets).map(([name, value]) => (
          <button key={name} aria-pressed={mode === name} onClick={() => update(value)}>
            {name}
          </button>
        ))}
      </div>
      {options.map((k) => (
        <Toggle
          key={k}
          label={controls[k]}
          value={prefs[k]}
          change={() => update({ [k]: !prefs[k] })}
        />
      ))}
      <Toggle
        label="Marcar espacios con puntos"
        value={prefs.spaces}
        change={() => update({ spaces: !prefs.spaces })}
      />
      <p className="mt-5">
        Esc para pausar o cerrar · Intro para reanudar · Mayús + Intro para reiniciar. En
        resultados, Intro avanza y R repite.
      </p>
    </div>
  )
}
