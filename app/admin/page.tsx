import type { Metadata } from "next";
import { Start } from "./start";
import "./admin.css";

export const metadata: Metadata = { title: "Team", robots: { index: false, follow: false } };

// The admin is one app that runs after sign-in. Every piece of data it shows comes from /api/admin, which checks who is asking.
export default function Admin() {
  return (
    <>
      <div id="admin" />
      <div id="toast" role="status" aria-live="polite" />
      <Start />
    </>
  );
}
