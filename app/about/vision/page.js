import Link from 'next/link';
import PageHead from '@/components/PageHead';
import SubNav from '@/components/SubNav';
import { ABOUT } from '@/components/Header';
import { T } from '@/components/Edit';
export const metadata = { title: 'Vision & mission', description: 'The vision, mission and core values of Grace Point Chapel, Camberwell.' };

export default function Vision() {
  return (
    <>
      <PageHead crumb="Vision & mission" parent={['/about/', 'About']} t="vm.title" s="vm.sub" img="img.visionHead" />
      <SubNav items={ABOUT} />
      <section className="sec dark" id="mission"><div className="bokeh" /><div className="wrap vm" style={{ position: 'relative' }}>
        <div className="rv"><T className="kick" id="about.visK" /><T as="blockquote" className="vmq" id="about.vis" /></div>
        <div className="rv"><T className="kick" id="about.misK" /><T as="blockquote" className="vmq" id="about.mis" /><T as="p" className="vmr" id="about.misR" /></div>
      </div></section>
      <section className="sec" id="values"><div className="wrap">
        <div className="head c rv"><T className="kick" id="about.belK" /><T as="h2" id="about.belT" /></div>
        <ol className="values">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <li key={i} className="rv"><span className="n">{String(i + 1).padStart(2, '0')}</span><div><T as="h3" id={`about.c${i}n`} /><T as="p" id={`about.c${i}p`} /><T as="cite" id={`about.c${i}r`} /></div></li>
          ))}
        </ol>
        <div style={{ textAlign: 'center', marginTop: 34 }}><Link className="btn ink" href="/about/faith/">Read our Statement of faith</Link></div>
      </div></section>
    </>
  );
}
