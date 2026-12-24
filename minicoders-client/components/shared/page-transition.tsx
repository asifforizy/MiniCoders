"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
} from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

import Logo from "@/assets/logo";

/**
 * Diagonal Liquid Morph transition.
 *
 * A layered, organic liquid body sweeps in from the top-left corner, settles
 * over the current page while the destination loads, then carries through to
 * the bottom-right corner so the real destination page is revealed behind its
 * trailing boundary. No logo, loader, spinner or rectangular curtain is used.
 */

const COVER_MS = 450;
const REVEAL_MS = 900;
const CONTENT_ENTER_MS = 560;
const NAV_TIMEOUT_MS = 10_000;
const HISTORY_ARRIVAL_TIMEOUT_MS = 1_500;

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// Geometry is computed in viewport pixels so the shape is aspect-correct.
const FALLBACK_VIEWBOX = 1000;
const BASE_RADIUS = 0.74; // blob radius as a multiplier of the viewport diagonal
const POINT_COUNT = 24;
const FLOW_SPEED = 1.65; // ripple deformation speed (rad/s)
const START_SCALE = 0.012;
const LANDING = 0.5; // blob centre at full coverage
const START_OUTSET = 0.05; // blob starts just outside the top-left corner
const EXIT_OUTSET = 0.16; // blob drains this far past the bottom-right corner

type WipeKey = "halo" | "core";

type WipeSpec = {
  key: WipeKey;
  radiusScale: number;
  phaseOffset: number;
  variant: number;
  startScale: number;
  coverEndScale: number;
  coverDelay: number;
  coverDuration: number;
  coverRotationFrom: number;
  coverRotationTo: number;
  coverLateral: number;
  coverStretch: number;
  coverSettle: number;
  revealDelay: number;
  revealDuration: number;
  revealEndScale: number;
  revealRotationTo: number;
  revealLateral: number;
  revealStretch: number;
  revealSettle: number;
};

const WIPE_SPECS: WipeSpec[] = [
  {
    key: "halo",
    radiusScale: 1.035,
    phaseOffset: 0,
    variant: 0,
    startScale: START_SCALE,
    coverEndScale: 1.02,
    coverDelay: 0,
    coverDuration: 0.42,
    coverRotationFrom: -6,
    coverRotationTo: 2,
    coverLateral: 0.012,
    coverStretch: 1.2,
    coverSettle: 1.03,
    revealDelay: 0,
    revealDuration: 0.88,
    revealEndScale: 0.045,
    revealRotationTo: 5.2,
    revealLateral: -0.03,
    revealStretch: 1.28,
    revealSettle: 1.08,
  },
  {
    key: "core",
    radiusScale: 1.012,
    phaseOffset: 0.08,
    variant: 0.15,
    startScale: START_SCALE,
    coverEndScale: 0.95,
    coverDelay: 0.03,
    coverDuration: 0.4,
    coverRotationFrom: -4,
    coverRotationTo: 1.2,
    coverLateral: 0.008,
    coverStretch: 1.24,
    coverSettle: 1.04,
    revealDelay: 0.03,
    revealDuration: 0.85,
    revealEndScale: 0.035,
    revealRotationTo: 4,
    revealLateral: -0.024,
    revealStretch: 1.34,
    revealSettle: 1.1,
  },
];

type WipeLayerState = {
  centerX: number;
  centerY: number;
  size: number;
  rotation: number;
  stretch: number;
  // Perpendicular drift off the main diagonal, in viewport-span units.
  lateral: number;
  opacity: number;
};

type WipeLayerRef = {
  spec: WipeSpec;
  group: SVGGElement;
  path: SVGPathElement;
  state: WipeLayerState;
};

type ViewportMetrics = {
  width: number;
  height: number;
  span: number;
  axis: number;
  cos: number;
  sin: number;
  perpX: number;
  perpY: number;
};

function createMetrics(width: number, height: number): ViewportMetrics {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const axis = Math.atan2(h, w);
  const cos = Math.cos(axis);
  const sin = Math.sin(axis);

  return {
    width: w,
    height: h,
    span: Math.hypot(w, h),
    axis,
    cos,
    sin,
    perpX: -sin,
    perpY: cos,
  };
}

function degToRad(degrees: number) {
  return (degrees * Math.PI) / 180;
}

type EaseFn = (progress: number) => number;

type AppRouter = ReturnType<typeof useRouter>;
type NavigationMode = "push" | "replace";
type NavigationOptions = { scroll?: boolean };
type HistoryDirection = "back" | "forward";
type WipePhase = "idle" | "covering" | "covered" | "revealing";
type PlanSource = "router" | "pop" | "history";

