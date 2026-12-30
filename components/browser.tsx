"use client";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useVisitor } from "@/lib/client/visitor";
import { calm } from "./motion";
import { Btn, Icon, Palm } from "./ui";

export type Item = { id: string; card: ReactNode; text: string; f: Record<string, string[]>; sort?: Record<string, number>; first?: boolean };
type Option = [value: string, label: string, icon?: string];
export type Filter = { key: string; label: string; icon: string; options: Option[] };
type Props = { id: string; items: Item[]; one: string; many?: string; className: string; areas?: Option[]; search?: string; filters: Filter[]; sorts?: [string, string][]; max?: number };

const kept = new Map<string, Record<string, string>>(); // choices survive a look at one trip and back
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Browser({ id, items, one, many = `${one}s`, className, areas, search, filters, sorts, max = 99 }: Props) {
  const { counts } = useVisitor();
  const [v, setV] = useState<Record<string, string>>({});
  const grid = useRef<HTMLDivElement>(null);
  const old = useRef<Map<string, DOMRect> | null>(null);
  useEffect(() => { const k = kept.get(id); if (k) setV(k); }, [id]);
  const set = (p: Record<string, string>) => {
    old.current = new Map([...(grid.current?.querySelectorAll<HTMLElement>("[data-id]") ?? [])].map((e) => [e.dataset.id!, e.getBoundingClientRect()]));
    const n = { ...v, ...p };
    kept.set(id, n);
    setV(n);
  };
  const ok = (i: Item, w: Record<string, string>) => (!w.q || i.text.includes(w.q.toLowerCase())) && Object.entries(w).every(([k, x]) => !x || k === "q" || k === "sort" || i.f[k]?.includes(x));
  const hits = items.filter((i) => ok(i, v));
  const any = Object.values(v).some(Boolean);
  const rank = (i: Item) => (v.sort === "read" ? -(counts[i.id]?.reads ?? 0) : v.sort === "love" ? -(counts[i.id]?.fans ?? 0) : (i.sort?.[v.sort] ?? 0));
  const list = (v.sort ? [...hits].sort((a, b) => rank(a) - rank(b)) : max < 99 && !any ? [...hits.filter((x) => x.first), ...hits.filter((x) => !x.first)] : hits).slice(0, max);

  useLayout(() => {
    const was = old.current;
    old.current = null;
    if (!was || calm()) return;
    [...grid.current!.querySelectorAll<HTMLElement>("[data-id]")].forEach((e, i) => {
      const r = was.get(e.dataset.id!), n = e.getBoundingClientRect(), easing = "cubic-bezier(.22,.8,.2,1)";
      if (!r) e.animate([{ opacity: 0, transform: "translateY(34px) scale(.95)" }, { opacity: 1, transform: "none" }], { duration: 620, delay: Math.min(i, 8) * 55, easing, fill: "backwards" });
      else if (r.left !== n.left || r.top !== n.top) e.animate([{ transform: `translate(${r.left - n.left}px,${r.top - n.top}px)` }, { transform: "none" }], { duration: 620, easing });
    });
  });

  return (
    <>
      <div className="fbar rise">
        {areas && <div className="seg" role="group" aria-label="Region">{areas.map(([a, t, i]) => <button key={a} type="button" aria-pressed={(v.area ?? "") === a} onClick={() => set({ area: a })}><Icon n={i!} /><span>{t}</span><small>{items.filter((x) => ok(x, { ...v, area: a })).length}</small></button>)}</div>}
        {search && <div className="s"><Icon n="search" /><input type="search" placeholder={search} aria-label={search} value={v.q ?? ""} onChange={(e) => set({ q: e.target.value })} /></div>}
        {filters.map((f) => <Drop key={f.key} f={f} value={v[f.key] ?? ""} count={(x) => items.filter((i) => ok(i, { ...v, [f.key]: x })).length} pick={(x) => set({ [f.key]: x })} />)}
        {sorts && <Drop f={{ key: "sort", label: "Sort", icon: "sort", options: sorts }} value={v.sort ?? ""} pick={(x) => set({ sort: x })} />}
        <button type="button" className="clear" disabled={!any} onClick={() => set(Object.fromEntries(Object.keys(v).map((k) => [k, ""])))}><Icon n="x" />Clear</button>
      </div>
      <p className="tally" aria-live="polite">Showing <b>{list.length}</b> of {hits.length} {hits.length === 1 ? one : many}</p>
      <div className={className} ref={grid}>
        {list.map((i) => <Show key={i.id}>{i.card}</Show>)}
        {!list.length && <div className="none"><Palm /><h3>Nothing matches yet</h3><p className="small" style={{ marginTop: 8 }}>Loosen a filter, or let us design it from scratch.</p><div className="row"><button type="button" className="btn line sm" onClick={() => set(Object.fromEntries(Object.keys(v).map((k) => [k, ""])))}>Clear filters</button><Btn href="/plan" k="sm">Plan a trip</Btn></div></div>}
      </div>
    </>
  );
}
const Show = ({ children }: { children: ReactNode }) => children;

function Drop({ f, value, count, pick }: { f: Filter; value: string; count?: (v: string) => number; pick: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [dx, setDx] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const on = f.options.find((o) => o[0] === value && value);
  useEffect(() => {
    if (!open) return;
    const b = box.current!, ul = b.querySelector("ul")!;
    setDx(Math.min(0, document.documentElement.clientWidth - 12 - ul.offsetWidth - b.getBoundingClientRect().left));
    (b.querySelector<HTMLElement>("[aria-selected=true]") ?? b.querySelector<HTMLElement>("li"))?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => b.contains(e.target as Node) || setOpen(false);
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [open]);
  const close = () => { setOpen(false); box.current?.querySelector("button")?.focus(); };
  const key = (e: React.KeyboardEvent) => {
    const li = [...box.current!.querySelectorAll<HTMLElement>("li")], i = li.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape" && open) close();
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!open) setOpen(true); else li[(i + (e.key === "ArrowDown" ? 1 : -1) + li.length) % li.length].focus(); }
    else if ((e.key === "Enter" || e.key === " ") && i >= 0) { e.preventDefault(); li[i].click(); }
    else if (e.key === "Tab") setOpen(false);
  };
  const all: Option[] = [["", "Any"], ...f.options];
  return (
    <div className={`dd ${on ? "set" : ""} ${open ? "open" : ""}`} ref={box} style={{ "--dx": `${dx}px` } as CSSProperties} onKeyDown={key}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={on ? `${f.label}: ${on[1]}` : f.label} onClick={() => setOpen(!open)}><Icon n={f.icon} /><span>{on ? on[1] : f.label}</span><Icon n="down" /></button>
      <ul role="listbox" aria-label={f.label}>{all.map(([a, t, i]) => <li key={a} role="option" tabIndex={-1} aria-selected={a === value} onClick={() => { pick(a); close(); }}><Icon n={i ?? f.icon} />{t}{count && open && <small>{count(a)}</small>}</li>)}</ul>
    </div>
  );
}
