import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import type { ThemePreference } from "../../utils/theme";

const MODES: readonly {
  value: ThemePreference;
  label: string;
  Icon: LucideIcon;
}[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

interface ThemeToggleProps {
  compact?: boolean;
}

function ThemeToggle({ compact = true }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Theme preference"
      className={
        compact
          ? "inline-flex items-center rounded-lg border border-bw-border bg-bw-soft p-0.5"
          : "grid grid-cols-3 gap-1 rounded-lg border border-bw-border bg-bw-soft p-1"
      }
    >
      {MODES.map(({ value, label, Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-label={`${label} theme`}
            aria-pressed={active}
            title={`${label} theme`}
            onClick={() => setTheme(value)}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md transition ${
              compact ? "p-1.5" : "px-2.5 py-2 text-xs font-medium"
            } ${
              active
                ? "bg-bw-surface text-bw-ink shadow-2xs"
                : "text-bw-muted hover:text-bw-ink"
            }`}
          >
            <Icon size={compact ? 14 : 13} aria-hidden="true" />
            {!compact && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}

export default ThemeToggle;
