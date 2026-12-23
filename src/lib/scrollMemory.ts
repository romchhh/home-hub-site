const STORAGE_PREFIX = "hh-scroll:";

export function routeKeyOf(pathname: string, search: string): string {
  return `${pathname}?${new URLSearchParams(search).toString()}`;
}

export function currentRouteKey(): string {
  return routeKeyOf(window.location.pathname, window.location.search);
}

export function readScroll(key: string): number | null {
  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (raw == null) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export function writeScroll(key: string, y: number) {
  try {
    sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, String(Math.max(0, Math.round(y))));
  } catch {
    // private mode / quota
  }
}

declare global {
  interface Window {
    /** Set by HistoryMarker when Back/Forward is pressed. */
    __hhPopTarget?: string;
  }
}

/** Route that Back/Forward is leading to, or null when the visitor followed a link. */
export function takePopTarget(): string | null {
  const target = window.__hhPopTarget;
  window.__hhPopTarget = undefined;
  if (!target) return null;
  const [pathname, search = ""] = target.split("?");
  return routeKeyOf(pathname, search);
}

let restoreRequest: string | null = null;
let openedFrom: string | null = null;

/** The next navigation to this route returns to the saved position instead of the top. */
export function requestScrollRestore(key: string) {
  restoreRequest = key;
}

export function takeRestoreRequest(key: string): boolean {
  const match = restoreRequest === key;
  restoreRequest = null;
  return match;
}

/** Route the current page was opened from by a link; null after Back/Forward or a full load. */
export function setOpenedFrom(key: string | null) {
  openedFrom = key;
}

export function getOpenedFrom(): string | null {
  return openedFrom;
}

/**
 * Scrolls to y and keeps it there while content settles.
 * Stops as soon as the visitor scrolls, taps or presses a key.
 */
export function restoreScroll(y: number): () => void {
  const html = document.documentElement;
  let stopped = false;
  const timers: number[] = [];
  const userEvents = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

  const stop = () => {
    stopped = true;
    timers.forEach((t) => window.clearTimeout(t));
    userEvents.forEach((name) => window.removeEventListener(name, stop));
  };
  const apply = () => {
    if (stopped || Math.abs(window.scrollY - y) < 2) return;
    const previous = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo({ top: y, left: 0 });
    html.style.scrollBehavior = previous;
  };

  userEvents.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  apply();
  for (const ms of [0, 50, 160, 360, 700, 1200]) timers.push(window.setTimeout(apply, ms));
  timers.push(window.setTimeout(stop, 1250));
  return stop;
}
