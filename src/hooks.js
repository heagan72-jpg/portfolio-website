import { useEffect, useState, useSyncExternalStore } from 'react';

const clamp = (n) => Math.min(1, Math.max(0, n));

// ---------- Motion setting ----------
// Animations always play. The header's pause button stops them for the current visit only.
// The html class "still" switches the CSS; this file loads before the first render.
const MOTION_KEY = 'porto_motion';
const root = document.documentElement;
root.classList.toggle('still', sessionStorage.getItem(MOTION_KEY) === 'off');

export const prefersStill = () => root.classList.contains('still');
export function setMotion(on) {
  root.classList.toggle('still', !on);
  sessionStorage.setItem(MOTION_KEY, on ? 'on' : 'off');
  window.dispatchEvent(new Event('motionchange'));
}
export function useStill() {
  return useSyncExternalStore((notify) => {
    window.addEventListener('motionchange', notify);
    return () => window.removeEventListener('motionchange', notify);
  }, prefersStill);
}

// ---------- Phone layout ----------
const phone = window.matchMedia('(max-width: 899px)');
export function usePhone() {
  return useSyncExternalStore((notify) => {
    phone.addEventListener('change', notify);
    return () => phone.removeEventListener('change', notify);
  }, () => phone.matches);
}

// ---------- Scroll progress ----------
// Writes a 0 to 1 value to the CSS variable --p on each scroll, without re-rendering React.
// The value eases towards its target, so a stepped mouse wheel still gives smooth movement.
// measure(rect, viewportHeight) returns the target. With `each`, it runs for every matching child instead.
export function useScrollProgress(ref, measure, each) {
  useEffect(() => {
    let frame = 0;
    let last = 0;
    const shown = new Map();
    const update = (now) => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const ease = prefersStill() ? 1 : 1 - Math.exp(-Math.min(50, now - last || 16) / 90);
      last = now;
      const vh = window.innerHeight;
      const targets = each ? el.querySelectorAll(each) : [el];
      // Read every position first, then write, so the browser lays out once per frame
      const next = [...targets].map((node) => clamp(measure(node.getBoundingClientRect(), vh)));
      let moving = false;
      targets.forEach((node, i) => {
        const from = shown.get(node) ?? next[i];
        const gap = next[i] - from;
        const value = Math.abs(gap) < 0.0004 ? next[i] : from + gap * ease;
        if (value !== next[i]) moving = true;
        if (value === from && shown.has(node)) return;
        shown.set(node, value);
        node.style.setProperty('--p', value.toFixed(4));
      });
      if (moving) frame = requestAnimationFrame(update);
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    // The body also changes height when cloud content arrives, not only on window resize
    const observer = new ResizeObserver(queue);
    observer.observe(document.body);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update(performance.now());
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [ref, measure, each]);
}

export const pageProgress = (_rect, vh) => {
  const range = document.documentElement.scrollHeight - vh;
  return range > 0 ? window.scrollY / range : 0;
};
// 0 when the element's top reaches 80% of the viewport, 1 when its bottom reaches 60%
export const readingProgress = (rect, vh) => (vh * 0.8 - rect.top) / (rect.height + vh * 0.2);
// For pinned scenes. The final screen of scrolling is left over for the next scene to slide across.
export const sceneProgress = (rect, vh) => -rect.top / Math.max(1, rect.height - vh * 2);
// 1 when the element is centred on screen, falling to 0 above and below
export const centreProgress = (rect, vh) => 1 - Math.abs(rect.top + rect.height / 2 - vh / 2) / (vh * 0.42);

// Id of the section crossing the middle of the screen
export function useActiveSection(ids, routeKey) {
  const [active, setActive] = useState('');
  useEffect(() => {
    setActive('');
    // Skills slides over the end of Projects, so both can be in the middle at once. The later one is on top.
    const inMiddle = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => inMiddle[e.isIntersecting ? 'add' : 'delete'](e.target.id));
        const top = ids.findLast((id) => inMiddle.has(id));
        if (top) setActive(top);
      },
      { rootMargin: '-45% 0px -54% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids, routeKey]);
  return active;
}
