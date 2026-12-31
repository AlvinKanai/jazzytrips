"use client";
import { useEffect, useRef, useState } from "react";
import { addDays, isoDay, MONTHS, rangeText, toDay } from "@/lib/format";
import { Icon } from "./ui";

/** mode "range" picks a first and last day; "trip" picks the first day and the length does the rest. */
export function DateField({ id, mode, days = 1, min = "", good = [], value, placeholder, onChange }: { id: string; mode: "range" | "trip"; days?: number; min?: string; good?: number[]; value: string; placeholder: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => new Date(2027, 0, 1));
  const [half, setHalf] = useState("");
  const [focus, setFocus] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const [a, b] = half ? [half] : value.split("/");
  const y = month.getFullYear(), m = month.getMonth();
  const today = isoDay(new Date());

  const show = () => {
    const d = toDay(value.split("/")[0]) ?? toDay(min) ?? new Date();
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setFocus(isoDay(d));
    setOpen(true);
  };
  const close = (back = true) => {
    if (half) onChange(`${half}/${half}`);
    setHalf("");
    setOpen(false);
    if (back) box.current?.querySelector("button")?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (!open) return;
    const c = box.current!.querySelector<HTMLElement>(".cal")!, r = c.getBoundingClientRect();
    if (r.right > innerWidth - 8) c.style.left = `${innerWidth - 8 - r.right}px`;
    if (r.bottom > innerHeight - 6) c.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => box.current!.contains(e.target as Node) || close(false);
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  });
  useEffect(() => { if (open) box.current?.querySelector<HTMLElement>(`[data-day="${focus}"]`)?.focus({ preventScroll: true }); }, [open, focus, m]);

  const pick = (d: string) => {
    if (mode === "trip") { onChange(`${d}/${addDays(d, Math.max(1, days) - 1)}`); setOpen(false); box.current?.querySelector("button")?.focus({ preventScroll: true }); }
    else if (half && d >= half) { onChange(`${half}/${d}`); setHalf(""); setOpen(false); box.current?.querySelector("button")?.focus({ preventScroll: true }); }
    else { setHalf(d); setFocus(d); }
  };
  const key = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === "Escape") { e.stopPropagation(); return close(); }
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const day = (e.target as HTMLElement).dataset.day;
    if (!step || !day) return;
    e.preventDefault();
    const n = addDays(day, step), d = toDay(n)!;
    if (min && n < min) return;
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setFocus(n);
  };
  const lastBefore = isoDay(new Date(y, m, 0));
  const best = good.includes(m + 1);
  return (
    <div className={`dp ${open ? "open" : ""}`} ref={box} onKeyDown={key}>
      <button type="button" className={`dpb ${value ? "" : "nil"}`} id={id} aria-haspopup="dialog" aria-expanded={open} onClick={() => (open ? close() : show())}><Icon n="cal" /><span>{value ? rangeText(value) : placeholder}</span><Icon n="down" /></button>
      {open && <div className="cal" role="dialog" aria-label="Choose a date">
        <div className="calh"><button type="button" aria-label="Earlier month" disabled={!!min && lastBefore < min} onClick={() => setMonth(new Date(y, m - 1, 1))}><Icon n="chevl" /></button><b aria-live="polite">{MONTHS[m]} {y}</b><button type="button" aria-label="Later month" onClick={() => setMonth(new Date(y, m + 1, 1))}><Icon n="chevr" /></button></div>
        {good.length > 0 && <p className={`calg ${best ? "yes" : ""}`}><Icon n={best ? "sun" : "info"} />{best ? "A good month to go" : "Possible, but not the best season"}</p>}
        <div className="cald" aria-hidden="true">{["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <i key={d}>{d}</i>)}</div>
        <div className="calg7">{Array.from({ length: (new Date(y, m, 1).getDay() + 6) % 7 }, (_, i) => <span key={`e${i}`} />)}
          {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
            const d = isoDay(new Date(y, m, i + 1)), on = d === a || d === b, mid = !!b && d > a && d < b;
            return <button key={d} type="button" data-day={d} disabled={!!min && d < min} aria-pressed={on} tabIndex={d === focus ? 0 : -1} className={`${on ? "on" : ""} ${mid ? "mid" : ""} ${b && a !== b && d === a ? "st0" : ""} ${b && a !== b && d === b ? "en0" : ""} ${d === today ? "now" : ""}`} aria-label={toDay(d)!.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} onClick={() => pick(d)}>{i + 1}</button>;
          })}</div>
        <div className="calf"><span>{value && !half ? rangeText(value) : mode === "trip" ? `Tap the first day. The ${days} days follow.` : half ? "Now tap the last day" : "Tap the first day, then the last"}</span>{value && <button type="button" onClick={() => { setHalf(""); onChange(""); }}>Clear</button>}</div>
      </div>}
    </div>
  );
}
