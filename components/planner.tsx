"use client";
// One planner, two uses: the Plan a trip page, and the request form on a trip page.
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CODES, STYLES, STYLE_ICON } from "@/lib/consts";
import { isEmail, isoDay, mailHint, MONTHS, plural, rangeDays, rangeText } from "@/lib/format";
import { post, toast, useVisitor } from "@/lib/client/visitor";
import { DateField } from "./date-field";
import { Bead, Btn, Icon, Ico, Palm, Pic } from "./ui";

type PlaceOption = { id: string; name: string; img: string; within: string };
type TripInfo = { id: string; title: string; days: number; rounds: number; good: number[] };
export type FormOptions = { occasion: string[]; budget: string[]; stay: string[]; from: string[]; tweak: string[]; heard: string[]; newsAsk: string };
type Plan = { step: number; sent: boolean; styles: string[]; places: string[]; months: string[]; tweaks: string[]; when: "dates" | "months"; dates: string; flex: string; days: number; adults: number; kids: number; golfers: number; occasion: string; budget: string; stay: string; city: string; code: string; phone: string; reach: string; heard: string; news: boolean; name: string; email: string; note: string };
type Step = "style" | "where" | "when" | "who" | "tweak" | "you";

const STEP: Record<Step, [tab: string, icon: string, title: string, help: string]> = {
  style: ["Style", "compass", "What sounds good?", "Pick as many as you like."],
  where: ["Where", "pin", "Where are we going?", "Choose one or a few. Somewhere else in mind? Tell us in the last step."],
  when: ["When", "cal", "When would you like to go?", "Exact dates or a rough month, both are fine."],
  who: ["Who", "users", "Who’s coming?", "It helps us choose the right rooms, cars and tee times."],
  tweak: ["Yours", "pen", "What would you change?", "Every trip here is a starting point."],
  you: ["You", "user", "Where do we send the plan?", "A real person reads this. There is nothing to pay."],
};
const LENGTHS: [number, string][] = [[4, "Long weekend"], [7, "One week"], [10, "Ten days"], [14, "Two weeks"]];
const FLEX = ["Dates are fixed", "Give or take a few days"];
const fresh = (days: number, me?: { name: string; email: string }): Plan => ({ step: 0, sent: false, styles: [], places: [], months: [], tweaks: [], when: "dates", dates: "", flex: "", days, adults: 2, kids: 0, golfers: 0, occasion: "", budget: "", stay: "", city: "", code: "+254", phone: "", reach: "Email", heard: "", news: false, name: me?.name ?? "", email: me?.email ?? "", note: "" });
const cut = (a: string[], n = 3) => (a.length > n ? `${a.slice(0, n).join(", ")} +${a.length - n}` : a.join(", "));
const kids = (n: number) => (n === 1 ? "1 child" : `${n} children`);
const load = (k: string) => { try { return JSON.parse(sessionStorage.getItem(k) ?? "null"); } catch { return null; } };
const keep = (k: string, v: unknown) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} };

