"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { londonTheme } from "./london";
import { resolveTheme } from "@/lib/site-theme";

const themes = [
  { id: "nyc", label: "NYC Subway", color: "#0039a6" },
  { id: "sydney", label: "Sydney Metro", color: "#ff6900" },
  { id: "sea", label: "Sea-Tac Airport", color: "#cf0028" },
  londonTheme,
  { id: "ams", label: "Schiphol", color: "#ffda00" },
  { id: "passport", label: "Passport Stamps", color: "#173e6b" },
];

// Warm the local sign fonts only when someone approaches the selector.
// Otherwise the first switch briefly lays out the entire page in a fallback.
function prepareFonts() {
  document.fonts.forEach(face => {
    if (face.status === "unloaded") void face.load().catch(() => undefined);
  });
}

export default function ThemeSwitcher({ themed = false }: { themed?: boolean } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = themes.find(({ id }) => id === resolveTheme(params.get("theme"))) ?? themes[0];

  const selector = useRef<HTMLSelectElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const picker = useRef<HTMLDivElement>(null);
  const choices = useRef<Array<HTMLButtonElement | null>>([]);
  const popupId = useId();
  const [open, setOpen] = useState(false);
  const pointerInside = useRef(false);
  const keyboardOpen = useRef(false);

  useEffect(() => {
    if (!open) return;
    // A keyboard-opened menu should focus its current choice. Touch browsers
    // (notably iOS WebKit) need not focus buttons at all; forcing focus here
    // causes a blur before the next tap's click is dispatched.
    if (keyboardOpen.current) {
      choices.current[themes.findIndex(t => t.id === current.id)]?.focus({ preventScroll: true });
    }
    const closeOutside = (event: PointerEvent) => {
      pointerInside.current = Boolean(picker.current?.contains(event.target as Node));
      if (!pointerInside.current) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open, current.id]);
  const position = useRef<{ top: number; atEnd: boolean } | null>(null);

  // A different typeface reflows the whole page. Keep the same control in view
  // both on the initial layout and when the local font finishes loading.
  useLayoutEffect(() => {
    const previous = position.current;
    const control = themed ? trigger.current : selector.current;
    if (!previous || !control) return;
    position.current = null;
    let stopped = false;
    const restore = () => {
      if (stopped) return;
      const top = previous.atEnd ? document.documentElement.scrollHeight
        : window.scrollY + control.getBoundingClientRect().top - previous.top;
      window.scrollTo({ top, behavior: "instant" });
    };
    const observer = new ResizeObserver(restore);
    observer.observe(document.body);
    const cancel = () => { stopped = true; observer.disconnect(); };
    // The parent sets data-theme in its layout effect. Measure once that
    // commit is complete, before the first frame in the new typeface.
    queueMicrotask(() => {
      if (stopped) return;
      restore();
      document.fonts.ready.then(() => { restore(); cancel(); });
    });
    window.addEventListener("wheel", cancel, { once: true });
    window.addEventListener("touchmove", cancel, { once: true });
    window.addEventListener("keydown", cancel, { once: true });
    return () => {
      window.removeEventListener("keydown", cancel);
      cancel();
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchmove", cancel);
    };
  }, [current.id, themed]);

  function change(id: string) {
    const rect = (themed ? trigger.current : selector.current)?.getBoundingClientRect();
    if (rect && rect.top < window.innerHeight && rect.bottom > 0) {
      position.current = {
        top: rect.top,
        atEnd: window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1,
      };
    }
    const query = new URLSearchParams(params);
    if (id === "nyc") query.delete("theme");
    else query.set("theme", id);
    router.push(pathname + (query.size ? "?" + query : "") + window.location.hash, { scroll: false });
  }

  if (themed) {
    return (
      <div className="theme-picker" ref={picker}
        onPointerDownCapture={() => { pointerInside.current = true; }}
        onBlur={event => {
          // Safari can report the surrounding page as relatedTarget when a
          // user taps a button inside the menu. Let that click finish; the
          // document pointerdown listener already handles outside taps.
          if (!pointerInside.current && !event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
        }}
        onKeyDown={event => {
          pointerInside.current = false;
          if (event.key === "Escape" && open) {
            event.preventDefault();
            setOpen(false);
            trigger.current?.focus({ preventScroll: true });
          }
          if (!open || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          const currentIndex = choices.current.findIndex(choice => choice === document.activeElement);
          const index = event.key === "Home" ? 0 : event.key === "End" ? themes.length - 1
            : (currentIndex + (event.key === "ArrowDown" ? 1 : -1) + themes.length) % themes.length;
          choices.current[index]?.focus({ preventScroll: true });
        }}>
        <span className="theme-picker-label">Theme</span>
        <button type="button" className="theme-picker-trigger" ref={trigger}
          aria-label={`Theme: ${current.label}`} aria-expanded={open} aria-controls={popupId}
          onPointerEnter={prepareFonts} onFocus={prepareFonts} onClick={event => {
            keyboardOpen.current = event.detail === 0;
            if (keyboardOpen.current) pointerInside.current = false;
            setOpen(value => !value);
          }}>
          <span>{current.label}</span>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m4 6 4 4 4-4" /></svg>
        </button>
        {open && <div className="journey-theme-options" id={popupId} role="group" aria-label="Choose theme">
          {themes.map(({ id, label }, index) => (
            <button key={id} type="button" ref={el => { choices.current[index] = el; }}
              aria-pressed={current.id === id}
              onClick={() => {
                setOpen(false);
                trigger.current?.focus({ preventScroll: true });
                if (id !== current.id) change(id);
              }}>
              <span>{label}</span>
              {current.id === id && <span className="theme-check" aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>}
      </div>
    );
  }

  return (
    <label className="theme-select">
      <span>Theme</span>
      <select ref={selector} value={current.id} onFocus={prepareFonts}
        onPointerEnter={prepareFonts} onChange={event => change(event.target.value)}>
        {themes.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select>
    </label>
  );
}
