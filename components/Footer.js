'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { asset } from '@/lib/site';
import { useTexts } from './Edit';
import { maps } from './Info';
import { Socials } from './Social';
import { Ico } from './Icons';

export default function Footer() {
  const path = usePathname() || '/';
  const v = useTexts();
  if (path.startsWith('/admin')) return null;
  return (
    <>
    <a className="wa" href={`https://wa.me/${v('site.whatsapp')}`} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><Ico.wa /></a>
    <footer className="foot"><div className="bokeh" /><div className="wrap" style={{ position: 'relative' }}>
      <div className="fgrid4">
        <div className="fb">
          <img src={asset("/img/logo-160.webp")} width="64" height="64" alt="" loading="lazy" />
          <b>Grace Point Chapel</b><small>{v('site.tagline')}</small>
          <p>{v('foot.motto')}</p>
          <div className="soc"><Socials /><a href={`mailto:${v('site.email')}`} aria-label="Email"><Ico.mail /></a></div>
        </div>
        <div><h4>{v('foot.h1')}</h4><ul>
          <li><Link href="/about/">{v('nav.story')}</Link></li><li><Link href="/about/faith/">{v('nav.faith')}</Link></li>
          <li><Link href="/ministries/">{v('nav.min')}</Link></li><li><Link href="/sermons/">{v('nav.ser')}</Link></li>
        </ul></div>
        <div><h4>{v('foot.h2')}</h4><ul>
          <li><Link href="/events/">{v('nav.ev')}</Link></li><li><Link href="/visit/">{v('foot.l5')}</Link></li>
          <li><Link href="/visit/#prayer">{v('foot.l6')}</Link></li><li><Link href="/give/">{v('nav.give')}</Link></li>
        </ul></div>
        <div className="times"><h4>{v('foot.h3')}</h4>
          <p><b>Every {v('site.day')}</b><br />{v('site.time')}</p>
          <p style={{ marginTop: 10 }}><a href={maps(v)} target="_blank" rel="noopener">{v('site.venue')}<br />{v('site.street')}, {v('site.postcode')}</a></p>
          <p style={{ marginTop: 10 }}><a href={`tel:${v('site.phone').replace(/\s/g, '')}`}>{v('site.phone')}</a><br /><a href={`mailto:${v('site.email')}`}>{v('site.email')}</a></p>
        </div>
      </div>
      <div className="fbot"><span>© {new Date().getFullYear()} {v('foot.copy')}</span></div>
    </div></footer>
    </>
  );
}
