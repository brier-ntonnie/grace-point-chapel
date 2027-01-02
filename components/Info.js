'use client';
// Contact block and other bits whose links depend on editable details.
import { useTexts, T } from './Edit';
import { Ico } from './Icons';
export const maps = (v) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${v('site.venue')}, ${v('site.street')}, London ${v('site.postcode')}`);
export const mapEmbed = (v) => 'https://maps.google.com/maps?q=' + encodeURIComponent(`${v('site.street')}, London ${v('site.postcode')}`) + '&z=15&output=embed';
export function Info({ what }) {
  const v = useTexts();
  return (
    <div className="info">
      <div><Ico.clock /><span><b>Every {v('site.day')}</b>{v('site.time')}</span></div>
      <div><Ico.pin /><span><b>{v('site.venue')}</b>{v('site.street')}, {v('site.area')} {v('site.postcode')}</span></div>
      {what && <div><Ico.music /><span><T as="b" id="vis.whatT" /><T id="vis.whatP" /></span></div>}
      {what && <div><Ico.play /><span><b>{v('info.cantT')}</b>{v('info.cantP')} <a className="g" href={v('site.youtube')} target="_blank" rel="noopener">YouTube</a>.</span></div>}
      <div><Ico.phone /><span><b>{v('info.callT')}</b><a href={`tel:${v('site.phone').replace(/\s/g, '')}`}>{v('site.phone')}</a></span></div>
      <div><Ico.mail /><span><b>{v('info.emailT')}</b><a href={`mailto:${v('site.email')}`}>{v('site.email')}</a></span></div>
    </div>
  );
}
export function MapsBtn({ className = 'btn ink', label = 'Get directions' }) { const v = useTexts(); return <a className={className} href={maps(v)} target="_blank" rel="noopener">{label}</a>; }
export function MapFrame({ h = 360 }) { const v = useTexts(); return <div className="mapwrap rv" style={{ minHeight: h }}><iframe src={mapEmbed(v)} title="Map to the church" loading="lazy" style={{ minHeight: h }} referrerPolicy="no-referrer-when-downgrade" /></div>; }
export function WaBtn({ className = 'btn ghost', label }) { const v = useTexts(); return <a className={className} href={`https://wa.me/${v('site.whatsapp')}`} target="_blank" rel="noopener">{label}</a>; }
export function PastorName({ as: Tag = 'b' }) { const v = useTexts(); return <Tag>{v('site.pastorTitle')} {v('site.pastor')}</Tag>; }
