import { useEffect, useRef, useState } from 'react'
import type { Labels } from '../../i18n/labels'
import { buttonStyle } from '../../ui/button'
import { shareFile } from './shareFile'

type Props = {
  t: Labels
  /** Draws the picture from what is on the screen. */
  draw: () => Promise<File>
}

export function ShareButton({ t, draw }: Props) {
  const [message, setMessage] = useState<string | null>(null)
  const image = useRef<Promise<File> | null>(null)
  const busy = useRef(false)

  function prepare() {
    const drawing = draw()
    drawing.catch(() => {
      image.current = null // The next tap tries again.
    })
    image.current = drawing
    return drawing
  }

  // Drawn before the tap, because browsers open the share menu only right after one.
  useEffect(() => {
    void prepare().catch(() => {})
    // Once is enough: a finished day never changes.
  }, [])

  async function share() {
    if (busy.current) return
    busy.current = true
    setMessage(null)
    try {
      const outcome = await shareFile(await (image.current ?? prepare()))
      if (outcome === 'saved') setMessage(t.imageSaved)
    } catch {
      setMessage(t.shareFailed)
    } finally {
      busy.current = false
    }
  }

  return (
    <button type="button" className={buttonStyle.main} onClick={share}>
      <span aria-live="polite">{message ?? t.share}</span>
    </button>
  )
}
