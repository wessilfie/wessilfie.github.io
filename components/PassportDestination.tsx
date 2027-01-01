"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useState } from "react";
import {
  defaultPassportDestination,
  findPassportDestination,
  formatPassportTime,
  passportDestinations,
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
  const { destination } = useContext(DestinationContext);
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
      <span className="passport-clock-value"><span className="passport-clock-city">{destination.city}</span> <time dateTime={time || undefined}>{time || "••:••"}</time></span>
    </div>
  );
}

export function PassportFlight() {
  const { destination, selectDestination, press } = useContext(DestinationContext);
  return (
    <div className="passport-flight">
      <div className="frame passport-flight-inner">
        <div className="passport-flight-controls">
          <div className="passport-flight-label">A world of<br /> work &amp; ideas</div>
          <div className="passport-destination">
            <label className="passport-select">
              <span>Choose a destination</span>
              <select value={destination.id} onChange={event => {
                const next = findPassportDestination(event.target.value);
                if (next) selectDestination(next);
              }}>
                {passportDestinations.map(city => <option key={city.id} value={city.id}>{city.label}</option>)}
              </select>
            </label>
            <div key={`${destination.id}-${press}`} className={`passport-impression${press ? " passport-impression-press" : ""}`} aria-hidden="true">
              <Image src={`/themes/passport/${destination.id}.webp`} width={660} height={432} alt="" sizes="84px" />
            </div>
          </div>
          <span className="passport-hint">Tap a featured stamp to see its local time.</span>
          <span role="status" className="sr-only">{press ? `Destination changed to ${destination.city}.` : ""}</span>
        </div>
        <div className="passport-aircraft" aria-label="Passport stamp destinations">
          <Image src="/themes/passport/aircraft.webp" width={3240} height={660} alt="Airplane assembled from passport stamps around the world" sizes="(max-width: 940px) 92vw, 980px" priority />
          {passportDestinations.map(city => {
            const [x, y, width, height] = city.bounds;
            const selected = city.id === destination.id;
            return (
              <button key={city.id} type="button"
                className="passport-hotspot" aria-label={`Set destination to ${city.label}`} aria-pressed={selected} title={city.label}
                style={{ left: `${x / 1080 * 100}%`, top: `${y / 220 * 100}%`, width: `${width / 1080 * 100}%`, height: `${height / 220 * 100}%` }}
                onClick={() => selectDestination(city)}>
                {selected && press > 0 && <span key={press} className="passport-hotspot-press" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
