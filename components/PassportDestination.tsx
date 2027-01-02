"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  defaultPassportDestination,
  findPassportDestination,
  formatPassportTime,
  passportDestinations,
  passportStampAt,
  type PassportDestination,
} from "@/lib/passport-destinations";

const DestinationContext = createContext<{
  destination: PassportDestination;
  selectDestination: (destination: PassportDestination) => void;
  press: number;
}>({ destination: defaultPassportDestination, selectDestination: () => {}, press: 0 });

const storageKey = "essilfie-passport-destination";

export function PassportDestinationProvider({ children }: { children: React.ReactNode }) {
  const [destination, setDestination] = useState<PassportDestination>(defaultPassportDestination);
  const [press, setPress] = useState(0);

  useEffect(() => {
    try {
      const restored = findPassportDestination(sessionStorage.getItem(storageKey));
      if (restored) setDestination(restored);
    } catch {
      // Private browsing or blocked storage must not disable the clock.
    }
  }, []);

  function selectDestination(next: PassportDestination) {
    setDestination(next);
    setPress(value => value + 1);
    try { sessionStorage.setItem(storageKey, next.id); } catch {}
  }

  return <DestinationContext.Provider value={{ destination, selectDestination, press }}>{children}</DestinationContext.Provider>;
}

export function PassportClock() {
  const { destination, press } = useContext(DestinationContext);
  const [minute, setMinute] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setMinute(Math.floor(Date.now() / 60000));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);
  const time = minute === null ? "" : formatPassportTime(destination, new Date(minute * 60000));

  return (
    <div className="passport-clock">
      <span className="passport-clock-label">Time at destination</span>
      <span key={press} className={`passport-clock-value${press ? " passport-clock-press" : ""}`}><span className="passport-clock-city">{destination.city}</span> <time dateTime={time || undefined}>{time || "••:••"}</time></span>
    </div>
  );
}

