import {
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { GripVertical } from "lucide-react";

interface ScrubFieldProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  sensitivity?: number;
  variant?: "dark" | "light";
}

function clampAndStep(
  raw: number,
  min: number,
  max: number,
  step: number
): number {
  const stepped = Math.round(raw / step) * step;
  return Math.min(max, Math.max(min, stepped));
}

/** Drag-or-type numeric scrub field adapted from React Bits Micro/ScrubField. */
function ScrubField({
  id,
  value,
  onChange,
  min = 100,
  max = 50000,
  step = 50,
  suffix = "sq.ft",
  sensitivity = 4,
  variant = "dark",
}: ScrubFieldProps) {
  const [dragging, setDragging] = useState(false);
  const [delta, setDelta] = useState(0);
  const [draft, setDraft] = useState<string | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startValue: number;
    moved: boolean;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const progress = Math.min(
    100,
    Math.max(0, ((value - min) / Math.max(1, max - min)) * 100)
  );

  const surfaceClass =
    variant === "dark"
      ? "border-[#2e2c29] bg-[#24221f] text-[#faf9f5] hover:border-[#49453e] focus-within:border-[#cc5b2b]"
      : "border-bw-input-border bg-bw-input text-bw-ink hover:border-bw-subtle focus-within:border-[#cc5b2b] focus-within:bg-bw-input-focus";

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || draft !== null) return;
    if (e.target === inputRef.current && document.activeElement === inputRef.current) {
      return;
    }
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startValue: value,
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // pointer capture unsupported in synthetic environments
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;

    const dx = e.clientX - drag.startX;
    if (!drag.moved) {
      if (Math.abs(dx) < 4) return;
      drag.moved = true;
      setDragging(true);
    }

    const mult = e.shiftKey ? 5 : e.altKey ? 0.2 : 1;
    const effectiveStep = Math.max(1, Math.round(step * mult));
    const next = clampAndStep(
      drag.startValue + Math.round(dx / sensitivity) * effectiveStep,
      min,
      max,
      1
    );
    setDelta(next - drag.startValue);
    if (next !== value) {
      onChange(next);
    }
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>, cancel = false) => {
    const drag = dragStateRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    dragStateRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture was already released
    }

    if (cancel) {
      onChange(drag.startValue);
    } else if (!drag.moved) {
      inputRef.current?.focus();
    }
    setDragging(false);
    setDelta(0);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const nextDraft = e.target.value;
    setDraft(nextDraft);
    const parsed = Number(nextDraft);
    if (nextDraft.trim() !== "" && Number.isFinite(parsed) && parsed > 0) {
      onChange(Math.min(max, parsed));
    }
  };

  const commitDraft = () => {
    if (draft !== null) {
      const parsed = Number(draft);
      if (Number.isFinite(parsed) && parsed > 0) {
        onChange(Math.min(max, Math.max(min, parsed)));
      }
      setDraft(null);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const mult = e.shiftKey ? 5 : 1;
    const base =
      draft !== null && draft.trim() !== "" && Number.isFinite(Number(draft))
        ? Number(draft)
        : value;

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setDraft(null);
      onChange(clampAndStep(base + step * mult, min, max, 1));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setDraft(null);
      onChange(clampAndStep(base - step * mult, min, max, 1));
    } else if (e.key === "Enter") {
      commitDraft();
      e.currentTarget.blur();
    } else if (e.key === "Escape") {
      setDraft(null);
      e.currentTarget.blur();
    }
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => handlePointerEnd(e)}
      onPointerCancel={(e) => handlePointerEnd(e, true)}
      className={`relative flex w-full cursor-ew-resize items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition select-none focus-within:ring-2 focus-within:ring-[#cc5b2b]/25 ${surfaceClass}`}
      title="Drag horizontally to adjust, or click to type exact area"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] overflow-hidden rounded-[6px]"
      >
        <span
          className="block h-full rounded-[5px] bg-[#cc5b2b]/16 transition-[width] duration-75"
          style={{ width: `${progress}%` }}
        />
      </span>

      <GripVertical
        size={14}
        aria-hidden="true"
        className={`relative z-10 shrink-0 transition ${
          dragging ? "text-[#e8a55a]" : "text-[#8e8b82]"
        }`}
      />

      <input
        ref={inputRef}
        id={id}
        type="number"
        min={min}
        max={max}
        value={draft !== null ? draft : value || ""}
        onFocus={(e) => {
          setDraft(String(value));
          e.target.select();
        }}
        onChange={handleInputChange}
        onBlur={commitDraft}
        onKeyDown={handleKeyDown}
        className="relative z-10 w-full min-w-0 cursor-ew-resize bg-transparent font-mono text-sm tabular-nums focus:cursor-text focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />

      {suffix && (
        <span
          aria-hidden="true"
          className="relative z-10 shrink-0 font-mono text-[11px] text-[#8e8b82]"
        >
          {suffix}
        </span>
      )}

      {dragging && delta !== 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-7 right-2 z-20 rounded-full bg-[#cc5b2b] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white shadow-sm"
        >
          {delta > 0 ? `+${delta.toLocaleString("en-IN")}` : delta.toLocaleString("en-IN")}{" "}
          {suffix}
        </span>
      )}
    </div>
  );
}

export default ScrubField;
