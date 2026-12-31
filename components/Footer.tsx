"use client";

import EmailReveal from "./EmailReveal";
import ThemeSwitcher from "./ThemeSwitcher";
import ThemeAwareLink from "./ThemeAwareLink";

export default function Footer() {
  return (
    <div id="footer-wrapper" className="frame">
      <footer id="footer">
        <div className="footer-left">
          <span className="footer-name">
            <span className="footer-firstname">Will</span>
            <br className="mobile-break" />
            <span className="desktop-space"> </span>
            <span className="footer-lastname">Essilfie</span>
          </span>
        </div>
        <nav className="footer-right" aria-label="Footer">
          <ThemeAwareLink href="/">Home</ThemeAwareLink>
          <span className="footer-dot">·</span>
          <ThemeAwareLink href="/projects">Projects</ThemeAwareLink>
          <span className="footer-dot">·</span>
          <a href="https://essilfie.substack.com" target="_blank" rel="noopener noreferrer">Writing</a>
          <span className="footer-dot">·</span>
          <a href="https://linkedin.com/in/wessilfie" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <span className="footer-dot">·</span>
          <a href="https://github.com/wessilfie" target="_blank" rel="noopener noreferrer">GitHub</a>
          <span className="footer-dot">·</span>
          <a href="https://instagram.com/wessilfie" target="_blank" rel="noopener noreferrer">Instagram</a>
          <span className="footer-dot">·</span>
          <EmailReveal>Email</EmailReveal>
        </nav>
        <ThemeSwitcher />
      </footer>
    </div>
  );
}