export function PassportFlight() {
  const { destination, selectDestination, press } = useContext(DestinationContext);
  const slot = useRef<HTMLDivElement>(null);
  const aircraft = useRef<HTMLDivElement>(null);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string>(destination.id);
  // A restored selection should also be the keyboard entry point, without
  // moving focus or interrupting arrow-key exploration among stamps.
  useEffect(() => { setFocusId(destination.id); }, [destination.id]);

  // One real aircraft and one set of buttons, moving from a fixed-size hero
  // slot into the reserved area in the desktop biography column. The slot
  // remains in the document, so scrolling never reflows the article.
  useLayoutEffect(() => {
    const hero = slot.current;
    const plane = aircraft.current;
    const dock = document.querySelector<HTMLElement>(".passport-dock");
    const sidebar = document.querySelector<HTMLElement>(".passport-sidebar");
    const body = document.querySelector<HTMLElement>(".journey-body");
    const header = document.querySelector<HTMLElement>(".journey-bar");
    const about = document.querySelector<HTMLElement>(".passport-sidebar .about-stop");
    const journal = document.querySelector<HTMLElement>(".journey .journal");
    if (!hero || !plane || !dock || !header || !about || !journal || !sidebar || !body) return;
    const desktop = window.matchMedia("(min-width: 941px) and (min-height: 541px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const clearFlight = () => {
      if (!plane.hasAttribute("data-flight-position")) return;
      plane.removeAttribute("data-flight-position");
      plane.style.removeProperty("--flight-left");
      plane.style.removeProperty("--flight-top");
      plane.style.removeProperty("--flight-width");
    };
    const update = () => {
      frame = 0;
      // Static mobile and very short windows never need scroll geometry reads.
      if (!desktop.matches) {
        sidebar.style.removeProperty("--passport-sidebar-limit");
        clearFlight();
        return;
      }
      const source = hero.getBoundingClientRect();
      const headerBottom = header.getBoundingClientRect().bottom;
      const stickyTop = headerBottom + 28;
      const mainRect = body.getBoundingClientRect();
      // A fixed viewport-height panel cannot reach its parent's end while
      // staying pinned: CSS pushes the entire panel above the masthead.
      // Reduce its available height as the main boundary approaches instead.
      const panelAvailable = Math.max(0, Math.min(window.innerHeight - stickyTop - 20, mainRect.bottom - stickyTop - 8));
      const limit = `${Math.floor(panelAvailable)}px`;
      if (sidebar.style.getPropertyValue("--passport-sidebar-limit") !== limit) {
        sidebar.style.setProperty("--passport-sidebar-limit", limit);
      }
      const target = dock.getBoundingClientRect();
      const scroll = window.scrollY;
      const initialTop = source.top + scroll;
      const start = Math.max(0, initialTop - headerBottom - 16);
      // The reserved dock begins just before the biography in normal flow.
      // End the flight just after its own sticky threshold, not an arbitrary
      // number of pixels after it. This keeps the reverse path identical.
      const bodyPadding = parseFloat(getComputedStyle(body).paddingTop);
      const naturalDockTop = mainRect.top + bodyPadding - target.height - 12 + scroll;
      const end = Math.max(start + 100, naturalDockTop - stickyTop + 20);
      const raw = target.width > 0
        ? Math.max(0, Math.min(1, (scroll - start) / (end - start))) : 0;
      const t = reduced.matches ? (raw >= .5 ? 1 : 0) : raw * raw * (3 - 2 * raw);
      if (t === 0) {
        clearFlight();
        return;
      }
      const mix = (a: number, b: number) => a + (b - a) * t;
      plane.dataset.flightPosition = t >= 1 ? "docked" : "moving";
      // The easing naturally scales the plane into the left column while
      // staying in the hero's vertical airspace. Bound its footprint only
      // when an unusually short viewport would otherwise cover content.
      const left = mix(source.left, target.left);
      const aboutTop = about.getBoundingClientRect().top;
      const journalRect = journal.getBoundingClientRect();
      const available = Math.max(0, Math.min(aboutTop, journalRect.top) - headerBottom - 8);
      const maxWidth = Math.max(target.width, available * 1080 / 220);
      const width = t >= 1 ? target.width : Math.min(mix(source.width, target.width), maxWidth);
      const bottomLimit = left + width > journalRect.left ? Math.min(aboutTop, journalRect.top) : aboutTop;
      const maxTop = bottomLimit - width * 220 / 1080 - 4;
      const top = t >= 1 ? target.top : Math.min(maxTop, mix(headerBottom + 16, stickyTop));
      plane.style.setProperty("--flight-left", `${left}px`);
      plane.style.setProperty("--flight-top", `${top}px`);
      plane.style.setProperty("--flight-width", `${width}px`);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const syncScrollListener = () => {
      window.removeEventListener("scroll", schedule);
      if (desktop.matches) window.addEventListener("scroll", schedule, { passive: true });
    };
    const desktopChange = () => { syncScrollListener(); schedule(); };
    const resize = new ResizeObserver(schedule);
    resize.observe(hero); resize.observe(dock); resize.observe(header); resize.observe(body);
    syncScrollListener();
    window.addEventListener("resize", schedule);
    desktop.addEventListener("change", desktopChange);
    reduced.addEventListener("change", schedule);
    update();
    return () => {
      resize.disconnect();
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      desktop.removeEventListener("change", desktopChange);
      reduced.removeEventListener("change", schedule);
      sidebar.style.removeProperty("--passport-sidebar-limit");
    };
  }, []);

  function hit(event: React.MouseEvent<HTMLDivElement> | React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return passportStampAt((event.clientX - rect.left) / rect.width * 1080, (event.clientY - rect.top) / rect.height * 220, rect.width);
  }

  function choose(city: PassportDestination) {
    setFocusId(city.id);
    selectDestination(city);
  }

  return (
    <div className="passport-flight">
      <div className="frame passport-flight-inner">
        <span role="status" className="sr-only">{press ? `Destination changed to ${destination.city}.` : ""}</span>
        <div className="passport-hero-slot" ref={slot}>
          <div className="passport-aircraft" ref={aircraft}
            role="group" aria-label="Passport stamps. Use arrow keys to explore destinations."
            data-hovering={hovered ? "true" : undefined} title={findPassportDestination(hovered)?.label}
            onPointerMove={event => {
              if (event.pointerType === "mouse") setHovered(hit(event)?.id ?? null);
            }}
            onPointerLeave={() => setHovered(null)}
            onClick={event => {
              if (event.detail === 0) return;
              const city = hit(event);
              if (city) choose(city);
            }}>
            <Image src="/evidence/projects/will30-aircraft.webp" width={3240} height={660} alt="Airplane assembled from passport stamps around the world" sizes="(max-width: 940px) 92vw, 1280px" priority draggable={false} />
            {passportDestinations.map((city, index) => {
              const [x, y, width, height] = city.bounds;
              const selected = city.id === destination.id;
              return (
                <button key={city.id} ref={element => { buttons.current[index] = element; }} type="button"
                  className="passport-hotspot" aria-label={`Set destination to ${city.label}`} aria-pressed={selected}
                  data-label={city.city} data-hover={hovered === city.id ? "true" : undefined}
                  tabIndex={focusId === city.id ? 0 : -1}
                  style={{ left: `${x / 1080 * 100}%`, top: `${y / 220 * 100}%`, width: `${width / 1080 * 100}%`, height: `${height / 220 * 100}%` }}
                  onFocus={() => setFocusId(city.id)}
                  onClick={event => { if (event.detail === 0) choose(city); }}
                  onKeyDown={event => {
                    const count = passportDestinations.length;
                    const next = event.key === "Home" ? 0 : event.key === "End" ? count - 1
                      : event.key === "ArrowRight" || event.key === "ArrowDown" ? (index + 1) % count
                      : event.key === "ArrowLeft" || event.key === "ArrowUp" ? (index + count - 1) % count : -1;
                    if (next >= 0) { event.preventDefault(); buttons.current[next]?.focus({ preventScroll: true }); }
                  }}>
                  {selected && press > 0 && <span key={press} className="passport-hotspot-press" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
