import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly SelectOption[];
  variant?: "light" | "dark";
  size?: "md" | "lg";
  placeholder?: string;
}

const VARIANT_STYLES = {
  dark: {
    triggerClosed:
      "border-[#2e2c29] bg-[#24221f] text-[#faf9f5] hover:border-[#49453e] focus:border-[#cc5b2b]",
    triggerOpen:
      "border-[#cc5b2b] bg-[#24221f] text-[#faf9f5] ring-2 ring-[#cc5b2b]/25",
    chevron: "text-[#a09d96]",
    menu: "border-[#2e2c29] bg-[#1e1c1a] text-[#faf9f5] shadow-[0_18px_40px_rgba(0,0,0,0.55)]",
    optionIdle: "text-[#cbccc4] hover:bg-[#2a2723] hover:text-[#faf9f5]",
    optionActive: "bg-[#2b2723] text-[#faf9f5]",
    optionSelected: "bg-[#2b2723] font-medium text-[#faf9f5]",
    check: "text-[#e8a55a]",
  },
  light: {
    triggerClosed:
      "border-bw-input-border bg-bw-input text-bw-ink hover:border-bw-subtle focus:border-[#cc5b2b] focus:bg-bw-input-focus",
    triggerOpen:
      "border-[#cc5b2b] bg-bw-input-focus text-bw-ink ring-2 ring-[#cc5b2b]/20",
    chevron: "text-bw-muted",
    menu: "border-bw-border bg-bw-surface text-bw-ink shadow-[0_14px_34px_rgba(20,20,19,0.12)] dark:shadow-[0_18px_40px_rgba(0,0,0,0.55)]",
    optionIdle: "text-bw-body hover:bg-bw-soft hover:text-bw-ink",
    optionActive: "bg-bw-soft text-bw-ink",
    optionSelected: "bg-bw-accent-soft font-medium text-bw-ink",
    check: "text-bw-accent",
  },
} as const;

const SIZE_PADDING = {
  md: "px-3.5 py-2.5",
  lg: "px-4 py-3",
} as const;

function Select({
  id,
  value,
  onChange,
  options,
  variant = "light",
  size = "md",
  placeholder = "Select option",
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();
  const styles = VARIANT_STYLES[variant];

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedLabel =
    selectedIndex >= 0 ? options[selectedIndex].label : placeholder;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const openMenu = (initialIndex?: number) => {
    if (options.length === 0) return;
    if (wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < 220 && rect.top > spaceBelow);
    }
    setHighlightedIndex(initialIndex ?? (selectedIndex >= 0 ? selectedIndex : 0));
    setOpen(true);
  };

  const commitSelection = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (options.length === 0) return;

    if (event.key === "Tab") {
      if (open) setOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        openMenu();
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        openMenu(selectedIndex >= 0 ? selectedIndex : options.length - 1);
      } else {
        setHighlightedIndex(
          (prev) => (prev - 1 + options.length) % options.length
        );
      }
      return;
    }

    if (event.key === "Home" && open) {
      event.preventDefault();
      setHighlightedIndex(0);
      return;
    }

    if (event.key === "End" && open) {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!open) {
        openMenu();
      } else {
        commitSelection(options[highlightedIndex]?.value ?? value);
      }
    }
  };

  return (
    <div ref={wrapperRef} className={`relative min-w-0 ${open ? "z-50" : "z-auto"}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={
          open && options[highlightedIndex]
            ? `${listboxId}-opt-${highlightedIndex}`
            : undefined
        }
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={`flex min-h-[44px] w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border text-left text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40 ${SIZE_PADDING[size]} ${
          open ? styles.triggerOpen : styles.triggerClosed
        }`}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-[#cc5b2b]" : styles.chevron
          }`}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className={`absolute left-0 right-0 z-50 max-h-60 overflow-y-auto rounded-xl border p-1.5 ${
            openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"
          } ${styles.menu}`}
        >
          {options.map((option, idx) => {
            const isSelected = option.value === value;
            const isHighlighted = idx === highlightedIndex;
            const stateClass = isSelected
              ? styles.optionSelected
              : isHighlighted
                ? styles.optionActive
                : styles.optionIdle;

            return (
              <li key={option.value} role="none">
                <button
                  id={`${listboxId}-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => commitSelection(option.value)}
                  className={`flex min-h-[40px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition ${stateClass}`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <Check
                      size={14}
                      aria-hidden="true"
                      className={`shrink-0 ${styles.check}`}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default Select;
