"use client";

import type { ReactNode } from "react";
import { ViewTransition } from "react";

const FALLBACK_CLASS = "page-fallback-enter";

// Next's popstate restore bypasses React transitions, so browser back/forward
// does not trigger a React ViewTransition. Animate the newly visible route
// wrapper after the restore commit instead.
let popNavigationId = 0;
let clearFallback: (() => void) | null = null;

function findVisibleWrapper(): HTMLElement | null {
  const wrappers = document.querySelectorAll<HTMLElement>(
    "[data-page-transition]",
  );

  for (const wrapper of wrappers) {
    if (wrapper.getClientRects().length > 0) return wrapper;
  }

  return null;
}

function animatePopNavigation() {
  const id = ++popNavigationId;

  requestAnimationFrame(() => {
    if (id !== popNavigationId) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const wrapper = findVisibleWrapper();
    if (!wrapper) return;

    clearFallback?.();
    // Restart the animation on rapid back/forward presses.
    void wrapper.offsetWidth;
    wrapper.classList.add(FALLBACK_CLASS);

    const clear = () => {
      wrapper.classList.remove(FALLBACK_CLASS);
      wrapper.removeEventListener("animationend", clear);
      clearFallback = null;
    };

    wrapper.addEventListener("animationend", clear);
    clearFallback = () => {
      wrapper.removeEventListener("animationend", clear);
      wrapper.classList.remove(FALLBACK_CLASS);
      clearFallback = null;
    };
  });
}

if (typeof window !== "undefined") {
  window.addEventListener("popstate", animatePopNavigation);
}

/**
 * Shared route transition wrapper. Used from `template.tsx` files so layouts
 * (navbar, footer, admin shell) stay mounted while page content animates in.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter="page-enter"
      exit="page-exit"
      update="page-update"
      default="none"
    >
      <div data-page-transition="">{children}</div>
    </ViewTransition>
  );
}
