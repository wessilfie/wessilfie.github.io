"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface ThemeAwareLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  [key: string]: unknown;
}

export default function ThemeAwareLink({
  href,
  children,
  className,
  ...props
}: ThemeAwareLinkProps) {
  const searchParams = useSearchParams();
  const theme = searchParams.get("theme");

  // External links
  if (href.startsWith("http") || href.startsWith("mailto:")) {
    return (
      <a href={href} className={className} {...props}>
        {children}
      </a>
    );
  }

  const [path, fragment] = href.split("#");
  const query = theme && path ? `${path.includes("?") ? "&" : "?"}theme=${encodeURIComponent(theme)}` : "";
  const finalHref = path + query + (fragment ? "#" + fragment : "");

  return (
    <Link href={finalHref} className={className} {...props}>
      {children}
    </Link>
  );
}
