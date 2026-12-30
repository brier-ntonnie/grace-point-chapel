import Link from 'next/link';
import PageHead from '@/components/PageHead';
import SubNav from '@/components/SubNav';
import { ABOUT } from '@/components/Header';
import { T, P } from '@/components/Edit';
export const metadata = { title: 'Our story', description: 'The story of Grace Point Chapel, a Reformed congregation in Camberwell, London.' };

const MORE = [['/about/vision/', 'Vision & mission', 'Why we exist and the convictions we hold to.'], ['/about/faith/', 'Statement of faith', 'What we believe, in harmony with the Apostles’ Creed.'], ['/about/doctrines/', 'Doctrines & beliefs', 'The teaching we hold to as a Reformed church.'], ['/about/leadership/', 'Leadership', 'Meet our pastor and pastoral team.']];

export default function About() {
  return (
    <>
      <PageHead crumb="About" t="about.title" s="about.sub" img="img.aboutHead" />
      <SubNav items={ABOUT} />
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
      <section className="sec alt tight"><div className="wrap">
        <div className="head rv"><span className="kick">More about us</span></div>
        <div className="more">{MORE.map(([h, t, p], i) => <Link key={h} href={h} className="rv"><span>{String(i + 1).padStart(2, '0')}</span><h3>{t}</h3><p>{p}</p><i>→</i></Link>)}</div>
      </div></section>
    </>
  );
}
