import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { INDEXABLE, SITE_URL } from "@/lib/env";
import "./globals.css";

const sans = localFont({ src: "./fonts/montserrat.woff2", weight: "100 900", variable: "--font-sans", display: "swap" });
const script = localFont({ src: "./fonts/great-vibes.woff2", variable: "--font-script", display: "swap", preload: false });
const brush = localFont({ src: "./fonts/knewave.woff2", variable: "--font-brush", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Golf tours and tailor-made trips from Nairobi | Jazzy Trips N’ Tours", template: "%s | Jazzy Trips N’ Tours" },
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
