"use client";
import type { ReactNode } from "react";
import { useVisitor } from "@/lib/client/visitor";
import { Btn, Icon } from "./ui";

export function MyList({ trips, places }: { trips: Record<string, ReactNode>; places: Record<string, ReactNode> }) {
  const v = useVisitor(), t = v.trips.filter((i) => trips[i]), p = v.places.filter((i) => places[i]), any = t.length + p.length > 0;
  return (
    <div className="page"><div className="wrap phead"><div className="kick"><Icon n="heart" />My list</div><h1>{!v.ready || any ? "The ones you keep coming back to" : "Your list is empty"}</h1><p className="lead" style={{ marginTop: 24 }}>{!v.ready || any ? "Send us these and we will build your plan around them." : "Tap the heart on any trip or destination and it will wait for you here."}</p></div>
      <div className="wrap" style={{ paddingBottom: 120 }}>{t.length > 0 && <div className="grid">{t.map((i) => trips[i])}</div>}{p.length > 0 && <><h2 style={{ margin: `${t.length ? 70 : 0}px 0 28px`, fontSize: "clamp(1.7rem,2.6vw,2.3rem)" }}>Places you like</h2><div className="places">{p.map((i) => places[i])}</div></>}
        <div className="row" style={{ marginTop: 44 }}>{any ? <Btn href="/plan">Plan these with us</Btn> : <Btn href="/trips">Browse trips</Btn>}</div></div></div>
  );
}
