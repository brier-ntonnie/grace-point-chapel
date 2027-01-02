import PageHead from '@/components/PageHead';
import { Events } from '@/components/Live';
import { T } from '@/components/Edit';
export const metadata = { title: 'Events', description: 'Services and upcoming events at Grace Point Chapel, Camberwell.' };
export default function EventsPage() {
  return (<><PageHead crumb="Events" t="ev.title" s="ev.sub" img="img.evHead" />
    <section className="sec"><div className="wrap">
      <div className="head"><T className="kick" id="ev.upK" /><T as="h2" id="ev.upT" style={{ marginTop: 12 }} /></div>
      <Events showPast />
    </div></section></>);
}
