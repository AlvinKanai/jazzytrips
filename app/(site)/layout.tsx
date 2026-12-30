import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { Chat } from "@/components/chat";
import { Motion } from "@/components/motion";
import { NewsForm } from "@/components/news";
import { Bead, Btn, FlagHeart, Icon, Pic, Words } from "@/components/ui";
import { CookieButton, Cookies, Hearts, NavLinks, Toast } from "@/components/visitor-bits";
import { getPlaces, getPosts, getSite, getTrips } from "@/lib/content";
import { plural } from "@/lib/format";
import { minutes } from "@/lib/text";

export const revalidate = 3600; // saving in the admin refreshes pages at once; this is the safety net

const FLink = ({ href, n, children }: { href: string; n: string; children: React.ReactNode }) => (/^\//.test(href) ? <Link href={href} prefetch={false}><Icon n={n} /><span>{children}</span></Link> : <a href={href}><Icon n={n} /><span>{children}</span></a>);

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, trips, places, posts] = await Promise.all([getSite(), getTrips(), getPlaces(), getPosts()]);
  const cards = Object.fromEntries([
    ...trips.map((t) => [`trip:${t.id}`, { href: `/trips/${t.id}`, img: t.img, title: t.title, text: `${plural(t.days, "day")}, ${t.where}` }]),
    ...places.map((d) => [`place:${d.id}`, { href: `/destinations/${d.id}`, img: d.img, title: d.name, text: d.region }]),
    ...posts.map((p) => [`story:${p.id}`, { href: `/journal/${p.id}`, img: p.img, title: p.title, text: `${minutes(p.body)} min read` }]),
  ]);
  const social = ([["Instagram", s.instagram, "insta"], ["Facebook", s.facebook, "globe"], ["LinkedIn", s.linkedin, "briefcase"]] as const).filter((x) => /^https:\/\//.test(x[1]));
  return (
    <div id="site">
      <noscript><style>{".rise,.w>span,.fill span{opacity:1!important;transform:none!important;filter:none!important}.wipe{clip-path:none!important}.qa>div{grid-template-rows:1fr!important}"}</style></noscript>
      <a className="skip" href="#main">Skip to the page</a>
      <header className="nav" id="nav">
        <Link className="logo" href="/" aria-label="Jazzy Trips N’ Tours, home"><Image src="/img/logo.webp" alt="Jazzy Trips N’ Tours" width={900} height={487} sizes="160px" loading="eager" /></Link>
        <NavLinks />
        <Hearts />
        <Btn href="/plan" k="sm">Plan a trip</Btn>
      </header>
      <main id="main" tabIndex={-1} style={{ outline: 0 }}><ViewTransition default="sun">{children}</ViewTransition></main>
      <footer id="footer">
        <section className="panel1 mid"><Pic k="mu_bay" data-par sizes="100vw" /><div><Words>Where should we take you?</Words><p className="rise">Send a rough idea and we will send back a real plan.</p><div className="row rise"><Btn href="/plan">Plan a trip</Btn><Btn href="/trips" k="glass">Browse all trips</Btn></div></div></section>
        <div className="foot"><div className="wrap">
          <div className="news"><div><Words>Where to next?</Words><p>One short email a month. New places to play, quiet-season ideas and the occasional terrible golf joke.</p></div><NewsForm /></div>
          <div className="fgrid">
            <div><Image src="/img/logo_dark.png" alt="Jazzy Trips N’ Tours. Every journey, your signature experience" width={480} height={260} sizes="240px" /></div>
            <div><h4>Explore</h4><FLink href="/golf" n="flag">Golf safaris</FLink><FLink href="/trips" n="map">All trips</FLink><FLink href="/destinations" n="pin">Destinations</FLink><FLink href="/journal" n="book">Journal</FLink></div>
            <div><h4>Where we go</h4><div className="fcol">{places.filter((d) => !d.within).map((d) => <Link key={d.id} href={`/destinations/${d.id}`} prefetch={false}><span>{d.name}</span></Link>)}</div></div>
            <div><h4>Company</h4><FLink href="/about" n="heart">About us</FLink><FLink href="/plan" n="plane">Plan a trip</FLink>{social.map(([t, u, i]) => <FLink key={t} href={u} n={i}>{t}</FLink>)}<a href="/admin" rel="nofollow"><Icon n="user" /><span>Team sign in</span></a></div>
            <div><h4>Talk to us</h4><FLink href={`tel:${s.phone.replace(/[^+\d]/g, "")}`} n="phone">{s.phone}</FLink><FLink href={`mailto:${s.email}`} n="mail">{s.email}</FLink><span className="r"><Icon n="pin" /><span>{s.address}</span></span></div>
          </div>
          <div className="fbot"><button type="button" className="kenya" data-love=""><FlagHeart /><span>Made in Kenya</span></button><span>© {new Date().getFullYear()} Jazzy Trips N’ Tours</span><span className="flinks"><Link href="/privacy">Privacy</Link><Link href="/preferences">Email preferences</Link><CookieButton>Cookie settings</CookieButton></span><span className="fnote">Photos set the scene and do not show the named courses or hotels.</span></div>
        </div><div className="word script" aria-hidden="true">Jazzy</div><Bead /></div>
      </footer>
      {s.chatOn && <Chat greeting={s.chatGreeting} prompts={s.chatPrompts} cards={cards} contact={{ phone: s.phone, email: s.email }} newsAsk={s.newsAsk} />}
      <Cookies /><Toast /><Motion />
    </div>
  );
}
