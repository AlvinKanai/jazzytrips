"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CODES } from "@/lib/consts";
import { isEmail } from "@/lib/format";
import { post } from "@/lib/client/visitor";
import { Answer } from "./answer";
import { NewsTick } from "./planner";
import { Icon, Palm, Pic } from "./ui";

type CardInfo = { href: string; img: string; title: string; text: string };
type Media = { video?: boolean; url: string; stills: string[] };
type Msg = { role: "user" | "assistant"; text: string; files?: Media[]; sources?: { url: string; title: string }[]; off?: boolean };
const NOTE = "Jazzy is an AI helper. The team confirms every plan.";

const b64 = (c: HTMLCanvasElement) => c.toDataURL("image/jpeg", 0.75).split(",")[1];
function draw(src: CanvasImageSource, w: number, h: number, max: number) {
  const k = Math.min(1, max / Math.max(w, h)), c = document.createElement("canvas");
  c.width = w * k;
  c.height = h * k;
  c.getContext("2d")!.drawImage(src, 0, 0, c.width, c.height);
  return c;
}
async function readPhoto(f: File): Promise<Media> {
  const i = await createImageBitmap(f);
  return { url: URL.createObjectURL(f), stills: [b64(draw(i, i.width, i.height, 1000))] };
}
async function readVideo(f: File): Promise<Media> {
  if (f.size > 80e6) throw new Error("long");
  const v = document.createElement("video"), url = URL.createObjectURL(f);
  Object.assign(v, { muted: true, playsInline: true, preload: "auto", src: url });
  const when = (ev: string, ms: number) => new Promise<void>((ok, no) => { const t = setTimeout(() => no(new Error("slow")), ms); v.addEventListener(ev, () => { clearTimeout(t); ok(); }, { once: true }); v.addEventListener("error", () => { clearTimeout(t); no(new Error("unreadable")); }, { once: true }); });
  await when("loadeddata", 15000);
  if (Number.isFinite(v.duration) && v.duration > 60) throw new Error("long");
  const stills: string[] = [];
  for (let i = 0; i < 4; i++) {
    const p = when("seeked", 8000);
    v.currentTime = Math.max(0.05, ((Number.isFinite(v.duration) ? v.duration : 1) * (i + 0.5)) / 4);
    await p;
    stills.push(b64(draw(v, v.videoWidth, v.videoHeight, 720)));
  }
  return { video: true, url, stills };
}

/** Pulls the cards and suggestions out of an answer. */
function split(text: string, done: boolean) {
  const cards: string[] = [], asks: string[] = [];
  let request = false;
  let t = text.replace(/\[\[ask:([^\]]{2,60})\]\]/g, (_, x: string) => (asks.push(x.trim()), "")).replace(/\[\[((?:trip|place|story):[\w-]+)\]\]/g, (_, x: string) => (cards.push(x), "")).replace(/\[\[request\]\]/g, () => ((request = true), "")).replace(/\[\[[^\]]*$/, "");
  if (!done && (t.match(/\*\*/g) ?? []).length % 2) t = t.replace(/\*\*(?!.*\*\*)/s, "");
  return { t, cards: [...new Set(cards)], asks: asks.slice(0, 2), request };
}

