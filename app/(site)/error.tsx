"use client";
import { Btn, Palm } from "@/components/ui";
export default function Problem({ reset }: { reset: () => void }) {
  return <div className="page wrap" style={{ paddingBottom: 140 }}><div className="done"><Palm /><h1 style={{ fontSize: "clamp(2rem,4vw,3.2rem)" }}>That page tripped over</h1><p className="lead" style={{ margin: "16px auto 28px" }}>Something went wrong on our side. Try again in a moment.</p><Btn onClick={reset}>Try again</Btn></div></div>;
}
