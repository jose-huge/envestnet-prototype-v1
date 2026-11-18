import { useEffect, useRef, useState, type RefObject } from 'react'

// Phone carousels (a horizontal row of cards with scroll snap). Touch swipes natively; this smooths everything else:
// - a mouse can drag the row (the Mobile presentation is used with one), and on release the row glides to the next card in the
//   direction of the flick, or settles on the nearest one after a slow drag, with an eased animation instead of a snap jump;
// - dots and arrows glide the same way;
// - a drag never counts as a click on a card.
// `gap` is the row's gap in px, so one step is a card's width plus the gap.

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

export function useSwipeRow<T extends HTMLElement>(track: RefObject<T | null>, count: number, gap: number) {
  const [index, setIndex] = useState(0)
  const anim = useRef(0)
  const drag = useRef<{ x: number; left: number; start: number; moved: boolean; lastX: number; lastT: number; v: number } | null>(null)
  const dragged = useRef(false)
  useEffect(() => () => cancelAnimationFrame(anim.current), [])

  const step = () => ((track.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0) + gap
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const scrollable = (el: HTMLElement) => el.scrollWidth > el.clientWidth + 1

  const glideTo = (i: number, ms = 420) => {
    const el = track.current
    const s = step()
    if (!el || !s) return
    const target = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, Math.max(0, Math.min(count - 1, i)) * s))
    cancelAnimationFrame(anim.current)
    if (reduced()) {
      el.scrollLeft = target
      return
    }
    el.style.scrollSnapType = 'none' // so the browser's snap doesn't fight the animation
    const from = el.scrollLeft
    const t0 = performance.now()
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms)
      el.scrollLeft = from + (target - from) * easeOut(k)
      if (k < 1) anim.current = requestAnimationFrame(tick)
      else el.style.scrollSnapType = ''
    }
    anim.current = requestAnimationFrame(tick)
  }

  const onScroll = () => {
    const el = track.current
    const s = step()
    if (!el || !s) return
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2
    setIndex(atEnd ? count - 1 : Math.min(count - 1, Math.round(el.scrollLeft / s)))
  }

  const onPointerDown = (e: React.PointerEvent<T>) => {
    const el = track.current
    if (e.pointerType !== 'mouse' || e.button !== 0 || !el || !scrollable(el)) return
    cancelAnimationFrame(anim.current)
    const s = step() || 1
    drag.current = { x: e.clientX, left: el.scrollLeft, start: Math.round(el.scrollLeft / s), moved: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 }
    dragged.current = false
  }
  const onPointerMove = (e: React.PointerEvent<T>) => {
    const d = drag.current
    const el = track.current
    if (!d || !el) return
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x) < 5) return
      d.moved = true
      el.setPointerCapture(e.pointerId)
      el.style.scrollSnapType = 'none'
    }
    el.scrollLeft = d.left - (e.clientX - d.x)
    // Pointer velocity in px/ms, smoothed, to tell a flick from a slow drag.
    const dt = Math.max(1, e.timeStamp - d.lastT)
    d.v = 0.7 * ((e.clientX - d.lastX) / dt) + 0.3 * d.v
    d.lastX = e.clientX
    d.lastT = e.timeStamp
  }
  const onPointerUp = (e: React.PointerEvent<T>) => {
    const d = drag.current
    const el = track.current
    drag.current = null
    if (!d || !el || !d.moved) return
    dragged.current = true
    el.releasePointerCapture?.(e.pointerId)
    const s = step() || 1
    const flick = Math.abs(d.v) > 0.3 && e.timeStamp - d.lastT < 120
    // A flick moves one card in its direction; a slow drag settles on whichever card is nearest.
    const to = flick ? d.start + (d.v < 0 ? 1 : -1) : Math.round(el.scrollLeft / s)
    glideTo(to, flick ? 360 : 300)
  }
  const onClickCapture = (e: React.MouseEvent) => {
    if (!dragged.current) return
    e.preventDefault()
    e.stopPropagation()
    dragged.current = false
  }

  return {
    index,
    setIndex,
    glideTo,
    bind: { onScroll, onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onClickCapture },
  }
}
