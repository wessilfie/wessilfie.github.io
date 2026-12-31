"use client";

import { useLayoutEffect } from "react";
import { useSearchParams } from "next/navigation";
import { resolveTheme } from "@/lib/site-theme";

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();

  useLayoutEffect(() => {
    const theme = resolveTheme(searchParams.get("theme"));

    if (theme === "sea" || theme === "nyc" || theme === "london" || theme === "ams") {
      document.documentElement.setAttribute("data-theme", theme);
      document.body.setAttribute("data-theme", theme);
    } else {
      document.documentElement.removeAttribute("data-theme");
      document.body.removeAttribute("data-theme");
    }
  }, [searchParams]);

  return <>{children}</>;
}
