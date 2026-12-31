"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useVisitor } from "@/lib/client/visitor";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() ?? "";
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID?.trim() ?? "";
const consent = (allowed: boolean) => ({
  analytics_storage: allowed ? "granted" : "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
});

export function Analytics() {
  const path = usePathname();
  const { ready, consent: choice } = useVisitor();
  const allowed = ready && choice?.stats === true;

  useEffect(() => {
    if (!ready || (!GTM_ID && !GA4_ID)) return;
    const dataLayer = window.dataLayer ?? (window.dataLayer = []);
    const gtag = window.gtag ?? ((...args: unknown[]) => { dataLayer.push(args); });
    window.gtag = gtag;
    gtag("consent", "update", consent(allowed));
  }, [ready, allowed]);

  useEffect(() => {
    if (!allowed) return;
    const details = { page_path: path, page_location: window.location.href, page_title: document.title };
    if (GA4_ID) window.gtag?.("event", "page_view", details);
    if (GTM_ID) window.dataLayer?.push({ event: "jazzy_page_view", ...details });
  }, [path, allowed]);

  if (!allowed || (!GTM_ID && !GA4_ID)) return null;

  const bootstrap = [
    "window.dataLayer = window.dataLayer || [];",
    "window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};",
    `window.gtag("consent", "default", ${JSON.stringify(consent(false))});`,
    `window.gtag("consent", "update", ${JSON.stringify(consent(true))});`,
    ...(GA4_ID ? [
      'window.gtag("js", new Date());',
      `window.gtag("config", ${JSON.stringify(GA4_ID)}, { send_page_view: false });`,
    ] : []),
    ...(GTM_ID ? ['window.dataLayer.push({"gtm.start": Date.now(), event: "gtm.js"});'] : []),
  ].join("\n");

  return (
    <>
      <Script id="jazzy-google-analytics-bootstrap" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: bootstrap }} />
      {GTM_ID && <Script id="jazzy-gtm" src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`} strategy="afterInteractive" />}
      {GA4_ID && <Script id="jazzy-ga4" src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`} strategy="afterInteractive" />}
    </>
  );
}