export function Planner({ trip, places, options, savedNames, intro, contacts }: { trip?: TripInfo; places: PlaceOption[]; options: FormOptions; savedNames: Record<string, string>; intro?: ReactNode; contacts?: ReactNode }) {
  const store = trip ? `jazzy-ask-${trip.id}` : "jazzy-plan";
  const [p, setP] = useState<Plan>(() => fresh(trip?.days ?? 7));
  const [dir, setDir] = useState(1);
  const [err, setErr] = useState<{ on: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [trap, setTrap] = useState("");
  const wz = useRef<HTMLDivElement>(null);
  const ready = useRef(false);
  const v = useVisitor();

  // pick up a half-finished form, and anything the link asked for
  useEffect(() => {
    const me = load("jazzy-me") ?? undefined, old = load(store), q = new URLSearchParams(location.search);
    const n: Plan = old && !old.sent ? { ...fresh(trip?.days ?? 7, me), ...old } : fresh(trip?.days ?? 7, me);
    const style = q.get("style"), place = q.get("place");
    if (!trip && style && STYLES.includes(style) && !n.styles.includes(style)) n.styles = [...n.styles, style];
    if (!trip && place && places.some((x) => x.id === place) && !n.places.includes(place)) n.places = [...n.places, place];
    setP(n);
    ready.current = true;
  }, [store]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready.current) keep(store, p); }, [p, store]);

  const steps: Step[] = trip ? ["when", "who", "tweak", "you"] : ["style", "where", "when", "who", "you"];
  const n = Math.min(p.step, steps.length - 1), key = steps[n], last = n === steps.length - 1;
  const golfy = trip ? trip.rounds > 0 : p.styles.includes("Golf safaris");
  const up = (x: Partial<Plan>) => { setP((o) => ({ ...o, ...x })); setErr(null); };
  const flip = (k: "styles" | "places" | "months" | "tweaks", x: string) => up({ [k]: p[k].includes(x) ? p[k].filter((y) => y !== x) : [...p[k], x] });
  const place = (id: string) => places.find((x) => x.id === id);
  const months = [...p.months].sort((a, b) => MONTHS.indexOf(a) - MONTHS.indexOf(b));
  const dirty = n > 0 || [p.styles, p.places, p.months, p.tweaks].some((a) => a.length) || p.adults !== 2 || p.kids > 0 || !!(p.dates || p.note || p.phone || p.occasion || p.budget || p.stay || p.city);
  const to = (s: number) => {
    setDir(s > n ? 1 : -1);
    up({ step: s });
    requestAnimationFrame(() => {
      wz.current?.querySelector<HTMLElement>("#w-h")?.focus({ preventScroll: true });
      const top = wz.current?.getBoundingClientRect().top ?? 100;
      if (top < 90) scrollBy({ top: top - 130, behavior: "smooth" });
    });
  };
  const reset = () => {
    const old = p;
    setP(fresh(trip?.days ?? 7, { name: old.name, email: old.email }));
    if (!old.sent) toast("Form cleared", "Undo", () => setP(old));
  };
  const fail = (on: string, text: string) => {
    setErr({ on, text });
    document.getElementById(on)?.focus();
  };
  async function send() {
    if (!p.name.trim()) return fail("w-name", "Add your name so we know who to reply to.");
    if (!isEmail(p.email.trim())) return fail("w-email", "Check the email address. It should look like name@example.com.");
    const ph = p.phone.replace(/\D/g, "").replace(/^0/, "");
    if ((ph && ph.length < 6) || (!ph && p.reach !== "Email")) return fail("w-phone", ph ? "That number looks too short." : `Add a number so we can ${p.reach === "Call" ? "call" : "message"} you, or choose email.`);
    setBusy(true);
    const when = p.when === "dates" && p.dates ? rangeText(p.dates) + (p.flex === FLEX[1] ? ", flexible" : "") : p.when === "months" ? months.join(", ") : "";
    const names = (l: string[]) => l.map((i) => savedNames[i]).filter(Boolean).join(", ");
    const lead = Object.fromEntries(Object.entries({ flying_from: p.city, occasion: p.occasion, budget: p.budget, stay: p.stay, golfers: golfy && p.golfers ? String(p.golfers) : "", changes: p.tweaks.join(", "), phone: ph ? `${p.code} ${ph}` : "", reach_by: p.reach, heard: p.heard, start: p.when === "dates" ? p.dates.split("/")[0] : "" }).filter(([, x]) => x));
    try {
      await post("/api/requests", {
        name: p.name, email: p.email, website: trap, news: p.news, lead,
        trip: trip?.title ?? (p.styles.join(", ") || "Open to ideas"),
        when: [when, (when || !trip) && plural(p.days, "day")].filter(Boolean).join(", "),
        people: plural(p.adults, "adult") + (p.kids ? `, ${kids(p.kids)}` : ""),
        note: [!trip && `Where: ${p.places.map((i) => place(i)?.name).filter(Boolean).join(", ") || "Surprise me"}`, v.trips.length > 0 && `Saved trips: ${names(v.trips)}`, v.places.length > 0 && `Saved places: ${names(v.places)}`, p.note.trim()].filter(Boolean).join("\n"),
        from: trip ? "Trip page" : "Trip planner",
      });
      const me = { name: p.name.trim(), email: p.email.trim() };
      keep("jazzy-me", me);
      setP({ ...fresh(trip?.days ?? 7, me), sent: true });
      // the form was tall and the thank-you is short, so bring it into view
      requestAnimationFrame(() => {
        const top = wz.current?.getBoundingClientRect().top ?? 100;
        if (top < 90) scrollBy({ top: top - 130, behavior: "smooth" });
      });
    } catch (e) {
      setErr({ on: "", text: (e as Error).message });
    }
    setBusy(false);
  }

  const seg = (k: "flex" | "stay" | "reach", opts: string[], icons: string[] = []) => <div className="pick1" role="group">{opts.map((o, i) => <button key={o} type="button" aria-pressed={p[k] === o} onClick={() => up({ [k]: p[k] === o && k !== "reach" ? "" : o })}>{icons[i] && <Icon n={icons[i]} />}{o}</button>)}</div>;
  const select = (id: string, icon: string, k: "city" | "occasion" | "budget" | "heard", opts: string[], ph: string) => <div className="fin sel"><Icon n={icon} /><select id={id} value={p[k]} className={p[k] ? "" : "nil"} onChange={(e) => up({ [k]: e.target.value })}><option value="">{ph}</option>{opts.map((o) => <option key={o}>{o}</option>)}</select><Icon n="down" /></div>;
  const step = (k: "adults" | "kids" | "golfers", label: string, icon: string, help?: string) => {
    const max = k === "golfers" ? p.adults + p.kids : 40, min = k === "adults" ? 1 : 0;
    const by = (d: number) => { const x = { ...p, [k]: Math.max(min, Math.min(max, p[k] + d)) }; up({ [k]: x[k], golfers: Math.min(x.golfers, x.adults + x.kids) }); };
    return <div className="stepr"><span><Icon n={icon} /><span>{label}{help && <small>{help}</small>}</span></span><div><button type="button" aria-label={`Fewer: ${label}`} onClick={() => by(-1)}><Icon n="minus" /></button><output aria-live="polite">{p[k]}</output><button type="button" aria-label={`More: ${label}`} onClick={() => by(1)}><Icon n="plus" /></button></div></div>;
  };
  const bad = (id: string) => (err?.on === id ? { "aria-invalid": true, "aria-describedby": "w-err" } : {});
  const note = (ph: string) => <div className="fin"><Icon n="pen" /><textarea id="w-note" value={p.note} maxLength={4000} placeholder={ph} onChange={(e) => up({ note: e.target.value })} /></div>;
  const tile = (d: PlaceOption) => <button key={d.id} type="button" className="opt pc" aria-pressed={p.places.includes(d.id)} onClick={() => flip("places", d.id)}><Pic k={d.img} alt="" sizes="200px" /><Icon n="check" /><span>{d.name}</span></button>;
  const listed = [...v.trips, ...v.places].map((i) => savedNames[i]).filter(Boolean);
  const hint = mailHint(p.email);

  const body: Record<Step, () => ReactNode> = {
    style: () => <div className="opts">{[...STYLES, "Travel management"].map((s) => <button key={s} type="button" className="opt" aria-pressed={p.styles.includes(s)} onClick={() => flip("styles", s)}><Ico n={STYLE_ICON[s]} /><span>{s}</span><em><Icon n="check" /></em></button>)}</div>,
    where: () => <><div className="opts">{places.filter((d) => !d.within).map(tile)}</div><details className="more" open={p.places.some((x) => place(x)?.within) || undefined}><summary><Icon n="plus" />Pick places inside Kenya</summary><div className="opts">{places.filter((d) => d.within === "kenya").map(tile)}</div></details></>,
    when: () => <>
      <div className="seg two1" role="group" aria-label="How to choose">{([["dates", "I have dates", "cal"], ["months", "Just a month", "sun"]] as const).map(([k, t, i]) => <button key={k} type="button" aria-pressed={p.when === k} onClick={() => up({ when: k })}><Icon n={i} /><span>{t}</span></button>)}</div>
      {p.when === "dates" ? <><label htmlFor="w-dates">{trip ? "First day" : "Travel dates"}</label><DateField id="w-dates" mode={trip ? "trip" : "range"} days={trip?.days} min={isoDay(new Date())} good={trip?.good} value={p.dates} placeholder={trip ? "Pick your first day" : "Pick first and last day"} onChange={(d) => up({ dates: d, ...(trip || !d ? {} : { days: rangeDays(d) }) })} />{seg("flex", FLEX)}</>
        : <><span className="lab">Months that work</span><div className="months">{MONTHS.map((m) => <button key={m} type="button" aria-label={m} aria-pressed={p.months.includes(m)} onClick={() => flip("months", m)}>{m.slice(0, 3)}</button>)}</div></>}
      {!trip && p.when === "months" && <div className="long"><label htmlFor="w-days" className="lab">How long?<output>{plural(p.days, "day")}</output></label><input id="w-days" type="range" min={2} max={21} value={p.days} style={{ "--p": `${((p.days - 2) / 19) * 100}%` } as CSSProperties} onChange={(e) => up({ days: +e.target.value })} /><div className="durs">{LENGTHS.map(([d, t]) => <button key={d} type="button" aria-pressed={p.days === d} onClick={() => up({ days: d })}>{t}</button>)}</div></div>}
      <label htmlFor="w-city">Flying from</label>{select("w-city", "takeoff", "city", options.from, "Choose a city")}</>,
    who: () => <><div style={{ marginTop: 18 }}>{step("adults", "Adults", "users")}{step("kids", "Children", "baby", "Under 12")}{golfy && step("golfers", "Playing golf", "flag", "Of everyone above")}</div><label htmlFor="w-occ">Is it for something special?</label>{select("w-occ", "gift", "occasion", options.occasion, "Choose an occasion")}<label htmlFor="w-bud">Rough budget per person</label>{select("w-bud", "wallet", "budget", options.budget, "Choose a range")}<span className="lab">How do you like to stay?</span>{seg("stay", options.stay)}</>,
    tweak: () => <><div className="tws">{options.tweak.filter((x) => golfy || !/golf/i.test(x)).map((x) => <button key={x} type="button" className="chip" aria-pressed={p.tweaks.includes(x)} onClick={() => flip("tweaks", x)}><Icon n={p.tweaks.includes(x) ? "check" : "plus"} />{x}</button>)}</div><label htmlFor="w-note">Anything else we should know?</label>{note("Handicaps, food, birthdays, must-sees")}</>,
    you: () => <>
      {listed.length > 0 && !trip && <div className="ask1"><Ico n="heart" /><span><b>We will include your list</b><small>{cut(listed)}</small></span></div>}
      <label htmlFor="w-name">Your name</label><div className="fin"><Icon n="user" /><input id="w-name" autoComplete="name" maxLength={120} placeholder="Wanjiru Kamau" value={p.name} onChange={(e) => up({ name: e.target.value })} {...bad("w-name")} /></div>
      <label htmlFor="w-email">Email</label><div className="fin"><Icon n="mail" /><input id="w-email" type="email" autoComplete="email" maxLength={200} placeholder="you@email.com" value={p.email} onChange={(e) => up({ email: e.target.value })} {...bad("w-email")} /></div>
      {hint && <button type="button" className="hintm" onClick={() => up({ email: hint })}>Did you mean <b>{hint}</b>?</button>}
      <label htmlFor="w-phone">Phone or WhatsApp <small>optional</small></label><div className="tel"><select value={p.code} aria-label="Country code" onChange={(e) => up({ code: e.target.value })}>{CODES.map(([c, t]) => <option key={c} value={c}>{c} {t}</option>)}</select><input id="w-phone" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} placeholder="712 345 678" value={p.phone} onChange={(e) => up({ phone: e.target.value })} {...bad("w-phone")} /></div>
      <span className="lab">Best way to reach you</span>{seg("reach", ["Email", "WhatsApp", "Call"], ["mail", "msg", "phone"])}
      <label htmlFor="w-heard">How did you find us? <small>optional</small></label>{select("w-heard", "spark", "heard", options.heard, "Choose one")}
      {!trip && <><label htmlFor="w-note">Anything else? <small>optional</small></label>{note("Another country, handicaps, birthdays, must-sees")}</>}
      <NewsTick text={options.newsAsk} on={p.news} set={(news) => up({ news })} />
      <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} /></>,
  };

  const form = (
    <div className="wz" ref={wz} onKeyDown={(e) => { if (e.key === "Enter" && e.target instanceof HTMLInputElement && e.target.type !== "checkbox") { e.preventDefault(); if (last) send(); else to(n + 1); } }}>
      {p.sent ? <div className="done"><Palm c="dance" /><h3 style={{ fontSize: "1.9rem" }}>Asante, {p.name.split(" ")[0]}!</h3><p className="lead" style={{ margin: "12px auto 26px" }}>Your request is with the Jazzy team, and a confirmation is on its way to {p.email}.</p><Btn href="/trips" k="ink">Browse trips</Btn><button type="button" className="tkr dk" onClick={reset}><Icon n="refresh" />{trip ? "Ask again" : "Plan another trip"}</button></div> : <>
        <div className="prog" style={{ "--n": steps.length } as CSSProperties} role="group" aria-label="Steps">{steps.map((s, k) => <button key={s} type="button" className={k < n ? "was" : k === n ? "on" : ""} aria-current={k === n ? "step" : undefined} onClick={() => k !== n && to(k)}><Icon n={k < n ? "check" : STEP[s][1]} /><span>{STEP[s][0]}</span></button>)}</div>
        <div className="pane" key={key} style={{ "--d": dir } as CSSProperties}><h3 style={{ fontSize: "1.75rem" }} tabIndex={-1} id="w-h">{STEP[key][2]}</h3><p className="small" style={{ marginTop: 6 }}>{STEP[key][3]}</p>{body[key]()}<p className="small err" id="w-err" role="alert">{err?.text}</p></div>
        <div className="wnav">{n > 0 ? <button type="button" className="wback" onClick={() => to(n - 1)}><Icon n="left" />Back</button> : <button type="button" className="wback" data-reset="" hidden={!dirty} onClick={reset}><Icon n="refresh" />Reset</button>}{last ? <Btn disabled={busy} onClick={send}>{busy ? "Sending" : "Send request"}</Btn> : <Btn k="ink" onClick={() => to(n + 1)}>Next</Btn>}</div></>}
    </div>
  );
  if (trip) return form;

  const pill = (id: string, label: string, icon: string, off: () => void, img?: string) => <button key={id} type="button" className={`pill bump ${img ? "ph" : ""}`} aria-label={`Remove ${label}`} onClick={off}>{img ? <Pic k={img} alt="" sizes="28px" /> : <Icon n={icon} />}<span>{label}</span><Icon n="x" /></button>;
  const fixed = (icon: string, t: string) => <span className="pill set" key={t}><Icon n={icon} /><span>{t}</span></span>;
  const open = (t: string) => <span className="pill open">{t}</span>;
  const extras = ([["gift", "occasion", p.occasion], ["bed", "stay", p.stay], ["wallet", "budget", p.budget], ["takeoff", "city", p.city && `From ${p.city}`]] as const).filter((x) => x[2]);
  const rows: [string, string, ReactNode][] = [
    ["compass", "What", p.styles.length ? p.styles.map((s) => pill(s, s, STYLE_ICON[s], () => flip("styles", s))) : open("Open to ideas")],
    ["pin", "Where", p.places.length ? p.places.map((i) => place(i) && pill(i, place(i)!.name, "pin", () => flip("places", i), place(i)!.img)) : open("Surprise me")],
    ["cal", "When", <>{p.when === "dates" && p.dates ? pill(p.dates, rangeText(p.dates), "cal", () => up({ dates: "" })) : p.when === "months" && months.length ? months.map((m) => pill(m, m, "cal", () => flip("months", m))) : open("Any time")}{fixed("clock", plural(p.days, "day"))}</>],
    ["users", "Who", <>{fixed("user", plural(p.adults, "adult"))}{p.kids > 0 && fixed("baby", kids(p.kids))}{golfy && p.golfers > 0 && fixed("flag", `${p.golfers} playing golf`)}</>],
  ];
  if (extras.length) rows.push(["spark", "Extras", extras.map(([i, k, t]) => pill(k, t, i, () => up({ [k]: "" })))]);
  return (
    <div className="page wrap detail" style={{ paddingTop: "clamp(140px,19vh,196px)" }}>
      <div>{intro}
        <div className="ticket rise"><Bead /><div className="tk"><div className="tkh"><b>Your Jazzy journey so far</b><button type="button" className="tkr" hidden={!dirty || p.sent} onClick={reset}><Icon n="refresh" />Start again</button></div>{rows.map(([i, t, x]) => <div className="tr" key={t}><span className="tl"><Icon n={i} />{t}</span><div className="pills">{x}</div></div>)}</div><div className="stub"><Palm /></div></div>
        {contacts}</div>
      <div className="card1 rise" style={{ "--i": 2 } as CSSProperties}>{form}</div>
    </div>
  );
}

export function NewsTick({ text, on, set }: { text: string; on: boolean; set: (v: boolean) => void }) {
  return <label className="ckb"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} /><i><Icon n="check" /></i><span>{text}<small>Optional. We will ask you to confirm by email. <Link href="/privacy">How we use your details</Link></small></span></label>;
}
