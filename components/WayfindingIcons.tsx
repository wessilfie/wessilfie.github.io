// Sign silhouettes share a 24-unit grid. The adjacent text carries the full label.
const schiphol = {
  about: <>
    <path fillRule="evenodd" d="M1 4h22v16H1zm2 2v12h18V6zM14 9h5v2h-5zm0 4h5v2h-5z" />
    <circle cx="8" cy="9.6" r="2.3" /><path d="M4 16.5v-1a4 3 0 0 1 8 0v1z" />
  </>,
  // A climbing aircraft with swept wings, tail and the end of the runway.
  "selected-work": <>
    <path d="m1 11.4 2.4-.8 3.1 1.8 4.2-2.1-6.3-5.5 3.2-1.4 8.6 4.2 3.7-1.8c1.6-.7 3.2-.5 3.7.6.4.9-.5 2.1-2 2.8L7.1 16.1c-1.1.5-2.1.3-2.8-.5zM1 19h22v2.5H1z" />
  </>,
  // Boarding gate and glazed passenger bridge.
  "ai-projects": <>
    <path fillRule="evenodd" d="M1 2h11v20H9v-8H4v8H1zm2.5 3v5.5h6V5zM12 7h11v10H12zm2 2.5v4h2.5v-4zm4.5 0v4H21v-4z" />
    <path d="M17 16h2.5v5H17zM15 20h6.5v2H15z" />
  </>,
  writing: <path d="m15.5 4.9 4 4-12 12-5.4 1.4 1.4-5.4zM17 3.4l1.8-1.8a1.5 1.5 0 0 1 2.1 0l1.9 1.9a1.5 1.5 0 0 1 0 2.1L21 7.4zM12 21h10v2H10z" />,
  conferences: <><circle cx="10" cy="4.7" r="3.3" /><path d="M3 14v-1.5C3 10 6 9 10 9s7 1 7 3.5V14zM2 15.5h20v2.4h-3L18 23H6l-1-5.1H2z"/><path d="M19 16v-5l-2-3" fill="none" stroke="currentColor" strokeWidth="1.7"/><circle cx="16.6" cy="7.3" r="1.7"/></>,
};

// Seattle pairs a dark silhouette with a light circular field. The airport
// signs use a separate vocabulary from the contact links and the Dutch signs.
const seattle: Record<keyof typeof schiphol, React.ReactNode> = {
  about: <>
    <circle cx="12" cy="6.4" r="1.9" />
    <path d="M9 10h4.7v7H16v2H8.6v-2h2.1v-5H9z" />
  </>,
  "selected-work": <path d="M10.8 5.5c0-1.6.6-2.6 1.2-2.6s1.2 1 1.2 2.6l.2 4.1 6.4 4V16l-6.5-2.6-.2 3.9 2.1 1.6v1.6L12 19.4l-3.2 1.1v-1.6l2.1-1.6-.2-3.9L4.2 16v-2.4l6.4-4z" />,
  "ai-projects": <>
    <rect x="4.6" y="8.2" width="14.8" height="10.4" rx="1.8" />
    <path d="M9.4 8.6V6.2h5.2v2.4" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8 8.2v10.4m8-10.4v10.4" stroke="var(--disc)" strokeWidth="1.3" />
  </>,
  writing: <path d="M4.5 6.6c2.6-.5 5.4 0 6.7 1.5V19c-1.4-1.4-4-2-6.7-1.5zm15 0c-2.6-.5-5.4 0-6.7 1.5V19c1.4-1.4 4-2 6.7-1.5z" />,
  conferences: <>
    <circle cx="12" cy="7.5" r="2.8" /><circle cx="5.9" cy="10.2" r="1.9" /><circle cx="18.1" cy="10.2" r="1.9" />
    <path d="M8.1 18.7v-3.5a3.9 3.9 0 1 1 7.8 0v3.5zM3.5 15.3c.1-2.1 1.8-3 3.7-2.3a8 8 0 0 0-.5 3.9H4.2zm17 0c-.1-2.1-1.8-3-3.7-2.3a8 8 0 0 1 .5 3.9h2.5z" />
  </>,
};

export function AirportIcon({ airport, name }: { airport: "ams" | "sea"; name: keyof typeof schiphol }) {
  return (
    <svg className="sign-icon" aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      {airport === "sea" ? <><circle cx="12" cy="12" r="12" fill="var(--disc)" />{seattle[name]}</> : schiphol[name]}
    </svg>
  );
}

const symbols = {
  email: <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <rect x="2" y="4.5" width="20" height="15" rx="2" />
    <path d="m3 6 9 7 9-7" />
  </g>,
  linkedin: <g fill="none" stroke="currentColor">
    <rect x="2.5" y="2.5" width="19" height="19" rx="2" strokeWidth="1.7" />
    <circle cx="7.5" cy="7.4" r="1.35" fill="currentColor" stroke="none" />
    <path d="M7.5 10.3v7.4m4-7.4v7.4m0-4.1c0-4.3 5.6-4.6 5.6-.6v4.7" strokeWidth="2.2" />
  </g>,
  github: <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />,
  substack: <path d="M3 3h18M3 7h18M4 11h16v10l-8-4.7L4 21z"
    fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />,
};

export default function WayfindingIcon({ name }: {name: keyof typeof symbols}) {
  return <svg className="sign-icon" aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">{symbols[name]}</svg>;
}