type TransitionPlan = {
  id: number;
  source: PlanSource;
  baselineKey: string;
  targetKey: string | null;
};

type PendingCommit = {
  baselineKey: string;
  finish: () => void;
};

type HistoryWaiter = {
  finish: () => void;
};

type ScrollGuard = {
  outgoingY: number;
  targetY: number | null;
};

let overlayElement: HTMLElement | null = null;
let runtimeRouter: AppRouter | null = null;
let wipeLayers: WipeLayerRef[] = [];
let coverTimeline: gsap.core.Timeline | null = null;
let revealTimeline: gsap.core.Timeline | null = null;
let wipeEases: { cover: EaseFn; reveal: EaseFn } | null = null;
let contentTween: gsap.core.Tween | null = null;

let viewportMetrics = createMetrics(FALLBACK_VIEWBOX, FALLBACK_VIEWBOX);
let waveClock = 0;
let lastTickTime = 0;
let tickerActive = false;

let phase: WipePhase = "idle";
let activePlan: TransitionPlan | null = null;
let planCounter = 0;

let coverTimer: ReturnType<typeof setTimeout> | null = null;
let coverEndTime = 0;
let revealTimer: ReturnType<typeof setTimeout> | null = null;
let pendingCommit: PendingCommit | null = null;
let historyWaiter: HistoryWaiter | null = null;
let queuedNavigation: (() => void) | null = null;
let pendingRefresh = false;
let scrollGuard: ScrollGuard | null = null;
let lastCommittedKey: string | null = null;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

function normalizeRouteKey(pathname: string, search: string) {
  const cleanPath =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  const params = new URLSearchParams(search);
  params.sort();
  const query = params.toString();

  return query ? `${cleanPath}?${query}` : cleanPath;
}

function getWindowRouteKey() {
  return normalizeRouteKey(window.location.pathname, window.location.search);
}

function getTargetUrl(href: string | URL) {
  const rawHref = typeof href === "string" ? href : href.toString();

  try {
    return new URL(rawHref, window.location.href);
  } catch {
    return null;
  }
}

function setOverlayState(state: WipePhase) {
  if (!overlayElement) return;
  overlayElement.dataset.state = state;
}

function getWipeEases() {
  if (!wipeEases) {
    gsap.registerPlugin(CustomEase);
    wipeEases = {
      // Liquid sweep in: soft launch, confident glide, gentle settle.
      cover: CustomEase.create(
        "mc-liquid-cover",
        "M0,0 C0.32,0 0.56,1 1,1",
      ) as EaseFn,
      // Liquid drain: unhurried start, long smooth deceleration.
      reveal: CustomEase.create(
        "mc-liquid-reveal",
        "M0,0 C0.28,0 0.6,1 1,1",
      ) as EaseFn,
    };
  }

  return wipeEases;
}

function coverStartPoint(metrics: ViewportMetrics) {
  return {
    x: metrics.cos * metrics.span * -START_OUTSET,
    y: metrics.sin * metrics.span * -START_OUTSET,
  };
}

function coverLandingPoint(metrics: ViewportMetrics) {
  return {
    x: metrics.width * LANDING,
    y: metrics.height * LANDING,
  };
}

function exitPoint(metrics: ViewportMetrics) {
  return {
    x: metrics.width + metrics.cos * metrics.span * EXIT_OUTSET,
    y: metrics.height + metrics.sin * metrics.span * EXIT_OUTSET,
  };
}

/**
 * Build the organic liquid boundary in viewport pixels. The leading edge
 * (travel direction) keeps broad, smooth lobes while the trailing edge
 * carries choppier, higher-frequency tatters, so the two sides never mirror.
 */
