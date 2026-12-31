"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export default function EmailReveal({ children, className = "", label = "Email", placement = "above" }: {
  children: ReactNode; className?: string; label?: string; placement?: "above" | "below";
}) {
  const [address, setAddress] = useState("");
  const wrapper = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(e.target as Node)) setAddress("");
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && address) {
        setAddress("");
        if (wrapper.current?.contains(document.activeElement)) button.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [address]);
  return <span className={`email-reveal email-reveal-${placement}`} ref={wrapper}
    onBlur={e => { if (!wrapper.current?.contains(e.relatedTarget as Node)) setAddress(""); }}>
    <button ref={button} className={`email-reveal-trigger ${className}`} type="button" aria-label={label}
      aria-expanded={Boolean(address)} aria-controls={id}
      onClick={() => setAddress(current => current ? "" : ["will", "essilfie"].join(".") + "@" + ["mac", "com"].join("."))}>
      {children}
    </button>
    <span className="email-reveal-panel" id={id} hidden={!address}>
      {address && <a className="email-reveal-address" href={"mailto:" + address}>{address}</a>}
    </span>
  </span>;
}
