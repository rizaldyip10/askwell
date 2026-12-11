"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { THEMES, THEME_LABEL, type Theme } from "../../lib/theme/theme";
import { cn } from "../ui/cn";
import { TAP_SIZE } from "../ui/tap-target";

type Props = { theme: Theme; onChange: (theme: Theme) => void };

const ICON: Record<Theme, ReactNode> = {
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </>
  ),
  dark: <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />,
  system: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
};

function ThemeIcon({ theme }: { theme: Theme }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICON[theme]}
    </svg>
  );
}

/**
 * Light / Dark / System as a segmented control: native radios (arrow keys move between them),
 * each an icon with its name for screen readers and as a tooltip.
 */
export function ThemeSegmented({ theme, onChange, className }: Props & { className?: string }) {
  const name = useId();
  return (
    <fieldset className={cn("flex shrink-0 rounded-pill border border-glass-line bg-glass p-0.5", className)}>
      <legend className="sr-only">Theme</legend>
      {THEMES.map((option) => {
        const checked = option === theme;
        return (
          <label
            key={option}
            title={THEME_LABEL[option]}
            className={cn(
              "inline-flex size-7 cursor-pointer items-center justify-center rounded-pill transition-colors",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-fg",
              TAP_SIZE,
              checked ? "bg-primary text-primary-fg" : "text-fg-muted hover:bg-glass-strong hover:text-fg",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={checked}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            <ThemeIcon theme={option} />
            <span className="sr-only">{THEME_LABEL[option]}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

/**
 * The same choice behind one icon button, for the mobile top bar (no room for three 44 px
 * targets at 375 px). Choosing applies at once; Escape or a click outside closes it. It stays
 * open on a choice, so arrow keys can try each theme.
 */
export function ThemeMenu({ theme, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-control text-fg-muted hover:bg-glass hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg",
          TAP_SIZE,
        )}
      >
        <span className="sr-only">Theme: {THEME_LABEL[theme]}</span>
        <ThemeIcon theme={theme} />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute top-full right-0 z-50 mt-2 rounded-panel border border-glass-line bg-glass-strong p-2 shadow-glass backdrop-blur-glass"
      >
        <ThemeSegmented theme={theme} onChange={onChange} />
      </div>
    </div>
  );
}
