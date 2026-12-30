"use client";
import { useEffect } from "react";

const FILES = ["icons", "purify.min", "kit", "store", "fields", "admin"];
let started = false;

/** Starts the admin after React has finished with the page, so the two never change it at the same time. */
export function Start() {
  useEffect(() => {
    if (started) return;
    started = true;
    for (const f of FILES) {
      const s = document.createElement("script");
      s.src = `/admin-app/${f}.js`;
      s.async = false; // keeps the order
      document.body.append(s);
    }
  }, []);
  return null;
}
