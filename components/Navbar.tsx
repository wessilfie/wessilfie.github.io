"use client";

import EmailReveal from "./EmailReveal";
import { useLayoutEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import ThemeAwareLink from "./ThemeAwareLink";
import { resolveTheme, themeClocks } from "@/lib/site-theme";

export function Clock() {
  const theme = resolveTheme(useSearchParams().get("theme"));
  const [time, setTime] = useState("");
  const { city: place, timeZone, seconds } = themeClocks[theme];
  const use24Hour = theme === "sydney" || theme === "london" || theme === "ams";

  useLayoutEffect(() => {
    const clock = new Intl.DateTimeFormat("en-US", {
      hourCycle: use24Hour ? "h23" : "h12", hour: use24Hour ? "2-digit" : "numeric",
      minute: "2-digit", second: seconds ? "2-digit" : undefined,
      timeZone,
    });
    const tick = () => setTime(clock.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [use24Hour, timeZone, seconds]);

  return <span className="clock"><span>{place} </span>{time}</span>;
}

export default function Navbar() {
  const home = usePathname() === "/";
  return (
    <header className="transit-bar">
      <div className="frame">
        <nav aria-label="Primary">
          <ThemeAwareLink href="/" aria-current={home ? "page" : undefined}>
            Home
          </ThemeAwareLink>
          <ThemeAwareLink href="/projects" aria-current={!home ? "location" : undefined}>Projects</ThemeAwareLink>
          <a href="https://essilfie.substack.com">Writing</a>
          <EmailReveal label="Contact" placement="below">Contact</EmailReveal>
        </nav>
      </div>
    </header>
  );
}
