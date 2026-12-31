"use client";
// Scroll and tap effects for pages that are plain HTML. Nothing here is needed to read or use the site.
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll<HTMLElement>(s)];
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function count(box: HTMLElement) {
  $$("b[data-n]", box).forEach((x) => {
    const v = x.dataset.n!, m = v.match(/^(\D*)(\d+)(.*)$/);
    if (!m || calm()) return;
    const t0 = performance.now();
    const f = (t: number) => {
      const k = Math.min(1, (t - t0) / 1300);
      x.textContent = k < 1 ? `${m[1]}${Math.round(+m[2] * (1 - (1 - k) ** 3))}${m[3]}` : v;
      if (k < 1 && x.isConnected) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
}

function reveal(root: ParentNode) {
  const els = $$(".w,.rise,.wipe", root).filter((e) => !e.classList.contains("in"));
  if (calm()) return els.forEach((e) => e.classList.add("in")), () => {};
  // a wiped photo is clipped to nothing, so its parent is watched instead
  const on = (list: IntersectionObserverEntry[], o: IntersectionObserver) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    o.unobserve(e.target);
    if (e.target.matches(".w,.rise")) e.target.classList.add("in");
    if (e.target.id === "stats") count(e.target as HTMLElement);
    [...e.target.children].forEach((x) => x.classList.contains("wipe") && x.classList.add("in"));
  });
  const o = new IntersectionObserver(on, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
  els.forEach((e) => o.observe(e.classList.contains("wipe") ? e.parentElement! : e));
  return () => o.disconnect();
}

const zone = (r: DOMRect, h: number, a: number, b: number) => {
  return Math.max(0, Math.min(1, (h * a - r.top) / (r.height + h * (a - b))));
};
function scrolled() {
  const h = innerHeight, y = scrollY, still = calm();
  const parallax = !still ? $$("[data-par]").map((e) => {
    const r = e.parentElement!.getBoundingClientRect();
    return r.bottom > -80 && r.top < h + 80
      ? { e, value: `translate3d(0,${(((r.top + r.height / 2 - h / 2) / (h / 2 + r.height / 2)) * -10).toFixed(2)}%,0)` }
      : null;
  }).filter((x): x is { e: HTMLElement; value: string } => !!x) : [];
  const fills = $$(".fill").map((e) => {
    const r = e.getBoundingClientRect(), k = zone(r, h, 0.82, 0.4), spans = [...e.children] as HTMLElement[];
    return spans.map((span, i) => ({ span, value: String(Math.max(0.17, Math.min(1, k * (spans.length + 3) - i))) }));
  }).flat();
  const lines = $$("[data-line]").map((e) => {
    const k = zone(e.getBoundingClientRect(), h, 0.68, 0.5), u = e.querySelector<HTMLElement>("u")!;
    const end = u.getBoundingClientRect().top + u.offsetHeight * k;
    return { u, value: `scaleY(${k})`, items: $$("li", e).map((l) => ({ l, lit: k > 0 && l.getBoundingClientRect().top <= end + 4 })) };
  });
  const hero = document.querySelector<HTMLElement>(".hbody");
  const moveHero = !!hero && !still && y < h && innerWidth > 1020;
  const bar = document.querySelector<HTMLElement>(".readbar"), art = document.querySelector<HTMLElement>("article.page");
  const barScale = bar && art ? `scaleX(${Math.min(1, y / Math.max(1, art.offsetHeight - h))})` : "";

  document.getElementById("nav")?.classList.toggle("tight", y > 90);
  document.body.classList.toggle("deep", y > 90);
  parallax.forEach(({ e, value }) => { if (e.style.transform !== value) e.style.transform = value; });
  fills.forEach(({ span, value }) => { if (span.style.opacity !== value) span.style.opacity = value; });
  lines.forEach(({ u, value, items }) => {
    if (u.style.transform !== value) u.style.transform = value;
    items.forEach(({ l, lit }) => l.classList.toggle("lit", lit));
  });
  if (moveHero) {
    const transform = y ? `translateY(${y * 0.18}px)` : "";
    if (hero!.style.transform !== transform) hero!.style.transform = transform;
    hero!.style.opacity = String(1 - (y / h) * 1.25);
  }
  if (bar && barScale && bar.style.transform !== barScale) bar.style.transform = barScale;
}

/** Destination cards glide until someone takes over. */
function glide() {
  const r = document.getElementById("reel");
  if (!r) return () => {};
  const c = new AbortController(), o = { signal: c.signal, passive: true };
  let hold = calm(), seen = false, x = 0, last = 0, down = false, sx = 0, sl = 0, id = 0;
  const loop = () => (r.scrollWidth - parseFloat(getComputedStyle(r).paddingLeft) * 2 + 18) / 2;
  const stop = () => { if (id) cancelAnimationFrame(id); id = 0; };
  const step = (t: number) => {
    id = 0;
    if (hold || !seen || document.hidden) return;
    const dt = Math.min(50, t - last);
    last = t;
    x += dt * 0.035;
    if (x >= 1) (r.scrollLeft += Math.floor(x)), (x %= 1);
    if (r.scrollLeft >= loop()) r.scrollLeft -= loop();
    id = requestAnimationFrame(step);
  };
  const start = () => { if (!id && !hold && seen && !document.hidden) { last = 0; id = requestAnimationFrame(step); } };
  const pause = () => { hold = true; stop(); };
  const resume = () => { hold = calm(); start(); };
  const io = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) start(); else stop(); });
  io.observe(r);
  ["pointerenter", "focusin", "touchstart"].forEach((e) => r.addEventListener(e, pause, o));
  ["pointerleave", "focusout"].forEach((e) => r.addEventListener(e, resume, o));
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : start(), { signal: c.signal });
  r.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") (down = true), (sx = e.clientX), (sl = r.scrollLeft); }, o);
  addEventListener("pointermove", (e) => { if (!down) return; if (Math.abs(e.clientX - sx) > 6) r.classList.add("drag"); r.scrollLeft = sl - (e.clientX - sx); }, o);
  addEventListener("pointerup", () => { down = false; setTimeout(() => r.classList.remove("drag"), 30); }, o);
  r.addEventListener("keydown", (e) => { if (e.target === r && /^Arrow(Left|Right)$/.test(e.key)) r.scrollBy({ left: e.key === "ArrowLeft" ? -340 : 340, behavior: "smooth" }); }, o);
  return () => { stop(); io.disconnect(); c.abort(); };
}

