// Page-wide motion: scroll reveals, hero fade and smooth mouse-wheel scrolling.
import { useEffect, useLayoutEffect } from "./lib/react.js";

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const hasMouse = () => window.matchMedia("(hover:hover) and (pointer:fine)").matches;

const REVEALS = [
  [".sec .label,.pin .label", "rv-slide"],
  [".about .big2,.grade .big2", "rv-mask"],
  [".about .copy,.grade .copy", "rv-up"],
  [".stats>div", "rv-blur"],
  [".pin .rows li", "rv-row"],
  [".tools li", "rv-pop"],
];

// Fades elements in the first time they scroll into view.
export function useReveal() {
  useLayoutEffect(() => {
    if (reducedMotion()) return;
    const groups = new Map(); // observed element -> elements to reveal

    for (const [selector, effect] of REVEALS) {
      for (const el of document.querySelectorAll(selector)) {
        const index = Math.min(7, [...el.parentElement.children].indexOf(el));
        el.style.setProperty("--d", `${index * (effect === "rv-pop" ? 55 : 95)}ms`);
        el.classList.add("rv", effect);
        // A masked element is fully clipped, so watch its parent instead.
        const target = effect === "rv-mask" ? el.parentElement : el;
        groups.set(target, [...(groups.get(target) || []), el]);
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          groups.get(entry.target).forEach((el) => el.classList.add("in"));
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    groups.forEach((_, target) => observer.observe(target));

    // Safety net: anything on screen after 2.5s is shown even if the observer missed it.
    const timer = setTimeout(() => {
      groups.forEach((els) =>
        els.forEach((el) => {
          const box = el.getBoundingClientRect();
          if (box.top < window.innerHeight && box.bottom > 0) el.classList.add("in");
        }),
      );
    }, 2500);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);
}

// Sets --hp from 0 to 1 while the hero scrolls away. The CSS uses it to fade the title.
export function useScrollProgress() {
  useEffect(() => {
    if (reducedMotion()) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.documentElement;
      root.style.setProperty("--hp", Math.min(1, window.scrollY / window.innerHeight));
      // --sp is how far down the whole page we are, 0 to 1. The nav line and the background light follow it.
      const range = root.scrollHeight - window.innerHeight;
      root.style.setProperty("--sp", range > 0 ? Math.min(1, window.scrollY / range).toFixed(4) : 0);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
}

function insideScrollArea(el) {
  for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight + 1) return true;
  }
  return false;
}

// Eases mouse-wheel scrolling with a critically damped spring.
export function useSmoothWheel() {
  useEffect(() => {
    if (reducedMotion() || !hasMouse()) return;
    const smoothTime = 0.15;
    const speed = 1.15;
    let current = window.scrollY;
    let target = current;
    let velocity = 0;
    let frame = 0;
    let last = 0;
    let active = false;

    const step = (now) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const omega = 2 / smoothTime;
      const x = omega * dt;
      const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const offset = current - target;
      const temp = (velocity + omega * offset) * dt;
      velocity = (velocity - omega * temp) * decay;
      current = target + (offset + temp) * decay;

      if (Math.abs(target - current) < 0.15 && Math.abs(velocity) < 0.15) {
        current = target;
        velocity = last = frame = 0;
        active = false;
      } else {
        frame = requestAnimationFrame(step);
      }
      window.scrollTo({ top: current, behavior: "instant" });
    };

    const onWheel = (e) => {
      if (
        e.ctrlKey ||
        e.defaultPrevented ||
        document.body.style.overflow === "hidden" ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
        insideScrollArea(e.target)
      )
        return;
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = e.deltaY * unit;
      if (!delta) return;
      e.preventDefault();
      if (!active) {
        current = target = window.scrollY;
        velocity = 0;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = Math.min(max, Math.max(0, target + delta * speed));
      active = true;
      frame ||= requestAnimationFrame(step);
    };

    const onScroll = () => {
      if (!active) current = target = window.scrollY;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
}
