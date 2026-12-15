import { useEffect } from 'react'

/**
 * Menggeser lapisan dekoratif [data-parallax] mengikuti gulir.
 * Nilai data-parallax adalah pengali kekuatan (1 = penuh).
 */
export function useParallax(enabled = true, strength = 18) {
  useEffect(() => {
    const layers = [...document.querySelectorAll('[data-parallax]')]

    if (!layers.length) return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!enabled || reduced) {
      layers.forEach((layer) => {
        layer.style.transform = ''
      })
      return undefined
    }

    let frame = 0

    const update = () => {
      frame = 0
      const viewport = window.innerHeight

      layers.forEach((layer) => {
        const anchor = layer.parentElement || layer
        const rect = anchor.getBoundingClientRect()

        if (rect.bottom < -160 || rect.top > viewport + 160) return

        const speed = Number(layer.dataset.parallax) || 1
        const middle = rect.top + rect.height / 2
        const progress = Math.max(-1.2, Math.min(1.2, (middle - viewport / 2) / viewport))
        const shift = progress * strength * speed

        layer.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`
      })
    }

    const request = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)

    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      if (frame) window.cancelAnimationFrame(frame)
      layers.forEach((layer) => {
        layer.style.transform = ''
      })
    }
  }, [enabled, strength])
}
