"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

export function LoadingSpinner() {
  const spinnerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (spinnerRef.current) {
      gsap.to(spinnerRef.current, {
        rotation: 360,
        duration: 1,
        repeat: -1,
        ease: "linear",
      })
    }
  }, [])

  return (
    <div className="flex items-center justify-center py-12">
      <div ref={spinnerRef} className="h-8 w-8 rounded-full border-4 border-primary/20 border-t-primary" />
    </div>
  )
}
