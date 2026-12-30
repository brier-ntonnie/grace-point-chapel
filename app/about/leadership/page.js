import Link from 'next/link';
import PageHead from '@/components/PageHead';
import SubNav from '@/components/SubNav';
import { ABOUT } from '@/components/Header';
import { T, P, Pic } from '@/components/Edit';
import { WaBtn, PastorName } from '@/components/Info';
export const metadata = { title: 'Leadership', description: 'The pastor and pastoral team of Grace Point Chapel, Camberwell.' };

export default function Leadership() {
  return (
    <>
      <PageHead crumb="Leadership" parent={['/about/', 'About']} t="lead.title" s="lead.sub" img="img.leadHead" />
      <SubNav items={ABOUT} />
      <section className="sec" id="pastor"><div className="wrap split">
        <div className="pastor rv"><div className="frame"><Pic id="img.aboutPastor" sizes="(max-width:860px) 92vw, 540px" /></div></div>
        <div className="rv">
          <T className="kick" id="about.leadK" />
          <h2 style={{ margin: '12px 0 6px' }}><PastorName as="span" /></h2>
          <T as="p" className="g serif" id="about.leadR" style={{ fontSize: '1.3rem', marginBottom: 16 }} />
          <P className="mute" id="about.leadP" />
          <div className="row" style={{ marginTop: 24 }}><Link className="btn ink" href="/sermons/">Watch sermons</Link><WaBtn label="Message the pastoral team" /></div>
        </div>
      </div></section>
      <section className="sec dark tight"><div className="bokeh" /><div className="wrap" style={{ position: 'relative', maxWidth: 820, textAlign: 'center' }}>
        <T className="kick" id="lead.teamK" />
        <T as="h2" id="lead.teamT" style={{ margin: '12px 0 16px' }} />
        <P id="lead.teamP" style={{ color: 'var(--soft)' }} />
        <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}><Link className="btn gold" href="/visit/#prayer">Send a prayer request</Link></div>
      </div></section>
    </>
  );
}
