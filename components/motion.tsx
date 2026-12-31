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

const zone = (e: HTMLElement, a: number, b: number) => {
  const r = e.getBoundingClientRect(), h = innerHeight;
  return Math.max(0, Math.min(1, (h * a - r.top) / (r.height + h * (a - b))));
};
function scrolled() {
  const h = innerHeight, still = calm();
  document.getElementById("nav")?.classList.toggle("tight", scrollY > 90);
  document.body.classList.toggle("deep", scrollY > 90);
  if (!still) $$("[data-par]").forEach((e) => {
    const r = e.parentElement!.getBoundingClientRect();
    if (r.bottom > -80 && r.top < h + 80) e.style.transform = `translate3d(0,${(((r.top + r.height / 2 - h / 2) / (h / 2 + r.height / 2)) * -10).toFixed(2)}%,0)`;
  });
  $$(".fill").forEach((e) => {
    const k = zone(e, 0.82, 0.4), s = e.children;
    for (let i = 0; i < s.length; i++) (s[i] as HTMLElement).style.opacity = String(Math.max(0.17, Math.min(1, k * (s.length + 3) - i)));
  });
  $$("[data-line]").forEach((e) => {
    const k = zone(e, 0.68, 0.5), u = e.querySelector("u")!;
    u.style.transform = `scaleY(${k})`;
    const end = u.getBoundingClientRect().bottom;
    $$("li", e).forEach((l) => l.classList.toggle("lit", k > 0 && l.getBoundingClientRect().top <= end + 4));
  });
  const hero = document.querySelector<HTMLElement>(".hbody");
  if (hero && !still && scrollY < h && innerWidth > 1020) {
    hero.style.transform = scrollY ? `translateY(${scrollY * 0.18}px)` : "";
    hero.style.opacity = String(1 - (scrollY / h) * 1.25);
  }
  const bar = document.querySelector<HTMLElement>(".readbar"), art = document.querySelector<HTMLElement>("article.page");
  if (bar && art) bar.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, art.offsetHeight - h))})`;
}

/** Destination cards glide until someone takes over. */
function glide() {
  const r = document.getElementById("reel");
  if (!r) return () => {};
  const c = new AbortController(), o = { signal: c.signal, passive: true };
  let hold = calm(), seen = false, x = 0, last = 0, down = false, sx = 0, sl = 0, id = 0;
  const loop = () => (r.scrollWidth - parseFloat(getComputedStyle(r).paddingLeft) * 2 + 18) / 2;
  const io = new IntersectionObserver((e) => (seen = e[0].isIntersecting));
  io.observe(r);
  const step = (t: number) => {
    const dt = Math.min(50, t - last);
    last = t;
    if (!hold && seen) {
      x += dt * 0.035;
      if (x >= 1) (r.scrollLeft += Math.floor(x)), (x %= 1);
      if (r.scrollLeft >= loop()) r.scrollLeft -= loop();
    }
    id = requestAnimationFrame(step);
  };
  id = requestAnimationFrame(step);
  ["pointerenter", "focusin", "touchstart"].forEach((e) => r.addEventListener(e, () => (hold = true), o));
  ["pointerleave", "focusout"].forEach((e) => r.addEventListener(e, () => (hold = calm()), o));
  r.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") (down = true), (sx = e.clientX), (sl = r.scrollLeft); }, o);
  addEventListener("pointermove", (e) => { if (!down) return; if (Math.abs(e.clientX - sx) > 6) r.classList.add("drag"); r.scrollLeft = sl - (e.clientX - sx); }, o);
  addEventListener("pointerup", () => { down = false; setTimeout(() => r.classList.remove("drag"), 30); }, o);
  r.addEventListener("keydown", (e) => { if (e.target === r && /^Arrow(Left|Right)$/.test(e.key)) r.scrollBy({ left: e.key === "ArrowLeft" ? -340 : 340, behavior: "smooth" }); }, o);
  return () => { cancelAnimationFrame(id); io.disconnect(); c.abort(); };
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
  } else if ("love" in t.dataset) { t.classList.remove("beat"); void t.offsetWidth; t.classList.add("beat"); }
  else if (t.dataset.slide) { const s = document.getElementById("reel")!; s.scrollBy({ left: +t.dataset.slide * ((s.firstElementChild as HTMLElement).offsetWidth + 18) * 2, behavior: calm() ? "auto" : "smooth" }); }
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