function buildWipePath(
  spec: WipeSpec,
  phaseTime: number,
  state: WipeLayerState,
) {
  const metrics = viewportMetrics;
  const base = metrics.span * BASE_RADIUS * spec.radiusScale * state.size;
  const alongScale = state.stretch;
  const acrossScale = 1 / Math.pow(Math.max(state.stretch, 0.01), 0.34);
  const cx = state.centerX + metrics.perpX * state.lateral * metrics.span;
  const cy = state.centerY + metrics.perpY * state.lateral * metrics.span;
  const rotCos = Math.cos(state.rotation);
  const rotSin = Math.sin(state.rotation);
  const time = phaseTime + spec.phaseOffset;
  const tau = Math.PI * 2;
  const points: Array<[number, number]> = [];

  for (let index = 0; index < POINT_COUNT; index += 1) {
    const angle = (index / POINT_COUNT) * tau;
    // relative = 0 points along the travel diagonal (leading edge),
    // relative = PI points back at the top-left origin (trailing edge).
    const relative = angle - metrics.axis;
    const lead = 0.5 + 0.5 * Math.cos(relative);
    const trail = 1 - lead;

    // Shared slow swell that keeps the whole boundary alive.
    const swell =
      0.05 * Math.sin(2 * relative + 0.7 + time * 1.05 + spec.variant) +
      0.032 * Math.sin(3 * relative - 1.3 - time * 0.85 + spec.variant * 1.4);

    // Leading edge: broad, rounded bulge with slow rolling crests.
    const leading =
      lead *
      (0.085 +
        0.05 * Math.sin(2 * relative - time * 0.7 + spec.variant) +
        0.028 * Math.sin(4 * relative + 1.1 + time * 1.15));

    // Trailing edge: choppier, concave, higher-frequency tatters.
    const trailing =
      trail *
      (-0.04 +
        0.05 * Math.sin(5 * relative + 2.3 + time * 1.1 - spec.variant) +
        0.032 *
          Math.sin(8 * relative - 0.6 - time * 1.35 + spec.variant * 0.7) +
        0.02 * Math.sin(11 * relative + 1.7 + time * 0.95));

    const radius = base * (1 + swell + leading + trailing);
    const localX = Math.cos(angle) * radius;
    const localY = Math.sin(angle) * radius;

    // Stretch along, and thin across, the top-left -> bottom-right diagonal.
    const along = localX * metrics.cos + localY * metrics.sin;
    const across = -localX * metrics.sin + localY * metrics.cos;
    const stretchedAlong = along * alongScale;
    const stretchedAcross = across * acrossScale;
    const stretchedX =
      stretchedAlong * metrics.cos - stretchedAcross * metrics.sin;
    const stretchedY =
      stretchedAlong * metrics.sin + stretchedAcross * metrics.cos;
    const rotatedX = stretchedX * rotCos - stretchedY * rotSin;
    const rotatedY = stretchedX * rotSin + stretchedY * rotCos;

    points.push([cx + rotatedX, cy + rotatedY]);
  }

  let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;

  for (let index = 0; index < POINT_COUNT; index += 1) {
    const p0 = points[(index - 1 + POINT_COUNT) % POINT_COUNT];
    const p1 = points[index];
    const p2 = points[(index + 1) % POINT_COUNT];
    const p3 = points[(index + 2) % POINT_COUNT];

    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }

  return `${d} Z`;
}

function updateWipePaths(phaseTime: number) {
  for (const layer of wipeLayers) {
    layer.path.setAttribute(
      "d",
      buildWipePath(layer.spec, phaseTime, layer.state),
    );
    layer.group.setAttribute("opacity", String(layer.state.opacity));
  }
}

/**
 * One shared ticker keeps the liquid boundary continuously morphing while the
 * overlay is visible — including while the destination route is still loading.
 * It does nothing when the transition is idle.
 */
function liquidTicker() {
  if (phase === "idle") {
    lastTickTime = 0;
    return;
  }

  const now = performance.now() / 1000;
  const delta = lastTickTime === 0 ? 0 : Math.min(0.05, now - lastTickTime);
  lastTickTime = now;
  waveClock += delta * FLOW_SPEED;
  updateWipePaths(waveClock);
}

function refreshViewportMetrics() {
  if (typeof window === "undefined") return;

  viewportMetrics = createMetrics(window.innerWidth, window.innerHeight);

  const svg = overlayElement?.querySelector<SVGSVGElement>(
    "svg.liquid-wipe-svg",
  );
  if (svg) {
    svg.setAttribute(
      "viewBox",
      `0 0 ${viewportMetrics.width} ${viewportMetrics.height}`,
    );
  }
}

function handleViewportResize() {
  if (phase !== "idle") return;
  refreshViewportMetrics();
}

function killTransitionAnimations() {
  coverTimeline?.kill();
  revealTimeline?.kill();
  coverTimeline = null;
  revealTimeline = null;
}

function resetLayersToCoverStart() {
  const start = coverStartPoint(viewportMetrics);

  for (const layer of wipeLayers) {
    const { spec, state } = layer;
    state.centerX = start.x;
    state.centerY = start.y;
    state.size = spec.startScale;
    state.rotation = degToRad(spec.coverRotationFrom);
    state.stretch = 1;
    state.lateral = 0;
    state.opacity = 0;
  }
}

