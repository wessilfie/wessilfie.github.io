"use client";

import { Suspense } from "react";
import ThemeProvider from "./ThemeProvider";
import { PassportDestinationProvider } from "./PassportDestination";

export default function ThemeWrapper({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <ThemeProvider><PassportDestinationProvider>{children}</PassportDestinationProvider></ThemeProvider>
    </Suspense>
  );
}
