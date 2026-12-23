"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  currentRouteKey,
  readScroll,
  restoreScroll,
  routeKeyOf,
  setOpenedFrom,
  takePopTarget,
  takeRestoreRequest,
  writeScroll,
} from "@/lib/scrollMemory";
import { scrollToTopInstant } from "@/lib/scrollToTop";

function loadedByHistory(): boolean {
  const entry = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  return entry?.type === "back_forward" || entry?.type === "reload";
}

/**
 * Scroll to top on forward navigations; return to the previous position on Back/Forward.
 */
export function ScrollToTopOnNavigate() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = routeKeyOf(pathname, searchParams.toString());
  const shownRef = useRef<string | null>(null);

  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    // Save only while the URL still belongs to the page on screen. During a route
    // change the browser moves the scroll itself, and that must not overwrite it.
    const save = () => {
      const shown = shownRef.current;
      if (shown && shown === currentRouteKey()) writeScroll(shown, window.scrollY);
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted || !shownRef.current) return;
      const y = readScroll(shownRef.current);
      if (y) restoreScroll(y);
    };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        save();
      });
    };

    const onClickCapture = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("a[href]")) save();
    };

    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClickCapture, true);

    return () => {
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClickCapture, true);
    };
  }, []);

  useEffect(() => {
    const previous = shownRef.current;
    if (previous === routeKey) return;
    shownRef.current = routeKey;

    const popped = takePopTarget() === routeKey;
    const requested = takeRestoreRequest(routeKey);
    setOpenedFrom(popped ? null : previous);

    if (popped || requested || (previous === null && loadedByHistory())) {
      const y = readScroll(routeKey);
      if (y) {
        restoreScroll(y);
        return;
      }
    }
    if (previous === null && window.location.hash) return;
    scrollToTopInstant();
  }, [routeKey]);

  return null;
}
