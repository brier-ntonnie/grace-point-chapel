import Link from 'next/link';
import PageHead from '@/components/PageHead';
import { T, P, Pic } from '@/components/Edit';
import { WaBtn, PastorName } from '@/components/Info';
export const metadata = { title: 'About us', description: 'The story, beliefs and leadership of Grace Point Chapel, a Reformed congregation in Camberwell, London.' };

export default function About() {
  return (
    <>
      <PageHead crumb="About" t="about.title" s="about.sub" img="img.aboutHead" />

      <section className="sec" id="story"><div className="wrap split at">
        <div className="rv">
          <span className="kick">Our story</span>
          <T as="h2" id="about.storyT" style={{ margin: '12px 0 18px' }} />
          <P className="lead" id="about.storyL" />
          <P className="mute" id="about.storyP" style={{ marginTop: 14 }} />
        </div>
        <div className="tline rv">
          {[1, 2, 3].map((n) => <div key={n}><T as="b" id={`about.t${n}d`} /><T as="h3" id={`about.t${n}t`} /><T as="p" className="mute" id={`about.t${n}p`} /></div>)}
        </div>
      </div></section>

      <section className="sec dark" id="mission"><div className="bokeh" /><div className="wrap vm" style={{ position: 'relative' }}>
        <div className="rv"><T className="kick" id="about.visK" /><T as="blockquote" className="vmq" id="about.vis" /></div>
        <div className="rv"><T className="kick" id="about.misK" /><T as="blockquote" className="vmq" id="about.mis" /><T as="p" className="vmr" id="about.misR" /></div>
      </div></section>

      <section className="sec" id="beliefs"><div className="wrap">
        <div className="head c rv"><T className="kick" id="about.belK" /><T as="h2" id="about.belT" /></div>
        <ol className="values">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <li key={i} className="rv"><span className="n">{String(i + 1).padStart(2, '0')}</span><div><T as="h3" id={`about.c${i}n`} /><T as="p" id={`about.c${i}p`} /><T as="cite" id={`about.c${i}r`} /></div></li>
          ))}
        </ol>
        <div style={{ textAlign: 'center', marginTop: 34 }}><Link className="btn ink" href="/visit/">Questions? Get in touch</Link></div>
      </div></section>

      <section className="sec alt" id="leadership"><div className="wrap split">
        <div className="pastor rv"><div className="frame"><Pic id="img.aboutPastor" sizes="(max-width:860px) 92vw, 540px" loading="lazy" /></div></div>
        <div className="rv">
          <T className="kick" id="about.leadK" />
          <h2 style={{ margin: '12px 0 6px' }}><PastorName as="span" /></h2>
          <T as="p" className="g serif" id="about.leadR" style={{ fontSize: '1.3rem', marginBottom: 16 }} />
          <P className="mute" id="about.leadP" />
          <div className="row" style={{ marginTop: 24 }}><Link className="btn ink" href="/gallery/">Watch sermons</Link><WaBtn label="Message the pastor" /></div>
        </div>
      </div></section>
    </>
  );
}
