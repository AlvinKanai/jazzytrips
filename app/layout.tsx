import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { INDEXABLE, SITE_URL } from "@/lib/env";
import "./globals.css";

const sans = localFont({ src: "./fonts/montserrat.woff2", weight: "100 900", variable: "--font-sans", display: "swap" });
const script = localFont({ src: "./fonts/great-vibes.woff2", variable: "--font-script", display: "swap", preload: false });
const brush = localFont({ src: "./fonts/knewave.woff2", variable: "--font-brush", display: "swap", preload: false });

const title = "Golf tours and tailor-made trips from Nairobi | Jazzy Trips N’ Tours";
const description = "Plan a golf tour, Kenya safari or tailor-made holiday from Nairobi with Jazzy Trips N’ Tours. Local travel expertise, thoughtful itineraries and a real person to help.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | Jazzy Trips N’ Tours" },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: SITE_URL,
    siteName: "Jazzy Trips N’ Tours",
    title,
    description,
    images: [{ url: "/og/golf_hero", width: 1200, height: 630, alt: "Golf tours and tailor-made trips from Nairobi" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: "/og/golf_hero", alt: "Golf tours and tailor-made trips from Nairobi" }],
  },
  applicationName: "Jazzy Trips N’ Tours",
  robots: INDEXABLE ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } } : { index: false, follow: false },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};
export const viewport: Viewport = { themeColor: "#7f3f98", colorScheme: "light" };

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-KE" className={`${sans.variable} ${script.variable} ${brush.variable}`}>
      <body>{children}</body>
    </html>
  );
}
