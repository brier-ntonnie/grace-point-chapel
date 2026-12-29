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

      <section className="sec dark" id="mission"><div className="bokeh" /><div className="wrap" style={{ position: 'relative', maxWidth: 900, textAlign: 'center' }}>
        <T className="kick" id="about.misK" />
        <T as="h2" id="about.misT" style={{ margin: '14px 0 10px' }} />
        <blockquote className="scripture" style={{ textAlign: 'left', maxWidth: 720, margin: '28px auto 0' }}><T id="about.misV" /><T as="cite" id="about.misR" /></blockquote>
      </div></section>

      <section className="sec" id="beliefs"><div className="wrap">
        <div className="head c rv"><T className="kick" id="about.belK" /><T as="h2" id="about.belT" /><P id="about.belP" /></div>
        <div className="grid g3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="card sola rv"><div className="n">{String(i + 1).padStart(2, '0')}</div><T as="h3" id={`about.s${i}n`} /><T as="em" id={`about.s${i}t`} /><T as="p" id={`about.s${i}p`} /><T as="cite" id={`about.s${i}r`} /></div>
          ))}
          <div className="card sola rv" style={{ background: 'var(--ink)', borderColor: 'transparent', color: 'var(--soft)' }}>
            <h3 style={{ color: '#fff' }}>Questions about faith?</h3><p style={{ color: 'var(--soft2)', margin: '8px 0 16px' }}>We would love to talk with you after the service or by message.</p>
            <Link className="btn gold" href="/visit/">Get in touch</Link>
          </div>
        </div>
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
