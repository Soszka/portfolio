import { useEffect } from 'react';

// Pause decorative CSS animations when they cannot be seen.
export default function useMotionVisibility(ref, onVisibilityChange) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    let visible = false;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      const inView = visible && !document.hidden;
      element.dataset.motionPaused = String(!inView || preference.matches);
      onVisibilityChange?.(inView);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener('visibilitychange', sync);
    preference.addEventListener('change', sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      preference.removeEventListener('change', sync);
    };
  }, [ref, onVisibilityChange]);
}