function beginCoverAnimation() {
  if (!overlayElement || wipeLayers.length === 0) return;

  refreshViewportMetrics();
  killTransitionAnimations();

  const eases = getWipeEases();
  const metrics = viewportMetrics;
  const start = coverStartPoint(metrics);
  const landing = coverLandingPoint(metrics);
  const startPhase = Math.random() * Math.PI * 2;

  setOverlayState("idle");

  for (const layer of wipeLayers) {
    const { spec, state } = layer;
    state.centerX = start.x;
    state.centerY = start.y;
    state.size = spec.startScale;
    state.rotation = degToRad(spec.coverRotationFrom);
    state.stretch = 1;
    state.lateral = 0;
    state.opacity = 1;
  }

  waveClock = startPhase;
  updateWipePaths(waveClock);
  void overlayElement.offsetWidth;
  setOverlayState("covering");

  const timeline = gsap.timeline();
  coverTimeline = timeline;

  for (const layer of wipeLayers) {
    const spec = layer.spec;
    const startAt = spec.coverDelay;
    const half = startAt + spec.coverDuration * 0.5;

    timeline.to(
      layer.state,
      {
        centerX: landing.x,
        centerY: landing.y,
        size: spec.coverEndScale,
        rotation: degToRad(spec.coverRotationTo),
        duration: spec.coverDuration,
        ease: eases.cover,
      },
      startAt,
    );
    timeline.to(
      layer.state,
      {
        lateral: spec.coverLateral,
        duration: spec.coverDuration,
        ease: eases.cover,
      },
      startAt,
    );
    timeline.to(
      layer.state,
      {
        stretch: spec.coverStretch,
        duration: spec.coverDuration * 0.5,
        ease: "sine.inOut",
      },
      startAt,
    );
    timeline.to(
      layer.state,
      {
        stretch: spec.coverSettle,
        duration: spec.coverDuration * 0.5,
        ease: "sine.inOut",
      },
      half,
    );
  }
}

function beginRevealAnimation() {
  if (!overlayElement || wipeLayers.length === 0) return;

  refreshViewportMetrics();
  killTransitionAnimations();

  const eases = getWipeEases();
  const metrics = viewportMetrics;
  const landing = coverLandingPoint(metrics);
  const exit = exitPoint(metrics);

  for (const layer of wipeLayers) {
    const { spec, state } = layer;
    state.centerX = landing.x;
    state.centerY = landing.y;
    state.size = spec.coverEndScale;
    state.rotation = degToRad(spec.coverRotationTo);
    state.stretch = spec.coverSettle;
    state.lateral = spec.coverLateral;
    state.opacity = 1;
  }

  updateWipePaths(waveClock);

  const timeline = gsap.timeline();
  revealTimeline = timeline;

  for (const layer of wipeLayers) {
    const spec = layer.spec;
    const startAt = spec.revealDelay;
    const half = startAt + spec.revealDuration * 0.5;

    timeline.to(
      layer.state,
      {
        centerX: exit.x,
        centerY: exit.y,
        size: spec.revealEndScale,
        rotation: degToRad(spec.revealRotationTo),
        duration: spec.revealDuration,
        ease: eases.reveal,
      },
      startAt,
    );
    timeline.to(
      layer.state,
      {
        lateral: spec.revealLateral,
        duration: spec.revealDuration,
        ease: eases.reveal,
      },
      startAt,
    );
    timeline.to(
      layer.state,
      {
        stretch: spec.revealStretch,
        duration: spec.revealDuration * 0.5,
        ease: "sine.inOut",
      },
      startAt,
    );
    timeline.to(
      layer.state,
      {
        stretch: spec.revealSettle,
        duration: spec.revealDuration * 0.5,
        ease: "sine.inOut",
      },
      half,
    );
    timeline.to(
      layer.state,
      {
        opacity: 0,
        duration: 0.2,
        ease: "power1.in",
      },
      startAt + spec.revealDuration - 0.2,
    );
  }
}

function clearTimer(timer: ReturnType<typeof setTimeout> | null) {
  if (timer) clearTimeout(timer);
}

function cancelPendingCommit() {
  if (!pendingCommit) return;

  const commit = pendingCommit;
  pendingCommit = null;
  commit.finish();
}

function cancelHistoryWaiter() {
  if (!historyWaiter) return;

  const waiter = historyWaiter;
  historyWaiter = null;
  waiter.finish();
}

function clearContentTween() {
  if (!contentTween) return;
  contentTween.kill();
  contentTween = null;
}

function findVisibleWrapper() {
  const wrappers = document.querySelectorAll<HTMLElement>(
    "[data-page-transition]",
  );

  for (const wrapper of wrappers) {
    if (wrapper.getClientRects().length > 0) return wrapper;
  }

  return null;
}

