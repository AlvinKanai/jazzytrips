"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { STYLES, STYLE_ICON } from "@/lib/consts";
import { isEmail } from "@/lib/format";
import { post, toast } from "@/lib/client/visitor";
import { Arrow, Icon } from "./ui";

const Chips = ({ on, set }: { on: string[]; set: (v: string[]) => void }) => <div className="tws" style={{ marginTop: 4 }}>{STYLES.map((s) => <button key={s} type="button" className="chip" aria-pressed={on.includes(s)} onClick={() => set(on.includes(s) ? on.filter((x) => x !== s) : [...on, s])}><Icon n={STYLE_ICON[s]} />{s}</button>)}</div>;

/** The sign-up at the bottom of every page: email first, topics after. */
export function NewsForm() {
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [name, setName] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [at, setAt] = useState<"ask" | "more" | "done">("ask");
  const [busy, setBusy] = useState(false);
  const go = async (more: boolean) => {
    if (!isEmail(email.trim())) return toast("Check the email address");
    setBusy(true);
    try {
      await post("/api/newsletter", { email, website: trap, name, interests: topics, more });
      setAt(more ? "done" : "more");
    } catch (e) {
      toast((e as Error).message);
    }
    setBusy(false);
  };
  if (at === "ask") return (
    <div className="nwrap"><form noValidate onSubmit={(e) => { e.preventDefault(); go(false); }}><input type="email" aria-label="Your email" placeholder="you@email.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /><input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} /><button className="btn sm" disabled={busy}><span>Subscribe</span><Arrow /></button></form><small>We only use it for the letter. <Link href="/privacy">Privacy</Link></small></div>
  );
  return (
    <div className="nwrap"><form className="nmore" onSubmit={(e) => { e.preventDefault(); go(true); }}><b>{at === "more" ? "Check your inbox" : "Saved. Asante!"}</b>
      <p>{at === "more" ? "Press the button in our email and you’re on the list. Meanwhile, what do you like?" : "We will keep it to what you like."}</p>
      {at === "more" && <><input autoComplete="given-name" placeholder="First name" aria-label="First name" value={name} onChange={(e) => setName(e.target.value)} /><Chips on={topics} set={setTopics} /><button className="btn sm" disabled={busy}><span>Save my picks</span><Arrow /></button></>}</form></div>
  );
}

type Me = { email: string; interests: string[]; subscribed: boolean };
export function Preferences({ load }: { load: (token: string) => Promise<Me | null> }) {
  const [token, setToken] = useState("");
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => {
    const t = new URLSearchParams(location.search).get("t") ?? "";
    setToken(t);
    if (t) load(t).then(setMe, () => setMe(null));
    else setMe(null);
  }, [load]);
  const save = async (on: boolean) => {
    setErr("");
    try {
      await post("/api/preferences", { token, on, interests: me!.interests }, "PUT");
      setMe({ ...me!, subscribed: on });
      setMsg(on ? "Saved. We will keep it to what you like." : "You’re off the list. We will not send you the letter again, and you are always welcome back.");
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const ask = async () => {
    setErr("");
    if (!isEmail(email.trim())) return setErr("Use the email address we write to.");
    try {
      await post("/api/preferences", { email });
      setMsg("If that address is on our list, a link is on its way to it.");
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  if (me === undefined) return <div className="card1" style={{ position: "static", minHeight: 240 }} />;
  return (
    <form className="card1" style={{ position: "static" }} noValidate onSubmit={(e) => { e.preventDefault(); if (me) save(true); else ask(); }}>
      {me ? <>
        <div className="ask1" style={{ marginTop: 0 }}><span className="ico"><Icon n="mail" /></span><span><b>{me.email}</b><small>{me.subscribed ? "Gets the letter" : "Does not get the letter"}</small></span></div>
        <span className="lab">What would you like to hear about?</span><Chips on={me.interests} set={(interests) => { setMe({ ...me, interests }); setMsg(""); }} />
        <p className="small err" role="alert">{err}</p>{msg && <p role="status" style={{ marginTop: 18 }}>{msg}</p>}
        <div className="row" style={{ marginTop: 28, justifyContent: "space-between" }}><button className="btn"><span>{me.subscribed ? "Save my choices" : "Send me the letter"}</span><Arrow /></button>{me.subscribed && <button type="button" className="wback" onClick={() => save(false)}><Icon n="x" />Unsubscribe me</button>}</div>
      </> : <>
        {token && <p style={{ marginBottom: 18 }}>That link no longer works. Ask for a new one here.</p>}
        <label htmlFor="p-email" style={{ marginTop: 0 }}>Your email</label><div className="fin"><Icon n="mail" /><input id="p-email" type="email" autoComplete="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <p className="small err" role="alert">{err}</p>{msg ? <p role="status" style={{ marginTop: 18 }}>{msg}</p> : <button className="btn" style={{ marginTop: 22 }}><span>Email me my link</span><Arrow /></button>}
      </>}
    </form>
  );
}
