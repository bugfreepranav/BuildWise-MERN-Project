import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface CounterProps {
  value: number;
  locale?: string;
  prefix?: string;
  suffix?: string;
  className?: string;
}

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

function DigitColumn({
  digit,
  reducedMotion,
}: {
  digit: number;
  reducedMotion: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-block h-[1.15em] w-[1ch] shrink-0 overflow-hidden"
    >
      <motion.span
        initial={false}
        animate={{ y: `-${digit * 10}%` }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 260, damping: 28, mass: 0.9 }
        }
        className="absolute left-0 top-0 flex w-full flex-col will-change-transform"
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="flex h-[1.15em] w-full shrink-0 items-center justify-center leading-none"
          >
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/** Rolling slot-digit counter adapted from React Bits Components/Counter. */
function Counter({
  value,
  locale = "en-IN",
  prefix = "",
  suffix = "",
  className = "",
}: CounterProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  const formatted = useMemo(() => {
    const safe = Number.isFinite(value) ? Math.round(value) : 0;
    return `${prefix}${safe.toLocaleString(locale)}${suffix}`;
  }, [value, locale, prefix, suffix]);

  const chars = useMemo(() => [...formatted], [formatted]);

  return (
    <span
      className={`relative inline-flex items-center whitespace-nowrap tabular-nums leading-[1.15] ${className}`}
    >
      <span className="sr-only">{formatted}</span>
      <span aria-hidden="true" className="inline-flex items-center select-none">
        {chars.map((char, index) => {
          const rightKey = `slot-${chars.length - 1 - index}`;
          if (char >= "0" && char <= "9") {
            return (
              <DigitColumn
                key={rightKey}
                digit={Number(char)}
                reducedMotion={prefersReducedMotion}
              />
            );
          }
          return (
            <span
              key={`sym-${rightKey}-${char}`}
              className="inline-flex h-[1.15em] items-center whitespace-pre leading-none"
            >
              {char}
            </span>
          );
        })}
      </span>
    </span>
  );
}

export default Counter;
