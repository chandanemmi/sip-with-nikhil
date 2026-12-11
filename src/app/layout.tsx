import React from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nikhil Fredricks | SIP & Mutual Fund Advisor in Bengaluru",
  description:
    "Plan your SIP, lumpsum, retirement, and tax-saving investments with Nikhil Fredricks — AMFI-registered mutual fund distributor (ARN-315319) in Bengaluru. Free calculators and personalized advice.",
  keywords: [
    "SIP with Nikhil",
    "Nikhil Fredricks mutual fund",
    "SIP advisor north karnataka",
    "mutual fund distributor north karnataka",
    "ARN-315319",
    "SIP calculator India",
    "ELSS tax saving north karnataka",
    "retirement planning north karnataka",
  ],
  authors: [{ name: "Nikhil Fredricks" }],
  creator: "Nikhil Fredricks",
  metadataBase: new URL("https://www.sipwithnikhil.in/"),
  openGraph: {
    title: "Nikhil Fredricks | SIP & Mutual Fund Advisor",
    description:
      "AMFI-registered advisor helping you grow wealth through SIP, mutual funds, and goal-based investing.",
    url: "https://www.sipwithnikhil.in/",
    siteName: "Nikhil Fredricks Wealth",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nikhil Fredricks | SIP & Mutual Fund Advisor",
    description:
      "Plan SIP, lumpsum, retirement & more with Nikhil Fredricks, Bengaluru.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: "https://www.sipwithnikhil.in/",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1D9E75",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Figtree:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&family=Fraunces:ital,wght@0,300;0,500;0,700;1,300;1,500&family=Noto+Sans+Kannada:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="/site.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
