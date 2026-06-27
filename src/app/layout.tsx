import React from "react";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nikhil Fredricks | SIP & Mutual Fund Advisor in Bengaluru",
  description:
    "Plan your SIP, lumpsum, retirement, and tax-saving investments with Nikhil Fredricks — AMFI-registered mutual fund distributor (ARN-315319) in Bengaluru. Free calculators and personalized advice.",
  icons: {
    icon: "/logo.png",
    apple: "/apple-icon.png",
  },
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
    canonical: "https://yourdomain.com",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