/** Destination page settles with a subtle fade and upward drift. */
function animateContentIn() {
  if (prefersReducedMotion()) return;

  const wrapper = findVisibleWrapper();
  if (!wrapper) return;

  clearContentTween();
  contentTween = gsap.fromTo(
    wrapper,
    { opacity: 0.72, y: 16 },
    {
      opacity: 1,
      y: 0,
      duration: CONTENT_ENTER_MS / 1000,
      ease: "power3.out",
      clearProps: "opacity,transform",
      onComplete: () => {
        contentTween = null;
      },
    },
  );
}

function scheduleContentIn() {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (phase === "idle" || phase === "revealing") {
        animateContentIn();
      }
    });
  });
}

function nextPaint() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

function handleScrollGuard() {
  if (!scrollGuard) return;

  const currentY = window.scrollY;
  if (Math.abs(currentY - scrollGuard.outgoingY) < 1) return;

  // The browser restores the destination entry's scroll shortly after
  // popstate. Capture it for the incoming page, but keep the outgoing page
  // at its current scroll while the liquid covers it.
  scrollGuard.targetY = currentY;
  window.scrollTo(0, scrollGuard.outgoingY);
}

function beginScrollGuard() {
  if (scrollGuard) return;

  scrollGuard = { outgoingY: window.scrollY, targetY: null };
  window.addEventListener("scroll", handleScrollGuard, true);
}

function endScrollGuard(restoreTarget: boolean) {
  if (!scrollGuard) return;

  const guard = scrollGuard;
  scrollGuard = null;
  window.removeEventListener("scroll", handleScrollGuard, true);

  if (
    restoreTarget &&
    guard.targetY !== null &&
    Math.abs(window.scrollY - guard.targetY) >= 1
  ) {
    window.scrollTo(0, guard.targetY);
  }
}

/**
 * Re-dispatch a browser history traversal after the liquid has covered the
 * viewport. Next's popstate listener does not check `isTrusted`, so it
 * restores the route from the current URL and history entry state while the
 * outgoing page is hidden.
 */
function replayPopState(state: unknown) {
  window.dispatchEvent(new PopStateEvent("popstate", { state }));
}

function waitForRouteChange(planId: number, baselineKey: string) {
  if (lastCommittedKey !== baselineKey) return Promise.resolve();

  return new Promise<void>((resolve) => {
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (pendingCommit?.finish === finish) pendingCommit = null;
      resolve();
    };

    const timeout = setTimeout(finish, NAV_TIMEOUT_MS);
    pendingCommit = { baselineKey, finish };

    if (planId !== planCounter) finish();
  });
}

function waitForHistoryTarget(plan: TransitionPlan) {
  if (plan.targetKey) return Promise.resolve();

  return new Promise<void>((resolve) => {
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (historyWaiter?.finish === finish) historyWaiter = null;
      resolve();
    };

    const timeout = setTimeout(finish, HISTORY_ARRIVAL_TIMEOUT_MS);
    historyWaiter = { finish };
  });
}

function notifyRouteCommit(pathname: string, search: string) {
  const key = normalizeRouteKey(pathname, search);
  const previousKey = lastCommittedKey;
  lastCommittedKey = key;

  if (pendingCommit && key !== pendingCommit.baselineKey) {
    const commit = pendingCommit;
    pendingCommit = null;
    commit.finish();
  }

  if (!previousKey || previousKey === key) return;

  if (phase === "revealing" || phase === "idle") {
    // Keep the incoming page animation in sync if the route changes while the
    // liquid is revealing, or if navigation happened outside the transition.
    scheduleContentIn();
  }
}

function finishTransition(plan: TransitionPlan) {
  if (plan.id !== planCounter) return;

  killTransitionAnimations();
  phase = "idle";
  activePlan = null;
  setOverlayState("idle");

  const queued = queuedNavigation;
  queuedNavigation = null;
  queued?.();
}

function startReveal(plan: TransitionPlan) {
  if (plan.id !== planCounter || !activePlan) return;

  endScrollGuard(true);
  phase = "revealing";
  beginRevealAnimation();
  setOverlayState("revealing");
  animateContentIn();

  clearTimer(revealTimer);
  revealTimer = setTimeout(() => {
    if (plan.id !== planCounter || phase !== "revealing") return;
    finishTransition(plan);
  }, REVEAL_MS + 20);
}

