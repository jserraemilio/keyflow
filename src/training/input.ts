import { useEffect, useRef, useState, type RefObject } from 'react'

export function suppress(event: Pick<KeyboardEvent, 'repeat' | 'key'>) {
  return (
    event.repeat || event.key === 'Backspace' || event.key === 'Enter' || event.key === 'Delete'
  )
}

export function useInput(
  ref: RefObject<HTMLTextAreaElement | null>,
  enabled: boolean,
  commit: (text: string) => void,
  onPause: () => void,
  restart: () => void,
) {
  const [pressed, setPressed] = useState<string[]>([])
  const [focused, setFocused] = useState(false)
  const composing = useRef(false)
  useEffect(() => {
    if (!enabled) {
      setPressed([])
      return
    }
    const field = ref.current!
    field.focus({ preventScroll: true })
    const lost = () => {
      setPressed([])
      onPause()
    }
    const visibility = () => {
      if (document.hidden) lost()
    }
    window.addEventListener('blur', lost)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      window.removeEventListener('blur', lost)
      document.removeEventListener('visibilitychange', visibility)
      composing.current = false
      field.value = ''
    }
  }, [enabled, ref, onPause])

  // Consume the committed value once, including browsers whose last input
  // event occurs before compositionend.
  function flush() {
    const field = ref.current
    if (!field || !enabled || composing.current || !field.value) return
    const value = field.value
    field.value = ''
    commit(value)
  }
  const events: React.ComponentProps<'textarea'> = {
    ref,
    autoCapitalize: 'none',
    autoComplete: 'off',
    spellCheck: false,
    'aria-label': 'Escribe el ejercicio',
    readOnly: !enabled,
    onFocus: () => setFocused(true),
    onBlur: (e) => {
      setFocused(false)
      setPressed([])
      composing.current = false
      e.currentTarget.value = ''
    },
    onKeyDown: (e) => {
      if (!enabled || e.metaKey || ((e.ctrlKey || e.altKey) && !e.getModifierState('AltGraph')))
        return
      if (composing.current || e.nativeEvent.isComposing) return
      if (e.key === 'Enter' && e.shiftKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        if (!e.repeat) {
          setPressed([])
          restart()
        }
        return
      }
      if (e.key === 'Escape' && !e.repeat) {
        onPause()
        return
      }
      if (e.key === 'Tab') {
        onPause()
        return
      }
      if (suppress(e)) {
        e.preventDefault()
        return
      }
      if (!e.repeat) setPressed((old) => [...new Set([...old, e.code])])
    },
    onKeyUp: (e) => setPressed((old) => old.filter((code) => code !== e.code)),
    onPaste: (e) => e.preventDefault(),
    onDrop: (e) => e.preventDefault(),
    onCompositionStart: () => {
      composing.current = true
    },
    onCompositionEnd: () => {
      composing.current = false
      queueMicrotask(flush)
    },
    onInput: (e) => {
      const input = e.nativeEvent as InputEvent
      if (!input.isComposing && !composing.current) flush()
    },
  }
  return { events, pressed, focused }
}
