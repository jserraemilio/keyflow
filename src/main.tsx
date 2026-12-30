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
import { advance, goal, lessons, type Progress } from './training/lessons'
import { metrics, formatTime, percent } from './training/metrics'
import { keyFor, layout, type Key } from './keyboard/layout'
import { fingers, names } from './keyboard/fingers'
import { Keyboard } from './ui/Keyboard'
import { Exercise } from './ui/Exercise'
import { Dialog, LessonList, Settings, Guide, Results, Toggle } from './ui/Dialogs'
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
  const [inspect, setInspect] = useState<Key>()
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
  const input = useInput(field, !paused && !complete && !modal, commit, autoPause)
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
    setInspect(undefined)
    setModal(undefined)
    focus()
  }
  function commit(value: string) {
    const time = performance.now()
    const next = typeText(session, value, time)
    if (next === session) return
    setNow(time)
    setSession(next)
    setInspect(undefined)
    const last = next.attempts.at(-1)!
    setFeedback({ code: keyFor(last.typed)?.code ?? '', correct: last.typed === last.expected })
    if (next.phase === 'completed') {
      const record = advance(lesson, index, metrics(next, time).accuracy!, stats)
      setProgress([...progress.filter((p) => p.lesson !== lesson), record])
      void save(next, record).catch(() => setFailure(true))
    }
  }
  function open(name: Modal) {
    autoPause()
    setModal(name)
    setInspect(undefined)
  }
  function togglePause() {
    setSession(paused ? resume(session, performance.now()) : pause(session, performance.now()))
  }
  function next() {
    if (stats && stats.streak >= goal.consecutive && lesson < lessons.length - 1)
      choose(lesson + 1, 0)
    else choose(lesson, (index + 1) % current.drills.length)
  }
  const restart = () => choose(lesson, index)
  const guide = () => open('Guía de la lección')
  const target =
    prefs.hints && !paused && !complete ? keyFor(session.text[session.position]) : undefined
  return (
    <div className={minimal ? 'minimal' : ''}>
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
                        : progress.some((p) => p.lesson === i && p.passed)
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
            <p className="secondary">{current.objective}</p>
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
          <Results session={session} progress={stats!} repeat={restart} next={next} />
        ) : (
          <>
            <Exercise
              s={session}
              prefs={prefs}
              events={input.events}
              focused={input.focused}
              inspect={inspect}
              pause={togglePause}
              restart={restart}
              focus={focus}
              guide={guide}
            />
            <div className="board-area" onClick={focus}>
              <Keyboard
                layout={layout}
                target={target}
                colors={prefs.colors}
                pressed={input.pressed}
                feedback={feedback}
                inspect={setInspect}
              />
            </div>
            <footer className="secondary">
              <div className="model flex items-center gap-2">
                <BoardIcon size={19} />
                Silakka54<span>QWERTY · ES</span>
              </div>
              {prefs.colors && (
                <div className="legend">
                  {fingers.map((f) => (
                    <span key={f} className={'finger-' + f}>
                      <i />
                      {names[f]}
                    </span>
                  ))}
                </div>
              )}
              <Toggle
                label="Guía de dedos"
                value={prefs.colors}
                change={() => update({ colors: !prefs.colors })}
              />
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
            <Guide {...{ prefs, choose }} />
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
