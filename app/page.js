import Link from 'next/link';
import Hero from '@/components/Hero';
import { ServiceStrip, Events } from '@/components/Live';
import { T, P, Pic } from '@/components/Edit';
import { PastorName, MapsBtn } from '@/components/Info';

// The home page is a short summary. Each section points to its own page for the full story.
export default function Home() {
  return (
    <>
      <Hero />
      <ServiceStrip />

      <section className="sec"><div className="wrap split">
        <div className="rv">
          <T className="kick" id="home.storyK" />
          <T as="h2" id="home.storyT" style={{ margin: '12px 0 18px' }} />
          <P className="lead" id="home.storyL" />
          <div className="row" style={{ marginTop: 22 }}><Link className="btn ink" href="/about/"><T id="btn.aboutUs" /></Link><Link className="btn ghost" href="/about/vision/"><T id="btn.vision" /></Link></div>
        </div>
        <div className="pastor rv m-hide">
          <div className="frame"><Pic id="img.pastor" sizes="(max-width:860px) 92vw, 540px" loading="lazy" /></div>
          <div className="tag"><T id="home.pastorL" /><PastorName /></div>
        </div>
      </div></section>


      <section className="sec"><div className="wrap">
        <div className="head rv" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 20, maxWidth: 'none', flexWrap: 'wrap' }}>
          <div><T className="kick" id="home.evK" /><T as="h2" id="home.evT" style={{ marginTop: 12 }} /></div>
          <Link className="btn ink" href="/events/"><T id="btn.allEv" /></Link>
        </div>
        <Events limit={3} />
      </div></section>

      <section className="band"><div className="bokeh" /><div className="wrap" style={{ position: 'relative' }}>
        <T className="kick" id="home.visK" />
        <T as="h2" id="home.visT" style={{ marginTop: 12 }} />
        <T as="p" id="home.giveP" />
        <div className="row"><Link className="btn gold" href="/visit/"><T id="btn.plan" /></Link><MapsBtn className="btn line" label={<T id="btn.dirs" />} /><Link className="btn line m-hide" href="/give/"><T id="btn.give" /></Link></div>
      </div></section>
    </>
  );
}
