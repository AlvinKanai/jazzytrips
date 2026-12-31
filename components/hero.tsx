"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { plural } from "@/lib/format";
import type { Site } from "@/lib/content";
import { Btn, FlagDot, Icon, photoAlt, Pic } from "./ui";
import { calm } from "./motion";

export type Slide = Site["slides"][number] & { go: { id: string; title: string; img: string; days: number; rounds: number } | null };

export function Hero({ slides, line, seconds }: { slides: Slide[]; line: string; seconds: number }) {
  const [at, setAt] = useState(0);
  const [was, setWas] = useState(-1);
  const [held, setHeld] = useState(false);
  const [all, setAll] = useState(false); // the other photos load once the first one is up
  const touch = useRef<[number, number] | null>(null);
  const ms = Math.max(4, Math.min(30, seconds || 8)) * 1000;
  const go = (n: number, hold = true) => {
    const to = (n + slides.length) % slides.length;
    if (to !== at) { setWas(at); setAt(to); }
    if (hold) setHeld(true);
  };
  useEffect(() => {
    const t = setTimeout(() => setAll(true), 1500);
    if (calm()) setHeld(true);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (held || slides.length < 2) return;
    const t = setInterval(() => document.hidden || go(at + 1, false), ms);
    return () => clearInterval(t);
  });
  return (
    <section className={`hero ${held ? "held" : ""}`} style={{ "--t": `${ms}ms` } as CSSProperties} aria-roledescription="carousel" aria-label="Jazzy Trips N’ Tours"
      onTouchStart={(e) => (touch.current = [e.touches[0].clientX, e.touches[0].clientY])}
      onTouchEnd={(e) => { const s = touch.current; if (!s) return; const x = e.changedTouches[0].clientX - s[0], y = e.changedTouches[0].clientY - s[1]; if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.6) go(at + (x < 0 ? 1 : -1)); }}>
      {slides.map((s, n) => <div key={n} className={`scene ${n === at ? "on" : n === was ? "was" : ""}`}>{(n === 0 || all || n === at) && <Pic k={s.img} alt={n === at ? photoAlt(s.img, s.title) : ""} sizes="100vw" {...(n === 0 ? { loading: "eager" as const, fetchPriority: "high" as const } : {})} />}</div>)}
      <div className="hbody">
        <div className="hleft"><p className="htag"><span className="hflag"><FlagDot /></span><b>Jazzy Trips N’ Tours</b>{line && <span className="hsub">{line}</span>}</p>
          <div className="hstack">{slides.map((s, n) => {
            const T = n ? "h2" : "h1";
            return <div key={n} className={`hs ${n === at ? "on" : ""}`} aria-hidden={n !== at} inert={n !== at}><T className="hh">{s.title.split(/\s+/).flatMap((w, i) => [i ? " " : "", <span key={i} style={{ "--i": i } as CSSProperties}>{w}</span>])}</T><p>{s.text}</p><div className="row"><Btn href="/plan">Plan a trip</Btn>{s.btn && <Btn href={s.link || "/trips"} k="ink">{s.btn}</Btn>}</div></div>;
          })}</div></div>
        <div className="hside">
          {slides.length > 1 && <div className="hctl"><button type="button" onClick={() => go(at - 1)} aria-label="Previous slide"><Icon n="left" /></button><button type="button" onClick={() => setHeld(!held)} aria-label={`${held ? "Play" : "Pause"} the slides`}><Icon n={held ? "play" : "pause"} /></button><button type="button" onClick={() => go(at + 1)} aria-label="Next slide"><Icon n="arrow" /></button></div>}
          <div className="hcards">{slides.map((s, n) => (
            <div key={n} className={`hc ${n === at ? "on" : ""}`} aria-hidden={n !== at} inert={n !== at}><b className="hct"><Icon n={s.icon || "spark"} />{s.label} with Jazzy</b><ul>{s.facts.slice(0, 3).map((f, i) => <li key={f} style={{ "--i": i } as CSSProperties}><Icon n="check" />{f}</li>)}</ul>
              {s.go && <Link className="hct2" href={`/trips/${s.go.id}`}><Pic k={s.go.img} alt="" sizes="62px" /><span><small>A trip to start from</small><b>{s.go.title}</b><small>{plural(s.go.days, "day")}{s.go.rounds > 0 && `, ${plural(s.go.rounds, "round")} of golf`}</small></span><Icon n="arrow" /></Link>}</div>
          ))}</div>
          {slides.length > 1 && <div className="shows rise" role="group" aria-label="Choose a slide">{slides.map((s, n) => <button key={n} type="button" aria-pressed={n === at} onClick={() => go(n)}><Pic k={s.img} alt="" sizes="160px" /><span><Icon n={s.icon || "spark"} />{s.label}</span><u /></button>)}</div>}
        </div>
      </div>
    </section>
  );
}
