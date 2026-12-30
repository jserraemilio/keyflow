import { createRoot } from 'react-dom/client'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  ChevronDown,
  Maximize,
  Minimize,
  SlidersHorizontal,
  CircleHelp,
  Gauge,
  Crosshair,
  Clock3,
  Keyboard as BoardIcon,
} from 'lucide-react'
import { defaults, load, save, db, type Preferences } from './storage'
import { start, typeText, pause, resume } from './training/engine'
import { useInput } from './training/input'
import { lessons } from './training/lessons'
import { advance, passed, type Score, type Progress } from './training/progress'
import { level } from './training/assistance'
import { Results } from './ui/Results'
import { HandGuide } from './ui/Hands'
import { metrics, formatTime, percent } from './training/metrics'
import { keyFor, layout } from './keyboard/layout'
import { fingers, names } from './keyboard/fingers'
import { Keyboard } from './ui/Keyboard'
import { Exercise } from './ui/Exercise'
import { Dialog, LessonList, Settings, Guide, Toggle } from './ui/Dialogs'
import './styles.css'

type Modal = 'Lecciones' | 'Preferencias' | 'Guía de la lección'
const exercise = (p: Preferences) => lessons[p.lesson].drills[p.exercise]

function App({
  initial,
  history,
  offline,
}: {
  initial: Preferences
  history: Progress[]
  offline: boolean
}) {
  const [prefs, setPrefs] = useState(initial)
  const [progress, setProgress] = useState(history)
  const [failure, setFailure] = useState(offline)
  const [session, setSession] = useState(() => start(exercise(initial)))
  const [now, setNow] = useState(performance.now())
  const [modal, setModal] = useState<Modal>()
  const [minimal, setMinimal] = useState(false)
  const [previous, setPrevious] = useState<Score>()
  const [feedback, setFeedback] = useState<{ code: string; correct: boolean }>()
  const field = useRef<HTMLTextAreaElement>(null)
  const { lesson, exercise: index } = prefs
  const current = lessons[lesson]
  const complete = session.phase === 'completed'
  const paused = session.phase === 'paused'
  const m = metrics(session, now)
  const stats = progress.find((p) => p.lesson === lesson)
  const focus = () => field.current?.focus({ preventScroll: true })
  const autoPause = useCallback(
    () => setSession((s) => (s.phase === 'running' ? pause(s, performance.now()) : s)),
    [],
  )
  const restart = () => choose(lesson, index)
  const input = useInput(field, !paused && !complete && !modal, commit, autoPause, restart)
  useEffect(() => {
    if (session.phase !== 'running') return
    const timer = setInterval(() => setNow(performance.now()), 200)
    return () => clearInterval(timer)
  }, [session.phase])
  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(undefined), feedback.correct ? 160 : 450)
    return () => clearTimeout(timer)
  }, [feedback])
  function update(changes: Partial<Preferences>) {
    const next = { ...prefs, ...changes }
    setPrefs(next)
    void db.preferences.put(next).catch(() => setFailure(true))
    if (!modal) focus()
  }
  function choose(lesson: number, exercise: number) {
    update({ lesson, exercise })
    setSession(start(lessons[lesson].drills[exercise]))
    setFeedback(undefined)
    setModal(undefined)
    focus()
  }
  function commit(value: string) {
    const time = performance.now()
    const next = typeText(session, value, time)
    if (next === session) return
    setNow(time)
    setSession(next)
    const last = next.attempts.at(-1)!
    setFeedback({ code: keyFor(last.typed)?.code ?? '', correct: last.typed === last.expected })
    if (next.phase === 'completed') {
      const result = metrics(next, time)
      setPrevious(stats?.drills[index]?.last)
      const record = advance(lesson, index, { accuracy: result.accuracy!, wpm: result.wpm }, stats)
      setProgress([...progress.filter((p) => p.lesson !== lesson), record])
      void save(next, lesson, index).catch(() => setFailure(true))
    }
  }
  function open(name: Modal) {
    autoPause()
    setModal(name)
  }
  function togglePause() {
    setSession(paused ? resume(session, performance.now()) : pause(session, performance.now()))
  }
  const guide = () => open('Guía de la lección')
  const target = !paused && !complete ? keyFor(session.text[session.position]) : undefined
  return (
    <div
      className={[minimal ? 'minimal' : '', !prefs.keyboard && !complete ? 'text-only' : ''].join(
        ' ',
      )}
    >
      <header>
        <nav className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="brand">
              <img src={import.meta.env.BASE_URL + 'mark.svg'} alt="" />
              Keyflow
            </div>
            <button className="library secondary" onClick={() => open('Lecciones')}>
              <BookOpen />
              Lecciones
              <ChevronDown size={15} />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="mode"
              title="Modo concentración"
              aria-label="Modo concentración"
              aria-pressed={minimal}
              onClick={() => {
                setMinimal(!minimal)
                focus()
              }}
            >
              {minimal ? <Minimize /> : <Maximize />}
              <span>{minimal ? 'Salir de concentración' : 'Concentración'}</span>
            </button>
            <button
              className="icon secondary"
              aria-label="Preferencias"
              title="Preferencias"
              onClick={() => open('Preferencias')}
            >
              <SlidersHorizontal />
            </button>
          </div>
        </nav>
      </header>
      <main>
        <div className="overview">
          <div className="intro">
            <div className="eyebrow flex gap-3 items-center">
              Lección 0{lesson + 1}
              <div className="steps">
                {lessons.map((_, i) => (
                  <i
                    key={i}
                    className={
                      i === lesson
                        ? 'active'
                        : progress.some((p) => p.lesson === i && passed(p))
                          ? 'past'
                          : ''
                    }
                  />
                ))}
              </div>
            </div>
            <h1>
              {current.title}
              <button
                title="Guía de la lección"
                aria-label="Guía de la lección"
                className="icon"
                onClick={guide}
              >
                <CircleHelp />
              </button>
            </h1>
            {!complete && (
              <p className="secondary">
                {prefs.instruction
                  ? current.objective
                  : 'Objetivo · Alcanza un 95 % de precisión a tu ritmo.'}
              </p>
            )}
          </div>
          {!complete && (
            <div className="stats">
              <div>
                <span>
                  <Gauge />
                  Velocidad
                </span>
                <strong>
                  {m.wpm === null ? '—' : Math.round(m.wpm)} <small>WPM</small>
                </strong>
              </div>
              <div>
                <span>
                  <Crosshair />
                  Precisión
                </span>
                <strong>{m.accuracy === null ? '— %' : percent(m.accuracy)}</strong>
              </div>
              <div>
                <span>
                  <Clock3 />
                  Tiempo
                </span>
                <strong>{formatTime(m.ms)}</strong>
              </div>
            </div>
          )}
        </div>
        {complete ? (
          <Results
            {...{ session, lesson, progress, previous, choose }}
            exercise={index}
            active={!modal}
            review={() => open('Lecciones')}
          />
        ) : (
          <>
            <Exercise
              s={session}
              prefs={prefs}
              events={input.events}
              focused={input.focused}
              active={!modal}
              pause={togglePause}
              restart={restart}
              focus={focus}
              guide={guide}
            />
            {(prefs.keyboard || prefs.hands) && (
              <div
                className={'board-area ' + (!prefs.keyboard ? 'hands-only' : '')}
                onClick={focus}
              >
                {prefs.hands && (
                  <HandGuide side="left" target={target?.position} colors={prefs.colors} />
                )}
                {prefs.keyboard && (
                  <Keyboard
                    layout={layout}
                    target={prefs.hints ? target : undefined}
                    colors={prefs.colors}
                    pressed={input.pressed}
                    feedback={prefs.errors || feedback?.correct ? feedback : undefined}
                    details={prefs.instruction}
                  />
                )}
                {prefs.hands && (
                  <HandGuide side="right" target={target?.position} colors={prefs.colors} />
                )}
              </div>
            )}
            <footer className="secondary">
              <div className="model flex items-center gap-2">
                <BoardIcon size={19} />
                {prefs.keyboard ? 'Silakka54' : 'QWERTY · ES'}
                <span>
                  <button onClick={() => open('Preferencias')}>{level(prefs)}</button>
                </span>
              </div>
              {(prefs.keyboard || prefs.hands) && prefs.colors && (
                <div className="legend">
                  {fingers.map((f) => (
                    <span key={f} className={'finger-' + f}>
                      <i />
                      {names[f]}
                    </span>
                  ))}
                </div>
              )}
              {prefs.keyboard ? (
                <Toggle
                  label="Colores por dedo"
                  value={prefs.colors}
                  change={() => update({ colors: !prefs.colors })}
                />
              ) : (
                <button onClick={() => open('Preferencias')}>Cambiar asistencia</button>
              )}
            </footer>
          </>
        )}
        {failure && (
          <p role="alert">
            No se puede guardar en este navegador. El progreso actual podría perderse al recargar.
          </p>
        )}
      </main>
      {modal && (
        <Dialog title={modal} close={() => setModal(undefined)}>
          {modal === 'Lecciones' ? (
            <LessonList {...{ prefs, progress, choose }} />
          ) : modal === 'Preferencias' ? (
            <Settings {...{ prefs, update }} />
          ) : (
            <Guide {...{ prefs, progress, choose }} />
          )}
        </Dialog>
      )}
    </div>
  )
}
const root = createRoot(document.getElementById('root')!)
load()
  .then(({ prefs, progress }) =>
    root.render(<App initial={prefs} history={progress} offline={false} />),
  )
  .catch(() => root.render(<App initial={defaults} history={[]} offline />))
