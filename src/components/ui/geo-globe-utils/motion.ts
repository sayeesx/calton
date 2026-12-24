"use client";

import * as React from "react";

export interface Spring {
  position: number;
  velocity: number;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/** Advances a 1D damped harmonic spring with semi-implicit Euler integration. */
export function springStep(
  spring: Spring,
  target: number,
  dt: number,
  stiffness = 180,
  dampingRatio = 0.85,
): void {
  const step = Math.min(dt, 0.05);
  const damping = 2 * dampingRatio * Math.sqrt(stiffness);
  const force = (target - spring.position) * stiffness - spring.velocity * damping;
  spring.velocity += force * step;
  spring.position += spring.velocity * step;
}

export function useLazyRef<T>(factory: () => T): React.MutableRefObject<T> {
  const ref = React.useRef<T | null>(null);
  if (ref.current === null) {
    ref.current = factory();
  }
  return ref as React.MutableRefObject<T>;
}

export function useInView(
  ref: React.RefObject<Element | null>,
  rootMargin = "0px",
): boolean {
  const [inView, setInView] = React.useState(true);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}

export function useInterval(
  callback: () => void,
  delayMs: number,
  enabled = true,
): void {
  const cbRef = React.useRef(callback);
  cbRef.current = callback;

  React.useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => cbRef.current(), delayMs);
    return () => window.clearInterval(id);
  }, [delayMs, enabled]);
}

/** On-demand rAF loop that pauses automatically when idle or off-screen and resumes on `kick()`. */
export function useAnimationLoop(
  targetRef: React.RefObject<Element | null>,
  stepFn: (time: number, delta: number) => boolean,
): { kick: () => void } {
  const stepRef = React.useRef(stepFn);
  stepRef.current = stepFn;

  const stateRef = React.useRef({
    rafId: 0,
    lastTime: 0,
    visible: true,
    pending: false,
  });

  const runFrame = React.useCallback((now: number) => {
    const st = stateRef.current;
    st.rafId = 0;
    if (!st.visible) {
      st.pending = true;
      return;
    }
    const dt = st.lastTime ? Math.min((now - st.lastTime) / 1000, 0.05) : 1 / 60;
    st.lastTime = now;
    const keepGoing = stepRef.current(now / 1000, dt);
    if (keepGoing) {
      st.rafId = window.requestAnimationFrame(runFrame);
    } else {
      st.lastTime = 0;
    }
  }, []);

  const kick = React.useCallback(() => {
    const st = stateRef.current;
    if (!st.visible) {
      st.pending = true;
      return;
    }
    if (!st.rafId && typeof window !== "undefined") {
      st.lastTime = 0;
      st.rafId = window.requestAnimationFrame(runFrame);
    }
  }, [runFrame]);

  React.useEffect(() => {
    const el = targetRef.current;
    const st = stateRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      kick();
      return () => {
        if (st.rafId) window.cancelAnimationFrame(st.rafId);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isVis = Boolean(entries[0]?.isIntersecting);
        st.visible = isVis;
        if (isVis && (st.pending || !st.rafId)) {
          st.pending = false;
          kick();
        } else if (!isVis && st.rafId) {
          window.cancelAnimationFrame(st.rafId);
          st.rafId = 0;
          st.pending = true;
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(el);
    kick();

    return () => {
      observer.disconnect();
      if (st.rafId) window.cancelAnimationFrame(st.rafId);
      st.rafId = 0;
    };
  }, [targetRef, kick]);

  return React.useMemo(() => ({ kick }), [kick]);
}
