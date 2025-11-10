"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

export function useGsapFadeIn(delay = 0) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(ref.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, delay, ease: "power3.out" })
    }
  }, [delay])

  return ref
}

export function useGsapStagger(selector: string, staggerDelay = 0.1) {
  const containerRef = useRef<HTMLDivElement>(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (containerRef.current && !hasAnimated.current) {
      const elements = containerRef.current.querySelectorAll(selector)
      if (elements.length > 0) {
        gsap.fromTo(
          elements,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: staggerDelay,
            ease: "power3.out",
          },
        )
        hasAnimated.current = true
      }
    }
  })

  return containerRef
}

export function useGsapStaggerOnChange(selector: string, dependencies: any[], staggerDelay = 0.1) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (containerRef.current) {
      const elements = containerRef.current.querySelectorAll(selector)
      if (elements.length > 0) {
        gsap.fromTo(
          elements,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: staggerDelay,
            ease: "power3.out",
          },
        )
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies)

  return containerRef
}

export function animateModal(element: HTMLElement, isOpen: boolean) {
  if (isOpen) {
    gsap.fromTo(element, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.7)" })
  } else {
    gsap.to(element, { scale: 0.9, opacity: 0, duration: 0.2, ease: "power2.in" })
  }
}

export function animateButton(element: HTMLElement) {
  gsap.to(element, {
    scale: 0.95,
    duration: 0.1,
    yoyo: true,
    repeat: 1,
    ease: "power2.inOut",
  })
}
