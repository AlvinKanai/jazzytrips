"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { REACTIONS } from "@/lib/consts";
import { plural } from "@/lib/format";
import { askCookies, choose, closeToast, getState, leftStory, loadCounts, react, readingStory, start, toggleSaved, useVisitor } from "@/lib/client/visitor";
import { Icon } from "./ui";

export function SaveButton({ kind, id, name, inline, tabIndex }: { kind: "trip" | "place"; id: string; name: string; inline?: boolean; tabIndex?: number }) {
  const v = useVisitor();
  const on = (kind === "trip" ? v.trips : v.places).includes(id);
  return <button type="button" className="fav" tabIndex={tabIndex} style={inline ? { position: "static", flex: "none" } : undefined} aria-pressed={on} aria-label={`Save ${name} to my list`} onClick={() => toggleSaved(kind, id)}><Icon n="heart" /></button>;
}

export function Hearts() {
  const { trips, places } = useVisitor();
  const n = trips.length + places.length;
  return <Link key={n} className={`round hearts ${n ? "pop" : ""}`} href="/my-list" aria-label={`My list, ${plural(n, "item")}`}><Icon n="heart" />{n > 0 && <i>{n}</i>}</Link>;
}

export function ReaderBadge({ id }: { id: string }) {
  const c = useVisitor().counts[id];
  useEffect(() => void loadCounts(), []);
  if (!c?.reads && !c?.fans) return null;
  return <span className="prf">{c.reads > 0 && <span title={plural(c.reads, "reader")}><Icon n="eye" />{c.reads}</span>}{c.fans > 0 && <span title={`${c.fans} reacted`}><Icon n="heart" />{c.fans}</span>}</span>;
}
export function Readers({ id }: { id: string }) {
  const n = useVisitor().counts[id]?.reads ?? 0;
  return n ? <span className="row" style={{ gap: 7 }}><Icon n="eye" />{plural(n, "reader")}</span> : null;
}

/** Counts a reader after eight seconds on the page, if they agreed to be counted. */
export function ReadTimer({ id }: { id: string }) {
  useEffect(() => {
    loadCounts(true);
    let t = setTimeout(function go() {
      if (document.hidden) t = setTimeout(go, 4000);
      else readingStory(id);
    }, 8000);
    return () => {
      clearTimeout(t);
      leftStory();
    };
  }, [id]);
  return null;
}

export function ReactBar({ id }: { id: string }) {
  const c = useVisitor().counts[id];
  const [spark, setSpark] = useState<{ k: string; n: number } | null>(null);
  const mine = c?.mine ?? [];
  const others = (c?.fans ?? 0) - (mine.length ? 1 : 0);
  const line = mine.length ? (others > 0 ? `You and ${others === 1 ? "1 other reader" : `${others} other readers`} reacted` : "Thank you. You’re the first to react.") : others > 0 ? `${plural(others, "reader")} reacted. How was it for you?` : "Be the first to tell us";
  return (
    <div className="rbar"><div className="rb1"><h3>Did this one land?</h3><p aria-live="polite">{line}</p></div>
      <div className="rbs">{REACTIONS.map(([k, t, i]) => (
        <button key={k} type="button" data-react={k} aria-pressed={mine.includes(k)} onClick={() => { if (!mine.includes(k)) setSpark({ k, n: Date.now() }); react(id, k); }}>
          <Icon n={i} /><span>{t}</span>{(c?.kinds[k] ?? 0) > 0 && <b>{c!.kinds[k]}</b>}
          {spark?.k === k && [-3, -2, -1, 0, 1, 2, 3].map((x) => <span key={`${spark.n}${x}`} className="spk" style={{ "--dx": `${x * 17}px`, "--dy": `${-50 - Math.abs(x * 13) % 40}px`, "--r": `${x * 16}deg` } as CSSProperties} aria-hidden="true"><Icon n={i} /></span>)}
        </button>
      ))}</div></div>
  );
}

export function Toast() {
  const t = useVisitor().toast;
  return <div role="status" aria-live="polite">{t && <div className="toast" key={t.id}><span>{t.text}</span>{t.act && (t.href ? <Link href={t.href} onClick={closeToast} style={{ color: "var(--amber)", fontWeight: 600 }}>{t.act}</Link> : <button onClick={() => { closeToast(); t.run?.(); }}>{t.act}</button>)}</div>}</div>;
}

