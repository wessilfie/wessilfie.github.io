"use client";

import { Suspense } from "react";
import Link from "next/link";
import ThemeAwareLink from "./ThemeAwareLink";

function NavigationLinksContent() {
  return (
    <div id="navigation-links">
      <div id="section-break-head">
        <div id="section-break"></div>
      </div>
      <div id="nav-links-container">
        <div className="nav-link-item">
          <ThemeAwareLink href="/">Home</ThemeAwareLink>
        </div>
        <div className="nav-link-item">
          <ThemeAwareLink href="/projects">Projects</ThemeAwareLink>
        </div>
        <div className="nav-link-item">
          <a href="https://essilfie.substack.com" target="_blank" rel="noopener noreferrer">Writing</a>
        </div>
      </div>
    </div>
  );
}

export default function NavigationLinks() {
  return (
    <Suspense fallback={
      <div id="navigation-links">
        <div id="section-break-head">
          <div id="section-break"></div>
        </div>
        <div id="nav-links-container">
          <div className="nav-link-item">
            <Link href="/">Home</Link>
          </div>
          <div className="nav-link-item">
            <Link href="/projects">Projects</Link>
          </div>
          <div className="nav-link-item">
            <a href="https://essilfie.substack.com" target="_blank" rel="noopener noreferrer">Writing</a>
          </div>
        </div>
      </div>
    }>
      <NavigationLinksContent />
    </Suspense>
  );
}