async function completePlanAfterCover(plan: TransitionPlan) {
  if (plan.id !== planCounter || !activePlan) return;

  if (plan.source === "history" && !plan.targetKey) {
    await waitForHistoryTarget(plan);
    if (plan.id !== planCounter || !activePlan) return;
  }

  // A history traversal with no target usually means there was nowhere to go.
  if (plan.targetKey === null) {
    await nextPaint();
    if (plan.id !== planCounter || !activePlan) return;
    startReveal(plan);
    return;
  }

  const alreadyAtTarget = lastCommittedKey === plan.targetKey;

  if (!alreadyAtTarget) {
    await waitForRouteChange(plan.id, plan.baselineKey);
    if (plan.id !== planCounter || !activePlan) return;
  }

  await nextPaint();
  if (plan.id !== planCounter || !activePlan) return;

  startReveal(plan);
}

type StartPlanInput = {
  source: PlanSource;
  targetKey: string | null;
  baselineKey?: string;
  action?: () => void;
};

function startPlan({ source, targetKey, baselineKey, action }: StartPlanInput) {
  if (!overlayElement) {
    action?.();
    return;
  }

  clearTimer(coverTimer);
  clearTimer(revealTimer);
  cancelPendingCommit();
  cancelHistoryWaiter();
  pendingRefresh = false;

  const id = ++planCounter;
  const plan: TransitionPlan = {
    id,
    source,
    baselineKey: baselineKey ?? lastCommittedKey ?? getWindowRouteKey(),
    targetKey,
  };

  activePlan = plan;
  phase = "covering";
  coverEndTime = performance.now() + COVER_MS;
  beginCoverAnimation();

  coverTimer = setTimeout(() => {
    if (plan.id !== planCounter || !activePlan) return;

    phase = "covered";
    setOverlayState("covered");

    try {
      action?.();
    } catch {
      // If navigation fails, still lift the liquid after the covered frame.
      pendingRefresh = false;
      if (plan.id === planCounter && activePlan) {
        void nextPaint().then(() => {
          if (plan.id === planCounter && activePlan) startReveal(plan);
        });
      }
      return;
    }

    if (pendingRefresh && runtimeRouter) {
      pendingRefresh = false;
      runtimeRouter.refresh();
    }

    void completePlanAfterCover(plan);
  }, COVER_MS);
}

function preemptWithPop(targetKey: string, popState: unknown) {
  const baselineKey = lastCommittedKey ?? getWindowRouteKey();

  cancelPendingCommit();
  cancelHistoryWaiter();
  pendingRefresh = false;

  if (phase === "covering") {
    // Keep the current cover animation running; only swap the pending
    // destination and let the popstate navigation settle behind the liquid.
    const remaining = Math.max(0, coverEndTime - performance.now());
    const id = ++planCounter;
    const plan: TransitionPlan = {
      id,
      source: "pop",
      baselineKey,
      targetKey,
    };

    clearTimer(coverTimer);
    activePlan = plan;

    coverTimer = setTimeout(() => {
      if (plan.id !== planCounter || !activePlan) return;
      phase = "covered";
      setOverlayState("covered");
      replayPopState(popState);
      void completePlanAfterCover(plan);
    }, remaining);
    return;
  }

  if (phase === "covered") {
    const id = ++planCounter;
    const plan: TransitionPlan = {
      id,
      source: "pop",
      baselineKey,
      targetKey,
    };

    activePlan = plan;
    setOverlayState("covered");
    replayPopState(popState);
    void completePlanAfterCover(plan);
  }
}

function handlePopState(event: PopStateEvent) {
  // Synthetic events are the delayed replay we dispatch after the liquid
  // covers the page; let Next's own listener handle them.
  if (!event.isTrusted) return;
  if (!overlayElement) return;

  if (prefersReducedMotion()) {
    if (phase !== "idle") {
      clearTimer(coverTimer);
      clearTimer(revealTimer);
      cancelPendingCommit();
      cancelHistoryWaiter();
      clearContentTween();
      endScrollGuard(true);
      planCounter++;
      phase = "idle";
      activePlan = null;
      setOverlayState("idle");
    }
    return;
  }

  // While revealing, let the current liquid finish lifting. The route commit
  // observer retriggers the content entrance if the page changes mid-reveal.
  if (phase === "revealing") return;

  const targetKey = getWindowRouteKey();

  if (phase === "idle") {
    // Hash-only history entries and same-route state changes should not
    // trigger the transition.
    if (lastCommittedKey !== null && targetKey === lastCommittedKey) return;

    // Stop Next's popstate listener for now and replay it once the liquid has
    // covered the outgoing page.
    event.stopImmediatePropagation();
    beginScrollGuard();
    startPlan({
      source: "pop",
      targetKey,
      baselineKey: lastCommittedKey ?? targetKey,
      action: () => replayPopState(event.state),
    });
    return;
  }

  if (phase === "covering") {
    event.stopImmediatePropagation();
    beginScrollGuard();
    preemptWithPop(targetKey, event.state);
    return;
  }

  if (phase === "covered") {
    event.stopImmediatePropagation();
    beginScrollGuard();

    if (activePlan?.source === "history" && !activePlan.targetKey) {
      activePlan.targetKey = targetKey;
      activePlan.baselineKey = lastCommittedKey ?? targetKey;
      cancelHistoryWaiter();
      replayPopState(event.state);
      return;
    }

    preemptWithPop(targetKey, event.state);
  }
}