export const CookieButton = ({ className, children }: { className?: string; children: React.ReactNode }) => <button type="button" className={className} onClick={() => askCookies(true)}>{children}</button>;

export function Cookies() {
  const { ready, consent, asking } = useVisitor();
  const [late, setLate] = useState(false);
  const [more, setMore] = useState(false);
  const [pick, setPick] = useState({ stats: false, prefs: false });
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    start();
    const t = setTimeout(() => setLate(true), 1400);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!asking) return;
    const c = getState().consent;
    setPick({ stats: !!c?.stats, prefs: !!c?.prefs });
    setMore(true);
    box.current?.querySelector<HTMLElement>("input:not(:disabled)")?.focus();
  }, [asking]);
  if (!ready || !(asking || (late && !consent))) return null;
  const done = (c: typeof pick) => {
    setMore(false);
    choose(c);
  };
  const rows: [keyof typeof pick | "", string, string][] = [["", "Needed", "Your forms, your list and this choice"], ["stats", "Analytics and reader counts", "Measure visits and which stories people read"], ["prefs", "Remembering your likes", "Lets our team see your bookmarks and, if you write to us, connect them to your name"]];
  return (
    <section id="cookies" ref={box} role="dialog" aria-label="Cookie choices" className={more ? "more1" : ""}>
      <div className="ckh"><span className="ico"><Icon n="cookie" /></span><div><b>{more ? "Your cookie choices" : "A few cookies with your chai?"}</b><p>We need some to run the site. Optional analytics help us understand visits and story readership. <Link href="/privacy">Read more</Link></p></div></div>
      <div className="cko">{rows.map(([k, t, x]) => <label className="tick" key={t}><input type="checkbox" checked={k ? pick[k] : true} disabled={!k} onChange={(e) => k && setPick({ ...pick, [k]: e.target.checked })} /><u /><span>{t}<small>{x}</small></span></label>)}</div>
      <div className="ckb1"><button type="button" className="btn sm ink" onClick={() => done({ stats: false, prefs: false })}>Only what’s needed</button><button type="button" className="btn sm ink" onClick={() => done({ stats: true, prefs: true })}>Accept all</button>
        {more ? <button type="button" className="btn sm line" onClick={() => done(pick)}>Save my choices</button> : <button type="button" className="ckm" onClick={() => setMore(true)}>Choose</button>}</div>
    </section>
  );
}

const LINKS: [string, string, string][] = [["/golf", "Golf", "flag"], ["/trips", "Trips", "map"], ["/destinations", "Destinations", "pin"], ["/journal", "Journal", "book"], ["/about", "About", "heart"]];
export function NavLinks() {
  const path = usePathname();
  const box = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<CSSProperties>({ opacity: 0 });
  const [ping, setPing] = useState("");
  const rest = () => {
    const a = box.current?.querySelector<HTMLElement>("a[aria-current]");
    setAt(a ? { opacity: 1, left: a.offsetLeft, width: a.offsetWidth } : { opacity: 0 });
  };
  useEffect(() => {
    setOpen(false);
    rest();
    document.fonts?.ready.then(rest);
  }, [path]);
  useEffect(() => {
    document.getElementById("nav")?.classList.toggle("open", open);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);
  return (
    <>
      <nav aria-label="Main" id="menu" ref={box} onMouseLeave={rest}><span className="blob" style={at} />
        {LINKS.map(([h, t, i]) => <Link key={h} href={h} prefetch={false} className={ping === h ? "ping" : ""} aria-current={path === h || path.startsWith(`${h}/`) ? "page" : undefined} onMouseEnter={(e) => setAt({ opacity: 1, left: e.currentTarget.offsetLeft, width: e.currentTarget.offsetWidth })} onClick={() => { setPing(h); setTimeout(() => setPing(""), 650); }}><Icon n={i} />{t}</Link>)}
      </nav>
      <button className="round burger" type="button" aria-label="Menu" aria-expanded={open} aria-controls="menu" style={{ order: 9 }} onClick={() => setOpen(!open)}><Icon n="menu" /></button>
    </>
  );
}
