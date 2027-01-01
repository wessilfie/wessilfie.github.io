import type { Metadata } from "next";
import "./globals.css";
import "./portfolio.css";
import "./projects/[slug]/cases.css";
import "./journey.css";
import "./passport.css";
import ThemeWrapper from "@/components/ThemeWrapper";

export const metadata: Metadata = {
  metadataBase: new URL("https://essilfie.com"),
  title: "Will Essilfie | Product Leader, Builder & Writer",
  description:
    "Product leader in Brooklyn, NY, building across marketplaces, consumer products, and AI-powered search and discovery.",
  icons: {
    icon: [
      { url: "/img/favicon/favicon.ico", sizes: "any" },
      { url: "/img/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/img/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/img/favicon/apple-touch-icon.png",
  },
  openGraph: {
    title: "Will Essilfie | Product Leader, Builder & Writer",
    description:
      "Product leader in Brooklyn, NY, building across marketplaces, consumer products, and AI-powered search and discovery.",
    url: "https://essilfie.com",
    siteName: "Will Essilfie",
    locale: "en_US",
    type: "website",
    images: [{ url: "/img/general/social-nyc.png", width: 1200, height: 630, alt: "Will Essilfie, product leader, builder, and writer. New York subway-inspired wayfinding." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Will Essilfie | Product Leader, Builder & Writer",
    description:
      "Product leader in Brooklyn, NY, building across marketplaces, consumer products, and AI-powered search and discovery.",
    creator: "@dearfirstyear",
    images: [{ url: "/img/general/social-nyc.png", width: 1200, height: 630, alt: "Will Essilfie, product leader, builder, and writer. New York subway-inspired wayfinding." }],
  },
  other: {
    "theme-color": "#111111",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="nyc" suppressHydrationWarning>
      <head>
        {/* Apply the requested transit theme before the first paint, rather than
            briefly showing another theme while the client hydrates. */}
        <script dangerouslySetInnerHTML={{ __html: '(function(){var t=new URLSearchParams(location.search).get("theme");if(t==="sydney"||t===""){document.documentElement.removeAttribute("data-theme")}else{document.documentElement.setAttribute("data-theme",["nyc","london","ams","sea","passport"].includes(t)?t:"nyc")}})();' }} />
      </head>
      <body>
        <ThemeWrapper>{children}</ThemeWrapper>
      </body>
    </html>
  );
}
