import { Btn, Palm } from "@/components/ui";
export default function NotFound() {
  return <div className="page wrap" style={{ paddingBottom: 140 }}><div className="done"><Palm /><h1 style={{ fontSize: "clamp(2rem,4vw,3.4rem)" }}>We can’t find that page</h1><p className="lead" style={{ margin: "16px auto 28px" }}>It may have been renamed or taken down. The trips are still here.</p><div className="row" style={{ justifyContent: "center" }}><Btn href="/trips">See all trips</Btn><Btn href="/" k="line">Go home</Btn></div></div></div>;
}