function navigateNow(
  router: AppRouter,
  targetHref: string,
  mode: NavigationMode,
  options?: NavigationOptions,
) {
  if (mode === "replace") {
    router.replace(targetHref, options);
  } else {
    router.push(targetHref, options);
  }
}

function requestNavigation(
  router: AppRouter,
  href: string | URL,
  mode: NavigationMode,
  options?: NavigationOptions,
) {
  if (typeof window === "undefined") return;

  const url = getTargetUrl(href);
  if (!url) return;

  const targetHref = `${url.pathname}${url.search}${url.hash}`;
  const isInternal =
    url.origin === window.location.origin &&
    (url.protocol === "http:" || url.protocol === "https:");

  if (!isInternal || url.pathname.startsWith("/api/")) {
    navigateNow(router, url.href, mode, options);
    return;
  }

  const targetKey = normalizeRouteKey(url.pathname, url.search);
  const currentKey = getWindowRouteKey();

  // Same-route links (for example hash anchors) keep native browser behavior.
  if (targetKey === currentKey) {
    navigateNow(router, targetHref, mode, options);
    return;
  }

  if (prefersReducedMotion()) {
    navigateNow(router, targetHref, mode, options);
    return;
  }

  if (phase !== "idle") {
    if (phase === "revealing") {
      queuedNavigation = () => {
        requestNavigation(router, href, mode, options);
      };
    }
    return;
  }

  startPlan({
    source: "router",
    targetKey,
    action: () => navigateNow(router, targetHref, mode, options),
  });
}

function requestHistory(router: AppRouter, direction: HistoryDirection) {
  if (typeof window === "undefined") return;

  if (prefersReducedMotion()) {
    if (direction === "back") router.back();
    else router.forward();
    return;
  }

  if (phase !== "idle") {
    if (phase === "revealing") {
      queuedNavigation = () => requestHistory(router, direction);
    }
    return;
  }

  startPlan({
    source: "history",
    targetKey: null,
    action: () => {
      if (direction === "back") router.back();
      else router.forward();
    },
  });
}

function handleDocumentClick(event: MouseEvent) {
  if (event.defaultPrevented) return;
  if (event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const eventTarget = event.target;
  const targetElement =
    eventTarget instanceof Element
      ? eventTarget
      : eventTarget instanceof Node
        ? eventTarget.parentElement
        : null;

  const anchor = targetElement?.closest<HTMLAnchorElement>("a[href]");
  if (!anchor) return;
  if (anchor.target && anchor.target !== "_self") return;
  if (anchor.hasAttribute("download")) return;

  const url = getTargetUrl(anchor.href);
  if (!url) return;
  if (url.origin !== window.location.origin) return;
  if (url.protocol !== "http:" && url.protocol !== "https:") return;
  if (url.pathname.startsWith("/api/")) return;

  const targetKey = normalizeRouteKey(url.pathname, url.search);
  const currentKey = getWindowRouteKey();

  // Swallow route-changing clicks while a transition is running, including
  // clicks on the current route (such as the logo), to avoid navigation races.
  if (phase !== "idle") {
    event.preventDefault();
    return;
  }

  // Do not intercept hash-only or same-route links.
  if (targetKey === currentKey) return;

  if (prefersReducedMotion()) return;

  // Stop Next's Link handler (which checks defaultPrevented) and the native
  // anchor navigation, while still letting user onClick handlers run.
  event.preventDefault();

  const router = runtimeRouter;
  if (!router) return;

  requestNavigation(router, `${url.pathname}${url.search}${url.hash}`, "push");
}

function collectWipeLayers(overlay: HTMLElement) {
  wipeLayers = [];

  for (const spec of WIPE_SPECS) {
    const group = overlay.querySelector<SVGGElement>(
      `[data-wipe-layer="${spec.key}"]`,
    );
    const path = group?.querySelector<SVGPathElement>("path");
    if (group && path) {
      wipeLayers.push({
        spec,
        group,
        path,
        state: {
          centerX: 0,
          centerY: 0,
          size: spec.startScale,
          rotation: degToRad(spec.coverRotationFrom),
          stretch: 1,
          lateral: 0,
          opacity: 0,
        },
      });
    }
  }
}

function registerRuntime(overlay: HTMLElement, router: AppRouter) {
  overlayElement = overlay;
  runtimeRouter = router;
  lastCommittedKey = getWindowRouteKey();

  refreshViewportMetrics();
  collectWipeLayers(overlay);
  resetLayersToCoverStart();
  updateWipePaths(0);
  setOverlayState("idle");

  if (!tickerActive) {
    gsap.ticker.add(liquidTicker);
    tickerActive = true;
  }

  document.addEventListener("click", handleDocumentClick, true);
  window.addEventListener("popstate", handlePopState, true);
  window.addEventListener("resize", handleViewportResize);
}

function unregisterRuntime() {
  document.removeEventListener("click", handleDocumentClick, true);
  window.removeEventListener("popstate", handlePopState, true);
  window.removeEventListener("resize", handleViewportResize);

  if (tickerActive) {
    gsap.ticker.remove(liquidTicker);
    tickerActive = false;
  }

  clearTimer(coverTimer);
  clearTimer(revealTimer);
  coverTimer = null;
  revealTimer = null;

  killTransitionAnimations();
  clearContentTween();
  cancelPendingCommit();
  cancelHistoryWaiter();
  endScrollGuard(false);

  planCounter++;
  phase = "idle";
  activePlan = null;
  queuedNavigation = null;
  pendingRefresh = false;

  setOverlayState("idle");
  wipeLayers = [];
  overlayElement = null;
  runtimeRouter = null;
}

function RouteCommitObserver() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    notifyRouteCommit(pathname, search);
  }, [pathname, search]);

  return null;
}

