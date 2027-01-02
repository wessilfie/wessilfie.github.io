"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Clock } from "./Navbar";
import { PassportClock } from "./PassportDestination";
import { resolveTheme } from "@/lib/site-theme";
import ThemeAwareLink from "./ThemeAwareLink";

const signs = {
  sydney: ["we", "via Sydney, NSW", "Platform", "1"],
  sea: ["we-sea", "via Seattle, WA", "Gate", "A7"],
  nyc: ["we-nyc", "Downtown & Brooklyn", "Atlantic Av–Barclays Ctr", ""],
};

const atlanticRoutes = ["2", "3", "4", "5", "B", "D", "N", "Q", "R"];

export default function Header({ children }: { children?: React.ReactNode }) {
  const theme = resolveTheme(useSearchParams().get("theme"));
  const sign = theme === "london" || theme === "ams" || theme === "passport" ? null
    : signs[theme === "sea" || theme === "nyc" ? theme : "sydney"];
  const name = (
    <>
      {sign && <Image src={`/img/transitlogos/${sign[0]}.svg`} width={112} height={112} alt="" priority />}
      {theme === "london" ? <>Will{" "}<span className="london-surname">Essilfie</span></> : <span>Will Essilfie</span>}
    </>
  );

  return (
    <header className={children ? "journey-bar" : "archive-name"}>
      <div className="frame station-board">
        <div className="signature">
          {children ? <h1><a href="#about" aria-label="Will Essilfie">{name}</a></h1> : <ThemeAwareLink href="/">{name}</ThemeAwareLink>}
          {sign && <span className="via-place">{sign[1]}</span>}
        </div>
        {children}
        <div className="station-time">
          {sign && (theme === "nyc" ? <div className="gate nyc-station-gate">
            <span className="gate-label">{sign[2]}</span>
            <div className="nyc-route-bullets" role="img" aria-label="Subway routes 2, 3, 4, 5, B, D, N, Q and R">
              {atlanticRoutes.map(route => <span className={`nyc-route route-${route}`} aria-hidden="true" key={route}>{route}</span>)}
            </div>
          </div> : <div className="gate"><span className="gate-label">{sign[2]}</span> <strong>{sign[3]}</strong></div>)}
          {theme === "passport" ? <PassportClock /> : <Clock />}
        </div>
      </div>
    </header>
  );
}
