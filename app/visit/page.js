import PageHead from '@/components/PageHead';
import { T } from '@/components/Edit';
import { Info, MapsBtn, MapFrame } from '@/components/Info';
import ServiceHead from './head';
import Forms from './forms';
export const metadata = { title: 'Visit us', description: 'Service times, directions and contact details for Grace Point Chapel, 63 Lilford Road, Camberwell SE5 9HN.' };
export default function Visit() {
  return (
    <>
      <PageHead crumb="Visit" t="vis.title" s="vis.sub" img="img.visHead" />
      <section className="sec"><div className="wrap split at">
        <div className="rv">
          <T className="kick" id="foot.h3" />
          <ServiceHead />
          <Info what />
          <div className="row" style={{ marginTop: 26 }}><MapsBtn label={<T id="info.maps" />} /></div>
        </div>
        <MapFrame h={440} />
      </div></section>
      <section className="sec alt" id="prayer"><div className="wrap"><Forms /></div></section>
    </>
  );
}