export function Chat({ greeting, prompts, cards, contact, newsAsk }: { greeting: string; prompts: string[]; cards: Record<string, CardInfo>; contact: { phone: string; email: string }; newsAsk: string }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<Media[]>([]);
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(false);
  const [form, setForm] = useState<"" | "open" | "sent">("");
  const [note, setNote] = useState(NOTE);
  const log = useRef<HTMLDivElement>(null), box = useRef<HTMLTextAreaElement>(null), stop = useRef<AbortController | null>(null);
  const now = useRef({ msgs, busy, files });
  useEffect(() => { now.current = { msgs, busy, files }; });

  const send = useCallback(async (say: string) => {
    const { msgs: old, busy: b, files: f } = now.current;
    say = say.trim();
    if (b || (!say && !f.length)) return;
    const mine: Msg = { role: "user", text: say, files: f }, all = [...old, mine];
    setMsgs(all);
    setText("");
    setFiles([]);
    setBusy(true);
    const ctl = (stop.current = new AbortController());
    let got = "", sources: Msg["sources"];
    const show = (m: Partial<Msg>) => setMsgs([...all, { role: "assistant", text: got, sources, ...m }]);
    const history = all.filter((m) => !m.off).slice(-12).map((m) => ({ role: m.role, content: (m.text + (m !== mine && m.files?.length ? "\n(The visitor sent photos here.)" : "")).slice(0, 8000) || "(photo)" }));
    try {
      const r = await fetch("/api/chat", { method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history, images: f.flatMap((x) => x.stills).slice(0, 8) }) });
      if (!r.ok || !r.body) throw new Error((await r.json().catch(() => null))?.error);
      setLive(true);
      const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
      let left = "", frame = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = (left + value).split("\n");
        left = lines.pop()!;
        for (const l of lines) {
          const o = JSON.parse(l);
          if (o.t) got += o.t;
          if (o.sources) sources = o.sources;
          if (o.error && !got) throw new Error(o.error === "busy" ? "I need a short breather. Try again in a minute." : "");
        }
        frame ||= requestAnimationFrame(() => { frame = 0; if (!ctl.signal.aborted) show({}); });
      }
      cancelAnimationFrame(frame);
      if (!got.trim()) throw new Error("");
      show({});
    } catch (e) {
      if (ctl.signal.aborted) show({ text: got.trim() || "Stopped. Ask me again whenever you like." });
      else show({ text: `${(e as Error).message || "I can’t reach my notes right now."}\nOur team can help too: call ${contact.phone} or write to ${contact.email}.\n[[request]]`, off: true });
    }
    setLive(false);
    setBusy(false);
  }, [contact]);

  // any button on the site can open the chat, with or without a first question
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const b = (e.target as Element).closest<HTMLElement>("[data-chat]");
      if (!b) return;
      setOpen(true);
      if (b.dataset.chat) send(b.dataset.chat);
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, [send]);
  useEffect(() => { if (open && innerWidth > 700) box.current?.focus(); }, [open]);
  useEffect(() => { const l = log.current; if (l) l.scrollTop = l.scrollHeight; }, [msgs.length, form, open]);
  useEffect(() => { const l = log.current; if (l && live && l.scrollHeight - l.scrollTop - l.clientHeight < 160) l.scrollTop = l.scrollHeight; });
  useEffect(() => { const b = box.current; if (b) { b.style.height = "auto"; b.style.height = `${Math.min(Math.max(46, b.scrollHeight), 130)}px`; } }, [text]);

  const add = async (list: FileList | File[]) => {
    for (const f of [...list].slice(0, 4 - files.length)) {
      try {
        if (f.type.startsWith("video/")) setNote("Reading your video");
        const m = f.type.startsWith("video/") ? await readVideo(f) : await readPhoto(f);
        setFiles((o) => [...o, m]);
        setNote(NOTE);
      } catch (e) {
        setNote((e as Error).message === "long" ? "Videos can be up to one minute long." : "This browser can’t open that file. Try a JPG, PNG or MP4.");
      }
    }
  };
  const again = () => { stop.current?.abort(); setMsgs([]); setFiles([]); setForm(""); };
  const close = () => { setOpen(false); requestAnimationFrame(() => document.getElementById("chat-launch")?.focus()); };

  if (!open) return <div id="chat"><button type="button" className="launch" id="chat-launch" aria-expanded="false" onClick={() => setOpen(true)}><Palm /><span>Ask Jazzy</span></button></div>;
  return (
    <div id="chat" className="on" onKeyDown={(e) => e.key === "Escape" && close()}>
      <section className="panel" role="dialog" aria-label="Ask Jazzy" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }}>
        <header><Palm /><div><b>Ask Jazzy</b><span>Trip ideas and quick answers</span></div><button type="button" className="ghost" onClick={again}>Start over</button><button type="button" aria-label="Close chat" onClick={close}><Icon n="x" /></button></header>
        <div className="log" ref={log} aria-live="polite" aria-busy={busy}>
          <div className="m bot"><p>{greeting}</p></div>
          {msgs.map((m, i) => {
            if (m.role === "user") return <div key={i} className="m me">{m.files?.map((f) => f.video ? <video key={f.url} src={f.url} controls playsInline muted /> : /* eslint-disable-next-line @next/next/no-img-element */ <img key={f.url} src={f.url} alt="Photo you sent" />)}{m.text && <p>{m.text}</p>}</div>;
            const end = i === msgs.length - 1, on = end && busy, s = split(m.text, !on);
            return <div key={i} className={`m bot ${/Days? \d/.test(m.text) ? "wide" : ""} ${on ? "live" : ""}`}><Answer text={s.t} />{on && <i className="caret" />}
              {s.cards.map((c) => cards[c] && <Link key={c} className="mini" href={cards[c].href} onClick={() => innerWidth < 700 && setOpen(false)}><Pic k={cards[c].img} alt="" sizes="78px" /><span><b>{cards[c].title}</b>{cards[c].text}</span></Link>)}
              {m.sources && m.sources.length > 0 && <div className="srcs"><b>Looked up on the web</b>{m.sources.map((x) => <a key={x.url} href={x.url} target="_blank" rel="noopener"><Icon n="globe" />{x.title}</a>)}</div>}
              {s.request && !on && form !== "sent" && <button type="button" className="btn sm" onClick={() => setForm("open")}>Send this to the team</button>}
              {end && !on && s.asks.length > 0 && <div className="sugg">{s.asks.map((a) => <button key={a} type="button" className="chip" onClick={() => send(a)}>{a}</button>)}</div>}</div>;
          })}
          {busy && !live && <div className="think"><Palm c="dance" /><span>Jazzy is thinking</span></div>}
          {form === "open" && <Handoff msgs={msgs} newsAsk={newsAsk} done={() => setForm("sent")} />}
          {form === "sent" && <div className="m bot"><p>Asante! The team has your notes and will reply by email.</p></div>}
          {!msgs.length && <div className="sugg">{prompts.map((x) => <button key={x} type="button" className="chip" onClick={() => send(x)}>{x}</button>)}</div>}
        </div>
        <form id="chat-form" onSubmit={(e) => { e.preventDefault(); if (busy) stop.current?.abort(); else send(text); }}>
          {files.length > 0 && <div id="chat-files">{files.map((f, i) => <span key={f.url}>{f.video ? <video src={f.url} muted /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={f.url} alt="Photo to send" />}<button type="button" aria-label="Remove" onClick={() => setFiles(files.filter((_, j) => j !== i))}>×</button></span>)}</div>}
          <div className="bar"><label className="clip" title="Add photos or a short video"><Icon n="image" /><span className="vh">Add photos or a short video</span><input type="file" accept="image/*,video/*" multiple className="vh" onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = ""; }} /></label>
            <textarea ref={box} rows={1} maxLength={4000} aria-label="Message Jazzy" placeholder="Anywhere, any idea" value={text} onChange={(e) => setText(e.target.value)} onPaste={(e) => { if (e.clipboardData.files.length) { e.preventDefault(); add(e.clipboardData.files); } }} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }} />
            <button className={`send ${busy ? "stop" : ""}`} aria-label={busy ? "Stop" : "Send"}><Icon n={busy ? "stop" : "up"} /></button></div>
          <p className="small" id="chat-note">{note}</p>
        </form>
      </section>
    </div>
  );
}

