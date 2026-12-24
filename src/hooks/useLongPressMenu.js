import { useEffect, useRef } from "react"

const LONG_PRESS_MS = 500
const LONG_PRESS_MOVE_TOLERANCE_PX = 10

/**
 * Touch handlers that open a row's `contextMenu` Dropdown on long-press. iOS
 * never fires `contextmenu`, so one is dispatched at the touch point; where the
 * browser fires its own (Android), that one wins and the timer is dropped.
 */
const useLongPressMenu = () => {
  const timerRef = useRef(null)
  const startRef = useRef(null)
  const firedRef = useRef(false)

  const cancel = () => {
    globalThis.clearTimeout(timerRef.current)
    timerRef.current = null
  }

  useEffect(() => cancel, [])

  return {
    onContextMenu: cancel,
    onTouchCancel: cancel,
    onTouchEnd: (event) => {
      cancel()
      // Lifting the finger must not also click the row behind the open menu.
      if (firedRef.current) {
        event.preventDefault()
      }
    },
    onTouchMove: (event) => {
      const [touch] = event.touches
      const { x, y } = startRef.current ?? {}
      if (Math.hypot(touch.clientX - x, touch.clientY - y) > LONG_PRESS_MOVE_TOLERANCE_PX) {
        cancel()
      }
    },
    onTouchStart: (event) => {
      cancel()
      firedRef.current = false
      if (event.touches.length !== 1) {
        return
      }

      const { target } = event
      const { clientX, clientY } = event.touches[0]
      startRef.current = { x: clientX, y: clientY }
      timerRef.current = globalThis.setTimeout(() => {
        firedRef.current = true
        target.dispatchEvent(
          new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX, clientY }),
        )
      }, LONG_PRESS_MS)
    },
  }
}

export default useLongPressMenu
