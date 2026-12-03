import { useEffect, useState } from 'react';

/** Counts from 0 up to `value` once when it appears (instant for people who prefer reduced motion). */
export default function CountUp({ value, duration = 900, suffix = '' }) {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || target === 0) {
      setShown(target);
      return undefined;
    }
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      setShown(Math.round(target * (1 - (1 - t) ** 3))); // ease-out cubic
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return <>{shown}{suffix}</>;
}
