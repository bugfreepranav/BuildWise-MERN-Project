import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  separator?: string;
  className?: string;
}

function formatNumber(val: number, separator: string): string {
  const rounded = Math.round(val);
  const str = String(rounded);
  return separator ? str.replace(/\B(?=(\d{3})+(?!\d))/g, separator) : str;
}

/** In-view smooth count-up adapted from React Bits TextAnimations/CountUp. */
function CountUp({
  to,
  from = 0,
  duration = 1.15,
  prefix = "",
  suffix = "",
  separator = ",",
  className = "",
}: CountUpProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(spanRef, { once: true, amount: 0.4 });
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    const el = spanRef.current;
    if (!el || !isInView) return undefined;

    const formatFull = (n: number) =>
      `${prefix}${formatNumber(n, separator)}${suffix}`;

    if (prefersReducedMotion || duration <= 0) {
      el.textContent = formatFull(to);
      return undefined;
    }

    const controls = animate(from, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (spanRef.current) {
          spanRef.current.textContent = formatFull(latest);
        }
      },
      onComplete: () => {
        if (spanRef.current) {
          spanRef.current.textContent = formatFull(to);
        }
      },
    });

    return () => controls.stop();
  }, [isInView, from, to, duration, prefix, suffix, separator, prefersReducedMotion]);

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`}>
      {`${prefix}${formatNumber(prefersReducedMotion ? to : from, separator)}${suffix}`}
    </span>
  );
}

export default CountUp;
