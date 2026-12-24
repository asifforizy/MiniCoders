"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

import Logo from "@/assets/logo";

const COVER_MS = 1_060;
const REVEAL_MS = 1_030;
const CONTENT_ENTER_MS = 460;
const NAV_TIMEOUT_MS = 10_000;
const HISTORY_ARRIVAL_TIMEOUT_MS = 1_500;

const CONTENT_ENTER_CLASS = "page-content-enter";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// Fallback viewBox used before the real viewport is measured on the client.
const WAVE_VIEWBOX = 1000;
const WAVE_BASE_RADIUS = 0.68; // multiplier of the viewport diagonal
const WAVE_POINT_COUNT = 22;
const WAVE_FLOW_SPEED = 1.85;
// The liquid always launches from the top-left corner and drains past the
// bottom-right corner, so the cover and reveal paths are never a mirror.
const WAVE_START_OFFSET = -0.045; // small lead-in from outside the top-left corner
const WAVE_LANDING = 0.52; // cover settles this far along the diagonal
const WAVE_EXIT_OFFSET = 0.16; // reveal drains this far past bottom-right
const WAVE_START_SCALE = 0.012;

type WaveKey = "halo" | "mid" | "core";

type WaveSpec = {
  key: WaveKey;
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

const WAVE_SPECS: WaveSpec[] = [
  {
    key: "halo",
    radiusScale: 1.035,
    phaseOffset: 0,
    variant: 0,
    startScale: WAVE_START_SCALE,
    coverEndScale: 1.16,
    coverDelay: 0,
    coverDuration: 1.02,
    coverRotationFrom: -5.5,
    coverRotationTo: 1.6,
    coverLateral: 0.018,
    coverStretch: 1.24,
    coverSettle: 1.04,
    revealDelay: 0,
    revealDuration: 1.0,
    revealEndScale: 0.05,
    revealRotationTo: 5.2,
    revealLateral: -0.035,
    revealStretch: 1.34,
    revealSettle: 1.1,
  },
  {
    key: "mid",
    radiusScale: 1.015,
    phaseOffset: 0.06,
    variant: 0.12,
    startScale: WAVE_START_SCALE,
    coverEndScale: 1.12,
    coverDelay: 0.02,
    coverDuration: 1.0,
    coverRotationFrom: -4,
    coverRotationTo: 1.1,
    coverLateral: 0.014,
    coverStretch: 1.27,
    coverSettle: 1.05,
    revealDelay: 0.02,
    revealDuration: 0.98,
    revealEndScale: 0.045,
    revealRotationTo: 4.2,
    revealLateral: -0.03,
    revealStretch: 1.4,
    revealSettle: 1.12,
  },
  {
    key: "core",
    radiusScale: 1,
    phaseOffset: 0.12,
    variant: 0.24,
    startScale: WAVE_START_SCALE,
    coverEndScale: 1.08,
    coverDelay: 0.04,
    coverDuration: 0.98,
    coverRotationFrom: -2.4,
    coverRotationTo: 0.6,
    coverLateral: 0.01,
    coverStretch: 1.3,
    coverSettle: 1.06,
    revealDelay: 0.04,
    revealDuration: 0.95,
    revealEndScale: 0.04,
    revealRotationTo: 3.2,
    revealLateral: -0.025,
    revealStretch: 1.46,
    revealSettle: 1.14,
  },
];

type WaveLayerState = {
  centerX: number;
  centerY: number;
  size: number;
  rotation: number;
  stretch: number;
  // Perpendicular drift off the main diagonal, in viewport-span units.
  lateral: number;
  opacity: number;
};

function degToRad(degrees: number) {
  return (degrees * Math.PI) / 180;
}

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

let viewportMetrics = createMetrics(WAVE_VIEWBOX, WAVE_VIEWBOX);

function coverStartPoint() {
  const { cos, sin, span } = viewportMetrics;
  return {
    x: cos * span * WAVE_START_OFFSET,
    y: sin * span * WAVE_START_OFFSET,
  };
}

function coverLandingPoint() {
  const { width, height } = viewportMetrics;
  return { x: width * WAVE_LANDING, y: height * WAVE_LANDING };
}

function exitPoint() {
  const { width, height, cos, sin, span } = viewportMetrics;
  return {
    x: width + cos * span * WAVE_EXIT_OFFSET,
    y: height + sin * span * WAVE_EXIT_OFFSET,
  };
}

type WaveLayerRef = {
  spec: WaveSpec;
  group: SVGGElement;
  path: SVGPathElement;
  state: WaveLayerState;
};

type EaseFn = (progress: number) => number;

type AppRouter = ReturnType<typeof useRouter>;
type NavigationMode = "push" | "replace";
type NavigationOptions = { scroll?: boolean };
type HistoryDirection = "back" | "forward";
type CurtainPhase = "idle" | "covering" | "covered" | "revealing";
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

let overlayElement: HTMLElement | null = null;
let runtimeRouter: AppRouter | null = null;
let waveLayers: WaveLayerRef[] = [];
let coverTimeline: gsap.core.Timeline | null = null;
let revealTimeline: gsap.core.Timeline | null = null;
let curtainEases: { cover: EaseFn; reveal: EaseFn } | null = null;
let currentWavePhase = 0;

let phase: CurtainPhase = "idle";
let activePlan: TransitionPlan | null = null;
let planCounter = 0;

let coverTime = 0;
let coverTimer: ReturnType<typeof setTimeout> | null = null;
let revealTimer: ReturnType<typeof setTimeout> | null = null;
let pendingCommit: PendingCommit | null = null;
let historyWaiter: HistoryWaiter | null = null;
let contentCleanup: (() => void) | null = null;
let contentFrame: number | null = null;
let queuedNavigation: (() => void) | null = null;
let pendingRefresh = false;

type ScrollGuard = {
  outgoingY: number;
  targetY: number | null;
};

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

function setOverlayState(state: CurtainPhase) {
  if (!overlayElement) return;
  overlayElement.dataset.state = state;
}

/**
 * Re-dispatch a browser history traversal after the curtain is fully closed.
 * Next's popstate listener does not check `isTrusted`, so it restores the
 * route from the current URL and history entry state while the overlay hides
 * the change.
 */
function replayPopState(state: unknown) {
  window.dispatchEvent(new PopStateEvent("popstate", { state }));
}

function getCurtainEases() {
  if (!curtainEases) {
    gsap.registerPlugin(CustomEase);
    curtainEases = {
      // Diagonal spread: smooth acceleration, long glide into coverage.
      cover: CustomEase.create(
        "mc-liquid-cover",
        "M0,0 C0.42,0 0.58,1 1,1",
      ) as EaseFn,
      // Diagonal drain: gentle launch, soft decelerating exit.
      reveal: CustomEase.create(
        "mc-liquid-reveal",
        "M0,0 C0.33,0 0.67,1 1,1",
      ) as EaseFn,
    };
  }

  return curtainEases;
}

function buildWavePath(
  spec: WaveSpec,
  phaseTime: number,
  state: WaveLayerState,
) {
  const metrics = viewportMetrics;
  const bodyCos = Math.cos(state.rotation);
  const bodySin = Math.sin(state.rotation);
  const points: Array<[number, number]> = [];
  const time = phaseTime + spec.phaseOffset;
  const baseRadius = metrics.span * WAVE_BASE_RADIUS * state.size;
  const axisCos = metrics.cos;
  const axisSin = metrics.sin;
  // The body stretches along the travel diagonal while thinning across it,
  // like a sheet of water pulled from the top-left to the bottom-right.
  const alongScale = state.stretch;
  const acrossScale = 1 / Math.pow(Math.max(state.stretch, 0.001), 0.34);
  const centerX = state.centerX + metrics.perpX * state.lateral * metrics.span;
  const centerY = state.centerY + metrics.perpY * state.lateral * metrics.span;
  const tau = Math.PI * 2;

  for (let index = 0; index < WAVE_POINT_COUNT; index += 1) {
    const angle = (index / WAVE_POINT_COUNT) * tau;
    // relative = 0 points along the travel diagonal (leading edge),
    // relative = PI points back at the top-left corner (trailing edge).
    const relative = angle - metrics.axis;
    const lead = 0.5 + 0.5 * Math.cos(relative);
    const trail = 1 - lead;

    // Shared slow swell that keeps the whole boundary alive.
    const swell =
      0.05 * Math.sin(2 * relative + 0.7 + time * 1.05 + spec.variant) +
      0.032 * Math.sin(3 * relative - 1.3 - time * 0.85 + spec.variant * 1.4);

    // Leading edge: a broad, rounded bulge with slow rolling crests.
    const leading = lead * (
      0.095 +
      0.05 * Math.sin(2 * relative - time * 0.7 + spec.variant) +
      0.03 * Math.sin(4 * relative + 1.1 + time * 1.15)
    );

    // Trailing edge: choppier, concave, higher-frequency tatters so its
    // curvature never mirrors the leading edge.
    const trailing = trail * (
      -0.045 +
      0.05 * Math.sin(5 * relative + 2.3 + time * 1.1 - spec.variant) +
      0.034 *
        Math.sin(8 * relative - 0.6 - time * 1.35 + spec.variant * 0.7) +
      0.022 * Math.sin(11 * relative + 1.7 + time * 0.95)
    );

    const radius = baseRadius * (1 + swell + leading + trailing);
    const localX = Math.cos(angle) * radius;
    const localY = Math.sin(angle) * radius;

    // Stretch along, and thin across, the top-left -> bottom-right axis.
    const along = localX * axisCos + localY * axisSin;
    const across = -localX * axisSin + localY * axisCos;
    const stretchedAlong = along * alongScale;
    const stretchedAcross = across * acrossScale;
    const stretchedX = stretchedAlong * axisCos - stretchedAcross * axisSin;
    const stretchedY = stretchedAlong * axisSin + stretchedAcross * axisCos;
    const rotatedX = stretchedX * bodyCos - stretchedY * bodySin;
    const rotatedY = stretchedX * bodySin + stretchedY * bodyCos;

    points.push([centerX + rotatedX, centerY + rotatedY]);
  }

  let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;

  for (let index = 0; index < WAVE_POINT_COUNT; index += 1) {
    const p0 = points[(index - 1 + WAVE_POINT_COUNT) % WAVE_POINT_COUNT];
    const p1 = points[index];
    const p2 = points[(index + 1) % WAVE_POINT_COUNT];
    const p3 = points[(index + 2) % WAVE_POINT_COUNT];

    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }

  return `${d} Z`;
}

function updateWavePaths(phaseTime: number) {
  for (const layer of waveLayers) {
    layer.path.setAttribute(
      "d",
      buildWavePath(layer.spec, phaseTime, layer.state),
    );
    layer.group.setAttribute("opacity", String(layer.state.opacity));
  }

  currentWavePhase = phaseTime;
}

function refreshViewportMetrics() {
  if (typeof window === "undefined") return;

  viewportMetrics = createMetrics(window.innerWidth, window.innerHeight);

  const svg = overlayElement?.querySelector<SVGSVGElement>(
    "svg.curtain-wave",
  );
  if (svg) {
    svg.setAttribute(
      "viewBox",
      `0 0 ${viewportMetrics.width} ${viewportMetrics.height}`,
    );
  }
}

function seedWaveStates() {
  const start = coverStartPoint();

  for (const layer of waveLayers) {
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

function handleViewportResize() {
  // Mid-transition resizes keep the running tween; the next animation picks
  // up the new viewport before it starts.
  if (phase !== "idle") return;

  refreshViewportMetrics();
  seedWaveStates();
  updateWavePaths(currentWavePhase);
}

function killTransitionAnimations() {
  coverTimeline?.kill();
  revealTimeline?.kill();
  coverTimeline = null;
  revealTimeline = null;
}

function beginCoverAnimation() {
  if (!overlayElement || waveLayers.length === 0) return;

  refreshViewportMetrics();

  const eases = getCurtainEases();
  const startPhase = Math.random() * Math.PI * 2;
  const origin = coverStartPoint();
  const landing = coverLandingPoint();

  killTransitionAnimations();
  setOverlayState("idle");

  for (const layer of waveLayers) {
    const { spec, state } = layer;
    state.centerX = origin.x;
    state.centerY = origin.y;
    state.size = spec.startScale;
    state.rotation = degToRad(spec.coverRotationFrom);
    state.stretch = 1;
    state.lateral = 0;
    state.opacity = 1;
  }

  updateWavePaths(startPhase);
  void overlayElement.offsetWidth;
  setOverlayState("covering");

  const timeline = gsap.timeline({
    onUpdate: () => {
      updateWavePaths(startPhase + timeline.time() * WAVE_FLOW_SPEED);
    },
  });

  coverTimeline = timeline;

  for (const layer of waveLayers) {
    const spec = layer.spec;
    const start = spec.coverDelay;
    const half = start + spec.coverDuration * 0.5;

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
      start,
    );
    // A slight perpendicular bow keeps the travel path curved, not a ruler.
    timeline.to(
      layer.state,
      {
        lateral: spec.coverLateral,
        duration: spec.coverDuration,
        ease: eases.cover,
      },
      start,
    );
    timeline.to(
      layer.state,
      {
        stretch: spec.coverStretch,
        duration: spec.coverDuration * 0.5,
        ease: "sine.inOut",
      },
      start,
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
  if (!overlayElement || waveLayers.length === 0) return;

  refreshViewportMetrics();

  const eases = getCurtainEases();
  const startPhase = currentWavePhase;
  const landing = coverLandingPoint();
  const exit = exitPoint();

  killTransitionAnimations();

  // Start exactly where the cover settled, then carry the body out past the
  // bottom-right corner — a different path, curve and stretch than the cover.
  for (const layer of waveLayers) {
    const { spec, state } = layer;
    state.centerX = landing.x;
    state.centerY = landing.y;
    state.size = spec.coverEndScale;
    state.rotation = degToRad(spec.coverRotationTo);
    state.stretch = spec.coverSettle;
    state.lateral = spec.coverLateral;
    state.opacity = 1;
  }

  updateWavePaths(startPhase);

  const timeline = gsap.timeline({
    onUpdate: () => {
      updateWavePaths(
        startPhase + timeline.time() * WAVE_FLOW_SPEED * 1.05,
      );
    },
  });

  revealTimeline = timeline;

  for (const layer of waveLayers) {
    const spec = layer.spec;
    const start = spec.revealDelay;
    const half = start + spec.revealDuration * 0.5;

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
      start,
    );
    timeline.to(
      layer.state,
      {
        lateral: spec.revealLateral,
        duration: spec.revealDuration,
        ease: eases.reveal,
      },
      start,
    );
    timeline.to(
      layer.state,
      {
        stretch: spec.revealStretch,
        duration: spec.revealDuration * 0.5,
        ease: "sine.inOut",
      },
      start,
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
        duration: 0.18,
        ease: "power1.in",
      },
      start + spec.revealDuration - 0.18,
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

function clearContentCleanup() {
  if (contentFrame !== null) {
    cancelAnimationFrame(contentFrame);
    contentFrame = null;
  }

  contentCleanup?.();
  contentCleanup = null;
}

function handleScrollGuard() {
  if (!scrollGuard) return;

  const currentY = window.scrollY;
  if (Math.abs(currentY - scrollGuard.outgoingY) < 1) return;

  // The browser restores the destination entry's scroll shortly after
  // popstate. Capture it for the incoming page, but keep the outgoing page
  // at its current scroll while the curtain is still covering it.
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

function findVisibleWrapper() {
  const wrappers = document.querySelectorAll<HTMLElement>(
    "[data-page-transition]",
  );

  for (const wrapper of wrappers) {
    if (wrapper.getClientRects().length > 0) return wrapper;
  }

  return null;
}

function animateContentIn() {
  if (prefersReducedMotion()) return;

  const wrapper = findVisibleWrapper();
  if (!wrapper) return;

  contentCleanup?.();

  wrapper.classList.remove(CONTENT_ENTER_CLASS);
  void wrapper.offsetWidth;
  wrapper.classList.add(CONTENT_ENTER_CLASS);

  const cleanup = () => {
    wrapper.classList.remove(CONTENT_ENTER_CLASS);
    wrapper.removeEventListener("animationend", handleAnimationEnd);
    clearTimeout(fallbackTimer);
    if (contentCleanup === cleanup) contentCleanup = null;
  };

  const handleAnimationEnd = (event: AnimationEvent) => {
    if (event.animationName !== "page-content-in") return;
    cleanup();
  };

  const fallbackTimer = setTimeout(cleanup, CONTENT_ENTER_MS + 160);

  wrapper.addEventListener("animationend", handleAnimationEnd);
  contentCleanup = cleanup;
}

function scheduleContentIn() {
  if (contentFrame !== null) cancelAnimationFrame(contentFrame);

  contentFrame = requestAnimationFrame(() => {
    contentFrame = requestAnimationFrame(() => {
      contentFrame = null;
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
    // curtain is revealing, or if navigation happened outside the curtain.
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
  coverTime = performance.now() + COVER_MS;
  beginCoverAnimation();

  coverTimer = setTimeout(() => {
    if (plan.id !== planCounter || !activePlan) return;

    phase = "covered";
    setOverlayState("covered");

    try {
      action?.();
    } catch {
      // If navigation fails, still lift the curtain after the covered frame.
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
    // destination and let the popstate navigation settle behind the curtain.
    const remaining = Math.max(0, coverTime - performance.now());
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
  // Synthetic events are the delayed replay we dispatch after the curtain
  // closes; let Next's own listener handle them.
  if (!event.isTrusted) return;
  if (!overlayElement) return;

  if (prefersReducedMotion()) {
    if (phase !== "idle") {
      clearTimer(coverTimer);
      clearTimer(revealTimer);
      cancelPendingCommit();
      cancelHistoryWaiter();
      clearContentCleanup();
      endScrollGuard(true);
      planCounter++;
      phase = "idle";
      activePlan = null;
      setOverlayState("idle");
    }
    return;
  }

  // While revealing, let the current curtain finish lifting. The route commit
  // observer retriggers the content entrance if the page changes mid-reveal.
  if (phase === "revealing") return;

  const targetKey = getWindowRouteKey();

  if (phase === "idle") {
    // Hash-only history entries and same-route state changes should not
    // trigger the route curtain.
    if (lastCommittedKey !== null && targetKey === lastCommittedKey) return;

    // Stop Next's popstate listener for now and replay it once the curtain is
    // closed, so the outgoing page stays visible during the cover animation.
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
  if (anchor.dataset.curtain === "off") return;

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

  // Stop Next's Link handler (which checks defaultPrevented) and the native
  // anchor navigation, while still letting user onClick handlers run.
  event.preventDefault();

  const router = runtimeRouter;
  if (!router) return;

  requestNavigation(
    router,
    `${url.pathname}${url.search}${url.hash}`,
    "push",
  );
}

function collectWaveLayers(overlay: HTMLElement) {
  waveLayers = [];

  for (const spec of WAVE_SPECS) {
    const group = overlay.querySelector<SVGGElement>(
      `[data-wave-layer="${spec.key}"]`,
    );
    const path = group?.querySelector<SVGPathElement>("path");
    if (group && path) {
      waveLayers.push({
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
  collectWaveLayers(overlay);
  seedWaveStates();
  updateWavePaths(0);
  setOverlayState("idle");

  document.addEventListener("click", handleDocumentClick, true);
  window.addEventListener("popstate", handlePopState, true);
  window.addEventListener("resize", handleViewportResize);
}

function unregisterRuntime() {
  document.removeEventListener("click", handleDocumentClick, true);
  window.removeEventListener("popstate", handlePopState, true);
  window.removeEventListener("resize", handleViewportResize);

  clearTimer(coverTimer);
  clearTimer(revealTimer);
  coverTimer = null;
  revealTimer = null;

  killTransitionAnimations();
  cancelPendingCommit();
  cancelHistoryWaiter();
  clearContentCleanup();
  endScrollGuard(false);

  planCounter++;
  phase = "idle";
  activePlan = null;
  queuedNavigation = null;
  pendingRefresh = false;

  setOverlayState("idle");
  waveLayers = [];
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
 * Global curtain overlay. Mount once in the root layout so every route group
 * shares the same transition and the underlying layouts stay mounted.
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
      {/*
        The route observer lets the curtain know when Next has committed the
        new route (including query-only navigations) before revealing it.
      */}
      <Suspense fallback={null}>
        <RouteCommitObserver />
      </Suspense>

      <div
        ref={overlayRef}
        className="curtain-overlay"
        data-state="idle"
        aria-hidden="true"
      >
        <svg
          className="curtain-wave"
          viewBox={`0 0 ${WAVE_VIEWBOX} ${WAVE_VIEWBOX}`}
          preserveAspectRatio="none"
          focusable="false"
          aria-hidden="true"
        >
          {WAVE_SPECS.map((spec) => (
            <g
              key={spec.key}
              className={`curtain-wave-layer curtain-wave-${spec.key}`}
              data-wave-layer={spec.key}
            >
              <path
                d={buildWavePath(spec, 0, {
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
        <div className="curtain-brand">
          <div className="curtain-wordmark">
            <Logo width={44} height={32} className="curtain-logo" />
            <span>MiniCoders</span>
          </div>
          <div className="curtain-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Drop-in replacement for Next's `useRouter` that plays the curtain before
 * programmatic push/replace/back/forward navigation. `refresh` and `prefetch`
 * behave like Next's router and are never wrapped in a route transition.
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
 * Page wrapper rendered by route-group templates. Layout chrome remains
 * mounted while this content layer fades and lifts into view.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <div data-page-transition="" className="page-transition">
      {children}
    </div>
  );
}
