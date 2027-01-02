import Link from 'next/link';
import PageHead from '@/components/PageHead';
import SubNav from '@/components/SubNav';
import { T, P } from '@/components/Edit';
export const metadata = { title: 'Our story', description: 'The story of Grace Point Chapel, a Reformed congregation in Camberwell, London.' };

const MORE = [['/about/vision/', 'nav.vm', 'about.m1p'], ['/about/faith/', 'nav.faith', 'about.m2p'], ['/about/doctrines/', 'nav.doc', 'about.m3p'], ['/about/leadership/', 'nav.lead', 'about.m4p']];

export default function About() {
  return (
    <>
      <PageHead crumb="About" t="about.title" s="about.sub" img="img.aboutHead" />
      <SubNav />
      <section className="sec" id="story"><div className="wrap split at">
        <div className="rv">
          <T className="kick" id="about.storyK" />
          <T as="h2" id="about.storyT" style={{ margin: '12px 0 18px' }} />
          <P className="lead" id="about.storyL" />
          <P className="mute" id="about.storyP" style={{ marginTop: 14 }} />
        </div>
        <div className="tline rv">
          {[1, 2, 3].map((n) => <div key={n}><T as="b" id={`about.t${n}d`} /><T as="h3" id={`about.t${n}t`} /><T as="p" className="mute" id={`about.t${n}p`} /></div>)}
        </div>
      </div></section>
      <section className="sec alt tight"><div className="wrap">
        <div className="head rv"><T className="kick" id="about.moreK" /></div>
        <div className="more">{MORE.map(([h, t, p], i) => <Link key={h} href={h} className="rv"><span>{String(i + 1).padStart(2, '0')}</span><T as="h3" id={t} /><T as="p" id={p} /><i>→</i></Link>)}</div>
      </div></section>
    </>
  );
}
