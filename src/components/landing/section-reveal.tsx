"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

type SectionRevealProps = {
  children: ReactNode
  delayMs?: number
  className?: string
}

// "shown": the server HTML and the state without JavaScript; content is always visible.
// "waiting": after hydration, for a section still below the viewport; it fades in when reached.
type RevealState = "shown" | "waiting" | "revealed"

export function SectionReveal({ children, delayMs = 0, className }: SectionRevealProps) {
  const [state, setState] = useState<RevealState>("shown")
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const element = containerRef.current
    if (!element || typeof IntersectionObserver === "undefined") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // Already on screen: leave it as it is, never hide what the visitor is looking at.
    if (element.getBoundingClientRect().top < window.innerHeight) return

    setState("waiting")
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setState("revealed")
        observer.disconnect()
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      style={state === "revealed" ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={cn(
        state !== "shown" && "motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out",
        state === "waiting" ? "opacity-0 motion-safe:translate-y-6" : "opacity-100 motion-safe:translate-y-0",
        className,
      )}
    >
      {children}
    </div>
  )
}
