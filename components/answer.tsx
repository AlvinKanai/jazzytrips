import type { ReactNode } from "react";
import { Icon } from "./ui";

const HEADS: [RegExp, string][] = [[/good to know|before you go|tips/i, "info"], [/golf|course/i, "flag"], [/eat|food|dish/i, "utensils"], [/stay|hotel|sleep/i, "hotel"], [/when|best time|month/i, "sun"], [/cost|price|budget/i, "wallet"], [/visa|entry|document/i, "passport"], [/flight|getting there/i, "plane"], [/pack/i, "briefcase"]];

/** Bold, italics and links. Everything else stays plain text, so an answer can never add markup. */
function inline(t: string): ReactNode[] {
  return t.split(/(\*\*.+?\*\*|\[[^\]]{1,80}\]\(https:\/\/[^\s)]+\)|(?<=^|[\s(])\*[^*\s][^*]*?\*(?=[\s).,!?]|$))/g).map((x, i) => {
    if (/^\*\*.+\*\*$/.test(x)) return <strong key={i}>{x.slice(2, -2)}</strong>;
    const a = x.match(/^\[(.+)\]\((https:.+)\)$/);
    if (a) return <a key={i} href={a[2]} target="_blank" rel="noopener">{a[1]}</a>;
    return /^\*.+\*$/.test(x) ? <em key={i}>{x.slice(1, -1)}</em> : x;
  });
}

type Row = { label?: string; text: string; also?: string[] };
/** Lays out an answer: headings, a day-by-day line, lists and short paragraphs. */
export function Answer({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let kind = "", rows: Row[] = [];
  const flush = () => {
    if (!rows.length) return;
    const k = out.length;
    if (kind === "day") out.push(<ol className="jd" key={k}>{rows.map((r, i) => <li key={i}><b>{r.label}</b><div>{inline(r.text)}{r.also?.map((x, j) => <span className="also" key={j}>{inline(x)}</span>)}</div></li>)}</ol>);
    else if (kind === "ol") out.push(<ol className="nums" key={k}>{rows.map((r, i) => <li key={i}>{inline(r.text)}</li>)}</ol>);
    else out.push(<ul className="pts" key={k}>{rows.map((r, i) => r.label ? <li key={i} className={`kv ${/[?!.]$/.test(r.label) ? "q" : ""}`}><b>{r.label}</b><span>{inline(r.text)}</span></li> : <li key={i}>{inline(r.text)}</li>)}</ul>);
    rows = [];
    kind = "";
  };
  const add = (k: string, r: Row) => {
    if (kind !== k) flush();
    kind = k;
    rows.push(r);
  };
  for (const raw of text.split("\n")) {
    const l = raw.trim();
    if (!l || /^([-*_])\1{2,}$/.test(l)) continue;
    let m = l.match(/^(?:[-*•]\s+)?(?:#+\s*)?\*{0,2}((?:Days?|Siku)\s+\d[^*:]{0,22}?)(?::\s*\*{0,2}|\*\*:?)\s*(.*)$/i);
    if (m) { add("day", { label: m[1], text: m[2] }); continue; }
    m = l.match(/^#{1,5}\s+(.+)$/) ?? l.match(/^\*\*([^*]{2,70})\*\*:?$/);
    if (m) {
      flush();
      const h = m[1].replace(/\*\*/g, "").replace(/:$/, "");
      out.push(<h4 key={out.length}><Icon n={HEADS.find(([r]) => r.test(h))?.[1] ?? "spark"} /><span>{h}</span></h4>);
      continue;
    }
    m = l.match(/^[-*•]\s+(.*)$/);
    if (m) {
      const kv = m[1].match(/^\*\*([^*]{2,40}?):?\*\*:?\s*(.+)$/);
      if (kind === "day") (rows[rows.length - 1].also ??= []).push(m[1]);
      else add("ul", kv ? { label: kv[1].replace(/:$/, ""), text: kv[2] } : { text: m[1] });
      continue;
    }
    m = l.match(/^\d+[.)]\s+(.*)$/);
    if (m) { add("ol", { text: m[1] }); continue; }
    flush();
    out.push(<p key={out.length}>{inline(l)}</p>);
  }
  flush();
  return <>{out}</>;
}
