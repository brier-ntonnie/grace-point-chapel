import PageHead from '@/components/PageHead';
import { T } from '@/components/Edit';
import { Docs } from '@/components/Docs';
import { Videos } from '@/components/Live';
import Link from 'next/link';
export const metadata = { title: 'Sermons', description: 'Watch sermons from Grace Point Chapel and download the sermon notes as PDF.' };
export default function Sermons() {
  return (<>
    <PageHead crumb="Sermons" t="ser.title" s="ser.sub" img="img.serHead" />
    <section className="sec" id="notes"><div className="wrap">
      <div className="head rv"><T className="kick" id="ser.notesK" /><T as="h2" id="ser.notesT" /></div>
      <Docs folder="sermons" title="Sermon notes" empty="ser.notesE" />
    </div></section>
    <section className="sec dark" id="watch"><div className="wrap">
      <div className="head rv"><T className="kick" id="ser.watchK" /><T as="h2" id="ser.watchT" /></div>
      <Videos dark />
      <div style={{ marginTop: 30 }}><Link className="btn line" href="/gallery/">Sermon highlights & short videos →</Link></div>
    </div></section>
  </>);
}
