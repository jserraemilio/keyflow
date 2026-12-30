import { useEffect, useRef } from 'react'
import { Pause, Play, RotateCcw, Layers, Hand, Keyboard as KeyboardIcon, Undo2 } from 'lucide-react'
import type { Session } from '../training/engine'
import type { Preferences } from '../storage'
import { keyFor } from '../keyboard/layout'
import { instruction } from '../keyboard/fingers'
import { lessons } from '../training/lessons'

export function Exercise({
  s,
  prefs,
  events,
  focused,
  active,
  pause,
  restart,
  focus,
  guide,
}: {
  s: Session
  prefs: Preferences
  events: React.ComponentProps<'textarea'>
  focused: boolean
  active: boolean
  pause: () => void
  restart: () => void
  focus: () => void
  guide: () => void
}) {
  const last = s.attempts.at(-1)
  const error = last && last.expected !== last.typed
  const target = keyFor(s.text[s.position])
  const hint = prefs.instruction ? target : undefined
  const resume = useRef<HTMLButtonElement>(null)
  const errors = s.attempts.filter((a) => a.position === s.position).length
  const paused = s.phase === 'paused'
  useEffect(() => {
    if (paused && active) resume.current?.focus({ preventScroll: true })
  }, [paused, active])
  return (
    <section className="panel exercise">
      <div className="flex items-center gap-3 justify-between">
        <button className="drill" onClick={guide} title="Ver ejercicios">
          <Layers size={17} />
          Ejercicio {prefs.exercise + 1} de {lessons[prefs.lesson].drills.length}
        </button>
        <div
          className="track"
          role="progressbar"
          aria-label="Progreso"
          aria-valuenow={s.position}
          aria-valuemax={s.text.length}
        >
          <div style={{ width: (s.position / s.text.length) * 100 + '%' }} />
        </div>
        <span className="count">
          {s.position} <span>/ {s.text.length}</span>
        </span>
        <div className="flex controls">
          <button
            className="icon"
            aria-label={paused ? 'Continuar' : 'Pausar'}
            title={paused ? 'Continuar (Intro)' : 'Pausar (Esc)'}
            onClick={pause}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button
            className="icon"
            title="Reiniciar (Mayús + Intro)"
            aria-label="Reiniciar"
            onClick={restart}
          >
            <RotateCcw />
          </button>
        </div>
      </div>
      <div className="practice" onClick={focus}>
        <textarea {...events} tabIndex={paused ? -1 : 0} />
        {paused ? (
          <button
            className="primary"
            aria-label="Continuar"
            ref={resume}
            onClick={pause}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.repeat) {
                e.preventDefault()
                return
              }
              if (e.key === 'Enter' && e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey) {
                e.preventDefault()
                restart()
              }
            }}
          >
            <Play />
            Continuar <kbd>Intro</kbd>
          </button>
        ) : (
          <div className="prompt" aria-label={s.text}>
            {[...s.text].map((c, i) => (
              <span
                key={i}
                className={[
                  i < s.position ? 'done' : i === s.position ? 'current' : '',
                  c === ' ' ? 'space' : '',
                  i === s.position && error ? 'mistake' : '',
                ].join(' ')}
              >
                {c === ' ' ? (prefs.spaces ? (i === s.position ? '␣' : '·') : '\u00a0') : c}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="hint" role="status">
        {paused ? (
          'Ejercicio en pausa'
        ) : !focused ? (
          <>
            <KeyboardIcon />
            Haz clic en el texto para escribir
          </>
        ) : error && prefs.errors ? (
          <span className="error flex gap-2 items-center">
            <Undo2 />
            Has pulsado {last.typed === ' ' ? 'espacio' : last.typed}. Prueba con{' '}
            {target?.legends[0]}
            {hint ? ' · ' + instruction(hint.position).toLowerCase() : ''}
            {errors > 1 && <b>× {errors}</b>}
          </span>
        ) : hint ? (
          <>
            <Hand />
            <span>{instruction(hint.position)}</span>
            <kbd>{hint.legends[0]}</kbd>
          </>
        ) : s.phase === 'ready' ? (
          'Empieza a escribir cuando quieras'
        ) : (
          'Esc para pausar · Mayús + Intro para reiniciar'
        )}
      </div>
    </section>
  )
}
