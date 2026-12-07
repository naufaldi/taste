import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react';
import { animate } from 'motion/react';
import { exitFallbackMs, spring } from '@/lib/springs';

// Results that come, go and close the gap as one motion (DESIGN.md, Motion).
// Each item in the frame carries `data-flip-key`. The code that changes the
// filter calls `capture()` first; after the commit every item springs from
// where it was seen to its new place (FLIP), a new item fades and scales in,
// and a removed item leaves layout at once: a copy of it fades out where it
// stood while its neighbours slide over it. Positions are read as drawn,
// transforms included, so a keystroke mid-flight carries on from there, and an
// item that comes back while its copy is still fading takes over from it.
// Items may nest (a pack and its rows): a nested item is placed relative to
// its keyed parent, and rides along when that parent enters or leaves.

const KEY = 'data-flip-key';
const { exit: exitTween, ...move } = spring.moderate;
const exit = { ...exitTween, ease: 'easeOut' as const };

interface Seen {
  el: HTMLElement;
  ghost: boolean;
  parent: string | null;
  host: HTMLElement | null;
  x: number;
  y: number;
  left: number;
  top: number;
  width: number;
  height: number;
  scale: number;
  opacity: number;
}

function see(el: HTMLElement, ghost: boolean): Seen {
  const box = el.getBoundingClientRect();
  const parentEl = el.parentElement?.closest<HTMLElement>(`[${KEY}]`) ?? null;
  const origin = parentEl?.getBoundingClientRect();
  return {
    el,
    ghost,
    parent: parentEl?.getAttribute(KEY) ?? null,
    host: el.parentElement,
    x: box.left + box.width / 2 - (origin?.left ?? 0),
    y: box.top + box.height / 2 - (origin?.top ?? 0),
    // The untransformed box's corner, so a copy caught mid-scale lands centered.
    left: box.left + box.width / 2 - el.offsetWidth / 2,
    top: box.top + box.height / 2 - el.offsetHeight / 2,
    width: el.offsetWidth,
    height: el.offsetHeight,
    scale: el.offsetWidth ? box.width / el.offsetWidth : 1,
    opacity: Number(getComputedStyle(el).opacity),
  };
}

export function useFlipList(frameRef: RefObject<HTMLElement | null>) {
  const snapshot = useRef<Map<string, Seen> | null>(null);
  const ghosts = useRef(new Map<string, HTMLElement>());
  const running = useRef(new WeakMap<Element, { stop: () => void }>());

  const capture = useCallback(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const seen = new Map<string, Seen>();
    for (const [key, ghost] of ghosts.current) seen.set(key, see(ghost, true));
    for (const el of frame.querySelectorAll<HTMLElement>(`[${KEY}]`)) seen.set(el.getAttribute(KEY)!, see(el, false));
    snapshot.current = seen;
  }, [frameRef]);

  useLayoutEffect(() => {
    const before = snapshot.current;
    const frame = frameRef.current;
    if (!before || !frame) return;
    snapshot.current = null;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const present = new Set<string>();

    for (const el of frame.querySelectorAll<HTMLElement>(`[${KEY}]`)) present.add(el.getAttribute(KEY)!);

    for (const el of frame.querySelectorAll<HTMLElement>(`[${KEY}]`)) {
      const key = el.getAttribute(KEY)!;
      const was = before.get(key);
      running.current.get(el)?.stop();
      ghosts.current.get(key)?.remove();
      ghosts.current.delete(key);
      el.style.transform = '';
      const parent = el.parentElement?.closest<HTMLElement>(`[${KEY}]`)?.getAttribute(KEY);
      // A new parent's entrance carries its children.
      if (!was && parent && !before.has(parent)) continue;
      let controls;
      if (!was) {
        controls = animate(el, still ? { opacity: [0, 1] } : { opacity: [0, 1], scale: [0.96, 1] }, move);
      } else {
        const now = see(el, false);
        // A copy is placed in the frame, not in a parent: compare viewport corners then.
        const same = was.parent === now.parent;
        const dx = same ? was.x - now.x : was.left - now.left;
        const dy = same ? was.y - now.y : was.top - now.top;
        const moved = !still && (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5 || was.scale !== 1);
        if (!moved && was.opacity === 1) continue;
        controls = animate(el, moved
          ? { opacity: [was.opacity, 1], x: [dx, 0], y: [dy, 0], scale: [was.scale, 1] }
          : { opacity: [was.opacity, 1] }, move);
      }
      running.current.set(el, controls);
    }

    for (const [key, was] of before) {
      // A leaving parent's copy already carries its children.
      if (present.has(key) || was.ghost || (was.parent && before.has(was.parent) && !present.has(was.parent))) continue;
      const copy = was.el.cloneNode(true) as HTMLElement;
      copy.removeAttribute(KEY);
      copy.removeAttribute('data-fluid-hover-index');
      Object.assign(copy.style, { position: 'relative', margin: '0', width: '100%', height: '100%', transform: '', opacity: '' });
      // The copy sits in the frame, which never moves, wrapped in a bare copy of
      // its old parent so selectors such as `.skill-rows li` still style it.
      const host = was.host && was.host !== frame ? was.host : null;
      const ghost = host ? (host.cloneNode(false) as HTMLElement) : copy;
      if (host) {
        ghost.removeAttribute('style');
        ghost.removeAttribute(KEY);
        ghost.append(copy);
        Object.assign(ghost.style, { display: 'block', padding: '0', border: '0', background: 'none', overflow: 'visible' });
      }
      ghost.setAttribute('aria-hidden', 'true');
      ghost.inert = true;
      const box = frame.getBoundingClientRect();
      Object.assign(ghost.style, {
        position: 'absolute',
        left: `${was.left - box.left - frame.clientLeft}px`,
        top: `${was.top - box.top - frame.clientTop}px`,
        width: `${was.width}px`,
        height: `${was.height}px`,
        margin: '0',
        transform: '',
        zIndex: '0',
        pointerEvents: 'none',
      });
      frame.prepend(ghost);
      ghosts.current.set(key, ghost);
      const done = () => {
        ghost.remove();
        if (ghosts.current.get(key) === ghost) ghosts.current.delete(key);
      };
      animate(ghost, still
        ? { opacity: [was.opacity, 0] }
        : { opacity: [was.opacity, 0], scale: [was.scale, 0.96] }, exit).then(done);
      // A background tab stalls animation frames; never leave a copy behind.
      setTimeout(done, exitFallbackMs(spring.moderate) + 100);
    }
  });

  return capture;
}
