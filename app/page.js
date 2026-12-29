import Link from 'next/link';
import Hero from '@/components/Hero';
import { ServiceStrip, Events, Videos, Photos } from '@/components/Live';
import { T, P, Pic } from '@/components/Edit';
import { Info, MapsBtn, MapFrame, PastorName } from '@/components/Info';
import { Clips } from '@/components/Clips';
import { Ico } from '@/components/Icons';

const Head = ({ k, t, btn, href, dark }) => (
  <div className="head rv" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 20, maxWidth: 'none', flexWrap: 'wrap' }}>
    <div><T className="kick" id={k} /><T as="h2" id={t} style={{ marginTop: 12 }} /></div>
    {btn && <Link className={dark ? 'btn line' : 'btn ink'} href={href}>{btn}</Link>}
  </div>
);

export default function Home() {
  return (
    <>
      <Hero />
      <ServiceStrip />

      <section className="sec dark tight" aria-label="At a glance"><div className="bokeh" /><div className="wrap" style={{ position: 'relative' }}>
        <div className="feat">
          {[[Ico.cal, 1], [Ico.book, 2], [Ico.pin, 3], [Ico.play, 4]].map(([I, n]) => <div key={n}><I /><span><T as="b" id={`home.f${n}t`} /><T id={`home.f${n}s`} /></span></div>)}
        </div>
      </div></section>

      <section className="sec"><div className="wrap split">
        <div className="rv">
          <T className="kick" id="home.storyK" />
          <T as="h2" id="home.storyT" style={{ margin: '12px 0 18px' }} />
          <P className="lead" id="home.storyL" />
          <P className="mute" id="home.storyP" style={{ marginTop: 14 }} />
          <blockquote className="scripture"><T id="home.storyV" /><T as="cite" id="home.storyR" /></blockquote>
          <div className="row"><Link className="btn ink" href="/about/">Read our story</Link><Link className="btn ghost" href="/about/#beliefs">What we believe</Link></div>
        </div>
        <div className="pastor rv">
          <div className="frame"><Pic id="img.pastor" sizes="(max-width:860px) 92vw, 540px" loading="lazy" /></div>
          <div className="tag"><T id="home.pastorL" /><PastorName /></div>
        </div>
      </div></section>

      <section className="sec dark"><div className="bokeh" /><div className="wrap" style={{ position: 'relative' }}>
        <div className="head c rv"><T className="kick" id="home.heartK" /><T as="h2" id="home.heartT" /></div>
        <div className="grid g4">
          {[[Ico.book, 1], [Ico.music, 2], [Ico.people, 3], [Ico.globe, 4]].map(([I, n]) => (
            <div key={n} className="card val rv"><I /><T as="h3" id={`home.h${n}t`} /><T as="p" id={`home.h${n}d`} /></div>
          ))}
        </div>
      </div></section>

      <section className="sec ink2"><div className="wrap">
        <Head k="home.serK" t="home.serT" btn="All sermons" href="/gallery/" dark />
        <Clips limit={4} dark />
        <div style={{ marginTop: 'clamp(30px,5vw,56px)' }}><Videos limit={4} dark hideEmpty /></div>
      </div></section>

      <section className="sec"><div className="wrap">
        <Head k="home.evK" t="home.evT" btn="All events" href="/events/" />
        <Events limit={3} />
      </div></section>

      <section className="sec alt"><div className="wrap">
        <div className="head c rv"><T className="kick" id="home.galK" /><T as="h2" id="home.galT" /></div>
        <Photos home mosaic />
        <div style={{ textAlign: 'center', marginTop: 26 }}><Link className="btn ink" href="/gallery/?tab=photos">View gallery</Link></div>
      </div></section>

      <section className="band"><div className="bokeh" /><div className="wrap" style={{ position: 'relative' }}>
        <T className="kick" id="home.giveK" />
        <T as="h2" id="home.giveT" style={{ marginTop: 12 }} />
        <T as="p" id="home.giveP" />
        <div className="row"><Link className="btn gold" href="/give/"><Ico.give />Ways to give</Link></div>
      </div></section>

      <section className="sec"><div className="wrap split">
        <div className="rv">
          <T className="kick" id="home.visK" />
          <T as="h2" id="home.visT" style={{ margin: '12px 0 22px' }} />
          <Info />
          <div className="row" style={{ marginTop: 26 }}><MapsBtn /><Link className="btn ghost" href="/visit/">Plan your visit</Link></div>
        </div>
        <MapFrame />
      </div></section>
    </>
  );
}
