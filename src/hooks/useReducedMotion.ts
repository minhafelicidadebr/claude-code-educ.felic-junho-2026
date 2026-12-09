import { useState, useEffect } from 'react';
import { useOptionalAccessibility } from '@/contexts/AccessibilityContext';

/**
 * Hook that respects both OS-level prefers-reduced-motion AND
 * the app's accessibility panel setting (WCAG 2.3.3 AAA).
 */
export const useReducedMotion = (): boolean => {
  const [osPrefersReduced, setOsPrefersReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setOsPrefersReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const accessibility = useOptionalAccessibility();
  return osPrefersReduced || Boolean(accessibility?.settings.reducedMotion);
};

/** Framer Motion transition that respects reduced motion */
export const safeTransition = (prefersReduced: boolean, base?: object) =>
  prefersReduced ? { duration: 0 } : base ?? { duration: 0.3 };

/** Framer Motion animate props that respect reduced motion */
export const safeAnimate = (prefersReduced: boolean, animate: object) =>
  prefersReduced ? {} : animate;