/**
 * Global liquid wipe overlay. Mount once in the root layout so every route
 * group shares the same transition and the underlying layouts stay mounted.
 */
export function CurtainTransition() {
  const router = useRouter();
  const overlayRef = useRef<HTMLDivElement>(null);
  const routerRef = useRef(router);

  useEffect(() => {
    routerRef.current = router;
    if (overlayElement) runtimeRouter = router;
  }, [router]);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    registerRuntime(overlay, routerRef.current);
    return unregisterRuntime;
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <RouteCommitObserver />
      </Suspense>

      <div
        ref={overlayRef}
        className="liquid-wipe"
        data-state="idle"
        aria-hidden="true"
      >
        <svg
          className="liquid-wipe-svg"
          viewBox={`0 0 ${FALLBACK_VIEWBOX} ${FALLBACK_VIEWBOX}`}
          preserveAspectRatio="none"
          focusable="false"
          aria-hidden="true"
        >
          {WIPE_SPECS.map((spec) => (
            <g
              key={spec.key}
              className={`liquid-wipe-layer liquid-wipe-${spec.key}`}
              data-wipe-layer={spec.key}
            >
              <path
                d={buildWipePath(spec, 0, {
                  centerX: 0,
                  centerY: 0,
                  size: spec.startScale,
                  rotation: degToRad(spec.coverRotationFrom),
                  stretch: 1,
                  lateral: 0,
                  opacity: 0,
                })}
              />
            </g>
          ))}
        </svg>
        <div className="liquid-wipe-brand">
          <Logo width={46} height={33} className="liquid-wipe-logo" />
          <span>MiniCoders</span>
        </div>
      </div>
    </>
  );
}

/**
 * Drop-in replacement for Next's `useRouter` that plays the liquid sweep
 * before programmatic push/replace/back/forward navigation. `refresh` and
 * `prefetch` behave like Next's router and are never wrapped.
 */
export function useCurtainRouter() {
  const router = useRouter();

  return useMemo(
    () => ({
      push(href: string | URL, options?: NavigationOptions) {
        requestNavigation(router, href, "push", options);
      },
      replace(href: string | URL, options?: NavigationOptions) {
        requestNavigation(router, href, "replace", options);
      },
      back() {
        requestHistory(router, "back");
      },
      forward() {
        requestHistory(router, "forward");
      },
      refresh() {
        if (phase !== "idle") {
          pendingRefresh = true;
          return;
        }
        router.refresh();
      },
      prefetch(href: string | URL) {
        router.prefetch(typeof href === "string" ? href : href.toString());
      },
    }),
    [router],
  );
}

/**
 * Page wrapper rendered by route-group templates. Kept as a stable hook for
 * the destination content's fade/settle animation. Layout chrome stays mounted.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <div data-page-transition="" className="page-transition">
      {children}
    </div>
  );
}
