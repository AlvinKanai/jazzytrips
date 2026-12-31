"use client";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { plural } from "@/lib/format";
import { Icon, photoAlt, Pic } from "./ui";

/** A photo grid that opens full screen. The first photo grows out of the card that was tapped. */
export function Gallery({ photos, title, className, show, morph }: { photos: string[]; title: string; className: string; show: number; morph?: string }) {
  const [at, setAt] = useState(-1);
  const from = useRef<HTMLElement | null>(null);
  const grid = photos.slice(0, show);
  return (
    <>
      <div className={className} data-n={grid.length}>{grid.map((k, n) => (
        <button key={k} type="button" aria-label={`Open photo: ${photoAlt(k) || title}`} onClick={(e) => { from.current = e.currentTarget; setAt(n); }}>
          <ViewTransition name={n === 0 ? morph : undefined} share="morph" default="none"><Pic k={k} alt={photoAlt(k) || title} sizes={n ? "(max-width: 700px) 50vw, 33vw" : "(max-width: 700px) 100vw, 64vw"} {...(n ? {} : { loading: "eager" as const, fetchPriority: "high" as const })} /></ViewTransition>
          {n === grid.length - 1 && photos.length > 1 && <span className="more"><Icon n="image" />{plural(photos.length, "photo")}</span>}
        </button>))}</div>
      {at >= 0 && <Box photos={photos} title={title} at={at} go={setAt} close={() => { setAt(-1); from.current?.focus(); }} />}
    </>
  );
}

function Box({ photos, title, at, go, close }: { photos: string[]; title: string; at: number; go: (n: number) => void; close: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const move = (d: number) => go((at + d + photos.length) % photos.length);
  useEffect(() => { box.current?.showModal(); }, []);
  return (
    <dialog className="box" ref={box} aria-label="Photos" onClose={close} onClick={(e) => e.target === box.current && close()} onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
      <Pic key={photos[at]} k={photos[at]} alt={photoAlt(photos[at]) || title} sizes="92vw" />
      <button type="button" className="round c" aria-label="Close" onClick={close}><Icon n="x" /></button>
      {photos.length > 1 && <><button type="button" className="round p" aria-label="Previous photo" onClick={() => move(-1)}><Icon n="left" /></button><button type="button" className="round n" aria-label="Next photo" onClick={() => move(1)}><Icon n="arrow" /></button><p>{at + 1} of {photos.length}</p></>}
    </dialog>
  );
}