function Handoff({ msgs, newsAsk, done }: { msgs: Msg[]; newsAsk: string; done: () => void }) {
  const [f, setF] = useState({ name: "", email: "", code: "+254", phone: "", news: false, website: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!f.name.trim() || !isEmail(f.email.trim())) return setErr("Add your name and a working email address.");
    const phone = f.phone.replace(/\D/g, "").replace(/^0/, "");
    const said = msgs.filter((m) => m.role === "user" && m.text).map((m) => `Guest: ${m.text}`).join("\n");
    const plan = msgs.filter((m) => m.role === "assistant" && !m.off).at(-1)?.text.replace(/\[\[.*?\]\]/g, "").trim() ?? "";
    setBusy(true);
    try {
      await post("/api/requests", { name: f.name, email: f.email, website: f.website, news: f.news, trip: "Sketched with Jazzy", from: "Ask Jazzy", note: `${said}\n\nJazzy’s last reply:\n${plan}`.slice(0, 6900), lead: phone.length > 5 ? { phone: `${f.code} ${phone}` } : {} });
      done();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <form className="m bot hand" noValidate onSubmit={(e) => { e.preventDefault(); send(); }}><b>Send this plan to the team</b>
      <label htmlFor="h-name">Your name</label><div className="fin"><Icon n="user" /><input id="h-name" autoComplete="name" placeholder="Wanjiru Kamau" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
      <label htmlFor="h-email">Email</label><div className="fin"><Icon n="mail" /><input id="h-email" type="email" autoComplete="email" placeholder="you@email.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
      <label htmlFor="h-phone">Phone or WhatsApp <small>optional</small></label><div className="tel"><select aria-label="Country code" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })}>{CODES.map(([c, n]) => <option key={c} value={c}>{c} {n}</option>)}</select><input id="h-phone" type="tel" autoComplete="tel-national" placeholder="712 345 678" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
      <NewsTick text={newsAsk} on={f.news} set={(news) => setF({ ...f, news })} /><input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
      <button className="btn sm" disabled={busy}>{busy ? "Sending" : "Send request"}</button><p className="small err" role="alert">{err}</p></form>
  );
}
