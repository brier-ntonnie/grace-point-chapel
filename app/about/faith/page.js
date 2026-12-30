import Link from 'next/link';
import PageHead from '@/components/PageHead';
import SubNav from '@/components/SubNav';
import { ABOUT } from '@/components/Header';
import { T } from '@/components/Edit';
export const metadata = { title: 'Statement of faith', description: 'The Statement of Faith of Grace Point Chapel, in harmony with the historic Apostles’ Creed and the Reformed tradition.' };

export default function Faith() {
  return (
    <>
      <PageHead crumb="Statement of faith" parent={['/about/', 'About']} t="faith.title" s="faith.sub" img="img.faithHead" />
      <SubNav items={ABOUT} />
      <section className="sec"><div className="wrap">
        <ol className="faith">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <li key={i} className="rv">
              <span className="n">Section {i + 1}</span>
              <T as="h2" id={`faith.s${i}t`} />
              <T as="p" id={`faith.s${i}p`} />
              <p className="sc"><span>Scripture</span><T id={`faith.s${i}r`} /></p>
            </li>
          ))}
        </ol>
        <div className="row" style={{ justifyContent: 'center', marginTop: 40 }}><Link className="btn ink" href="/about/doctrines/">Doctrines & beliefs</Link><Link className="btn ghost" href="/visit/">Questions? Get in touch</Link></div>
      </div></section>
    </>
  );
}
