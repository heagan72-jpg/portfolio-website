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
// All trackers share one frame: every position is read first, then every value is written.
// Separate frames would make the browser work out all the styles again for each tracker.
const trackers = new Set();
let frame = 0;
let last = 0;
function update(now) {
  frame = 0;
  const ease = prefersStill() ? 1 : 1 - Math.exp(-Math.min(50, now - last || 16) / 90);
  last = now;
  const vh = window.innerHeight;
  const jobs = [];
  for (const { ref, measure, each, shown } of trackers) {
    if (!ref.current) continue;
    for (const node of each ? ref.current.querySelectorAll(each) : [ref.current]) {
      jobs.push({ node, shown, target: clamp(measure(node.getBoundingClientRect(), vh)) });
    }
  }
  let moving = false;
  for (const { node, shown, target } of jobs) {
    const from = shown.get(node) ?? target;
    const gap = target - from;
    const value = Math.abs(gap) < 0.0004 ? target : from + gap * ease;
    if (value !== target) moving = true;
    if (value === from && shown.has(node)) continue;
    shown.set(node, value);
    node.style.setProperty('--p', value.toFixed(4));
  }
  if (moving) queue();
}
const queue = () => { frame ||= requestAnimationFrame(update); };
window.addEventListener('scroll', queue, { passive: true });
window.addEventListener('resize', queue);
// The body also changes height when cloud content arrives, not only on window resize
new ResizeObserver(queue).observe(document.documentElement);

export function useScrollProgress(ref, measure, each) {
  useEffect(() => {
    const tracker = { ref, measure, each, shown: new Map() };
    trackers.add(tracker);
    queue();
    return () => { trackers.delete(tracker); };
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

// Tells the pen stroke under a menu where the chosen item is. Measured once per change, so scrolling stays free of it.
export function useMarker(ref, chosen) {
  useEffect(() => {
    const menu = ref.current;
    if (!menu) return;
    const place = () => {
      const item = menu.querySelector('[aria-current], [aria-pressed="true"]');
      menu.classList.toggle('has-mark', Boolean(item));
      if (!item) return;
      menu.style.setProperty('--mark-x', `${item.offsetLeft}px`);
      menu.style.setProperty('--mark-w', item.offsetWidth);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(menu);
    return () => observer.disconnect();
  }, [ref, chosen]);
}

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
