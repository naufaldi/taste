import { useState, useLayoutEffect, type PointerEvent, type RefObject } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { spring } from './springs';

function measure(item: HTMLElement) {
  return { x: item.offsetLeft, y: item.offsetTop, width: item.offsetWidth, height: item.offsetHeight };
}

export function useFluidHover(scope: RefObject<HTMLDivElement | null>) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [box, setBox] = useState<ReturnType<typeof measure> | null>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const group = scope.current;
    if (!group || !target) {
      setBox(null);
      return;
    }

    const update = () => setBox(measure(target));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(group);
    for (const item of group.querySelectorAll('[data-fluid-item]')) observer.observe(item);
    return () => observer.disconnect();
  }, [scope, target]);

  function updateHover(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
    const item = event.target.closest<HTMLElement>('[data-fluid-item]');
    setTarget(item?.parentElement === event.currentTarget && !item.matches(':disabled') ? item : null);
  }

  return {
    handlers: { onPointerOver: updateHover, onPointerLeave: () => setTarget(null) },
    highlight: (
      <AnimatePresence>
        {box && (
          <motion.span
            aria-hidden="true"
            data-slot="fluid-hover"
            className="pointer-events-none absolute top-0 left-0 -z-10 rounded-[var(--radius-control)] bg-surface"
            initial={{ ...box, opacity: reduced ? 1 : 0 }}
            animate={{ ...box, opacity: 1 }}
            exit={{ opacity: 0, transition: reduced ? { duration: 0 } : spring.fast.exit }}
            transition={reduced ? { duration: 0 } : spring.fast}
          />
        )}
      </AnimatePresence>
    ),
  };
}