function way(a: HTMLElement) {
  const n = a.dataset.way!, box = a.closest(".ways")!;
  if (a.classList.contains("on")) return;
  $$(".wlist a", box).forEach((x) => x.classList.toggle("on", x === a));
  $$(".wpic img", box).forEach((x, i) => { x.classList.toggle("was", x.classList.contains("on")); x.classList.toggle("on", i === +n); });
  $$(".waytext", box).forEach((x, i) => (x.hidden = i !== +n));
}

function tap(e: MouseEvent) {
  const t = (e.target as Element).closest<HTMLElement>("button");
  if (!t) return;
  if (t.closest(".qa")) {
    const q = t.closest(".qa")!, o = !q.classList.contains("open");
    $$(".qa.open").forEach((x) => { x.classList.remove("open"); x.querySelector("button")!.setAttribute("aria-expanded", "false"); });
    if (o) { q.classList.add("open"); t.setAttribute("aria-expanded", "true"); }
  } else if ("love" in t.dataset) {
    t.classList.remove("beat");
    requestAnimationFrame(() => { if (t.isConnected) t.classList.add("beat"); });
  } else if (t.dataset.slide) { const s = document.getElementById("reel")!; s.scrollBy({ left: +t.dataset.slide * ((s.firstElementChild as HTMLElement).offsetWidth + 18) * 2, behavior: calm() ? "auto" : "smooth" }); }
  else if (t.dataset.jump) $$(".article h2")[+t.dataset.jump]?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
  else if ("deck" in t.dataset) { const d = document.querySelector(".deck")!, c = d.firstElementChild!; c.classList.add("off"); setTimeout(() => { d.append(c); c.classList.remove("off"); }, calm() ? 0 : 380); }
}

export function Motion() {
  const path = usePathname();
  useEffect(() => {
    let id = 0;
    const s = () => (id ||= requestAnimationFrame(() => { id = 0; scrolled(); }));
    const c = new AbortController(), o = { signal: c.signal };
    addEventListener("scroll", s, { ...o, passive: true });
    addEventListener("resize", s, o);
    // the page change opens from where the visitor tapped
    addEventListener("pointerdown", (e) => { const r = document.documentElement.style; r.setProperty("--x", `${e.clientX}px`); r.setProperty("--y", `${e.clientY}px`); }, { ...o, capture: true });
    document.addEventListener("click", tap, o);
    ["mouseover", "focusin"].forEach((n) => document.addEventListener(n, (e) => { const a = (e.target as Element).closest?.<HTMLElement>("[data-way]"); if (a) way(a); }, o));
    return () => c.abort();
  }, []);
  useEffect(() => {
    const stop = [reveal(document.getElementById("main")!.parentElement!), glide()];
    scrolled();
    return () => stop.forEach((f) => f());
  }, [path]);
  return null;
}
/** For parts that appear after the page has loaded. */
export const showNow = (el: ParentNode | null) => el && $$(".w,.rise", el).forEach((e) => e.classList.add("in"));
