"use client"

import type { MouseEvent } from "react"
import { flushSync } from "react-dom"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

type ViewTransitionLike = {
  ready: Promise<void>
  finished: Promise<void>
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (
    callback: () => void | Promise<void>
  ) => ViewTransitionLike
}

/**
 * Applies the next theme through the existing next-themes provider and resolves
 * once the root element actually carries the new theme class, so the View
 * Transition snapshot captures the fully updated page (no partial flash).
 */
function applyThemeAndWait(
  setTheme: (theme: string) => void,
  nextTheme: string
): Promise<void> {
  return new Promise<void>((resolve) => {
    const root = document.documentElement

    flushSync(() => setTheme(nextTheme))

    if (root.classList.contains(nextTheme)) {
      resolve()
      return
    }

    let timeoutId = 0
    const observer = new MutationObserver(() => {
      if (!root.classList.contains(nextTheme)) return
      observer.disconnect()
      window.clearTimeout(timeoutId)
      resolve()
    })

    observer.observe(root, { attributes: true, attributeFilter: ["class"] })

    // Safety net: never leave the View Transition waiting forever.
    timeoutId = window.setTimeout(() => {
      observer.disconnect()
      resolve()
    }, 150)
  })
}

const POLYGON_POINTS = 64
const BLOB_KEYFRAMES = 13
const PHASE_STEP = 0.55

// Tracks rapid toggles so only the latest transition clears the theme marker.
let themeTransitionId = 0

/**
 * Builds an organic, water-like blob as a polygon around the origin point.
 * Layered harmonics keep the boundary irregular but smooth, and shifting the
 * phase across keyframes makes the edge ripple as it expands. The minimum
 * possible wobble is ~0.8, so callers must pass a radius with enough margin
 * that the final blob fully covers the viewport.
 */
function buildOrganicBlob(
  cx: number,
  cy: number,
  radius: number,
  phase: number
): string {
  const points: string[] = []

  for (let i = 0; i < POLYGON_POINTS; i++) {
    const angle = (i / POLYGON_POINTS) * Math.PI * 2
    const wobble =
      1 +
      0.08 * Math.sin(3 * angle + phase) +
      0.05 * Math.sin(5 * angle - 1.7 * phase + 0.6) +
      0.032 * Math.cos(7 * angle + 2.2 * phase + 1.1) +
      0.02 * Math.sin(11 * angle - 0.9 * phase + 2.4)
    const distance = radius * wobble
    const px = cx + Math.cos(angle) * distance
    const py = cy + Math.sin(angle) * distance
    points.push(`${px.toFixed(1)}px ${py.toFixed(1)}px`)
  }

  return `polygon(${points.join(", ")})`
}

export function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  const handleToggle = (event: MouseEvent<HTMLButtonElement>) => {
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark"
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    const doc = document as DocumentWithViewTransition

    if (!doc.startViewTransition || prefersReducedMotion) {
      setTheme(nextTheme)
      return
    }

    // Origin: exact center of the clicked toggle button.
    const rect = event.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const maxCornerDistance = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )
    // The blob can dip to ~0.8x the base radius between ripples; 1.3x keeps
    // the final shape fully beyond the farthest viewport corner.
    const finalRadius = maxCornerDistance * 1.3
    const duration = Math.round(
      Math.min(1400, Math.max(1100, maxCornerDistance * 0.95))
    )

    const keyframes = Array.from({ length: BLOB_KEYFRAMES }, (_, index) => {
      const progress = index / (BLOB_KEYFRAMES - 1)

      return {
        offset: progress,
        clipPath: buildOrganicBlob(
          x,
          y,
          finalRadius * progress,
          index * PHASE_STEP
        ),
      }
    })

    const root = document.documentElement
    const transitionId = ++themeTransitionId
    root.setAttribute("data-theme-transition", "")

    const transition = doc.startViewTransition(() =>
      applyThemeAndWait(setTheme, nextTheme)
    )

    transition.ready
      .then(() => {
        root.animate(keyframes, {
          duration,
          easing: "cubic-bezier(0.3, 0.25, 0.2, 1)",
          fill: "none",
          pseudoElement: "::view-transition-new(root)",
        } as KeyframeAnimationOptions)
      })
      .catch(() => {
        // Transition was skipped or interrupted; the theme change still applies.
      })

    // Prevent unhandled rejections when a transition is skipped, and clear the
    // marker once the latest transition finishes.
    transition.finished
      .catch(() => {})
      .finally(() => {
        if (transitionId === themeTransitionId) {
          root.removeAttribute("data-theme-transition")
        }
      })
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      className="relative size-9 rounded-lg"
      onClick={handleToggle}
    >
      <Sun className="size-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
      <Moon className="absolute inset-0 m-auto size-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
    </Button>
  )
}
