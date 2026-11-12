import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(Flip, ScrollTrigger)

export { gsap, Flip, ScrollTrigger }

// window.__PREVIEW.reduced forces reduced motion (static screenshots).
const forced = typeof window !== 'undefined' && !!(window as unknown as { __PREVIEW?: { reduced?: boolean } }).__PREVIEW?.reduced

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => forced || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(forced || mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

/** Children marked [data-reveal] rise in as the section scrolls into view. No-op with reduced motion. */
export function useReveal(scope: RefObject<HTMLElement | null>, reduced: boolean) {
  useLayoutEffect(() => {
    if (reduced || !scope.current) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 32,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      })
    }, scope)
    return () => ctx.revert()
  }, [scope, reduced])
}
