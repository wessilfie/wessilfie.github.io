"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

export default function SchipholNote() {
  const theme = useSearchParams().get("theme");
  const note = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const id = useId();
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (note.current && !note.current.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && note.current?.contains(document.activeElement)) {
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  useEffect(() => { setOpen(false); }, [theme]);
  if (theme !== "ams") return null;
  return (
    <div className="airport-note" ref={note}>
        <button ref={trigger} aria-label="Why is there a fly at Schiphol?" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(v => !v)}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
            <g transform="rotate(32 12 12)">
              <path d="M10 8 6 6 5 3m5 8-5-1-3 2m9 1-3 5-1 4m7-14 4-2 1-3m-5 8 5-1 3 2m-9 1 3 5 1 4"
                fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
              <ellipse cx="12" cy="5" rx="3" ry="2.5" />
              <ellipse cx="12" cy="13" rx="3.2" ry="7" />
              <path d="M11 10Q2 11 3 17Q5 21 11 10M13 10Q22 11 21 17Q19 21 13 10Z"
                fill="var(--paper-tone)" stroke="currentColor" strokeWidth="1.5" />
            </g>
          </svg>
        </button>
        <div className="fly-popover" hidden={!open} id={id}><p><strong>Why a fly?</strong> At Schiphol, cleaning manager Jos van Bedaf suggested putting a tiny fly in the urinals to give people something to aim at. <a href="https://worksthatwork.com/1/urinal-fly">Read the story in Works That Work</a>.</p></div>
    </div>
  );
}
