import PageHead from '@/components/PageHead';
import { Events } from '@/components/Live';
export const metadata = { title: 'Events', description: 'Services and upcoming events at Grace Point Chapel, Camberwell.' };
export default function EventsPage() {
  return (<><PageHead crumb="Events" t="ev.title" s="ev.sub" img="img.evHead" />
    <section className="sec"><div className="wrap">
      <div className="head"><span className="kick">Upcoming</span><h2 style={{ marginTop: 12 }}>What’s coming up</h2></div>
      <Events showPast />
    </div></section></>);
}
