'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { asset } from '@/lib/site';
import { useTexts } from './Edit';
import { Socials } from './Social';

const L = [['/', 'Home'], ['/about/', 'About'], ['/gallery/', 'Sermons & Gallery']];
const R = [['/events/', 'Events'], ['/visit/', 'Visit'], ['/give/', 'Give', 'cta']];

// The header floats over the top picture of every page (so pictures are never cut by a bar),
// turns solid once you scroll, and slides away while scrolling down so phones get the full screen.
export default function Header() {
  const path = usePathname() || '/';
  const v = useTexts();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hide, setHide] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    let last = scrollY, raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const y = scrollY; setSolid(y > 40); setHide(y > 320 && y > last + 4 ? true : y < last - 4 ? false : (h) => h); last = y; }); };
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; const k = (e) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [open]);
  if (path.startsWith('/admin')) return null;
  const cur = (h) => ((h === '/' ? path === '/' : path.startsWith(h)) ? 'page' : undefined);
  const a = ([h, t, c]) => <Link key={h} href={h} className={c} aria-current={cur(h)}>{t}</Link>;
  return (
    <>
      <div className={`hwrap${solid || open ? ' solid' : ''}${hide && !open ? ' up' : ''}`}>
        <div className="top"><div className="wrap">
          <span className="tbl">{v('site.area')} · Every {v('site.day')} {v('site.time')}</span>
          <Socials className="tbr" />
        </div></div>
        <header className="hdr"><div className="wrap">
          <nav className="nav" aria-label="Main">{L.map(a)}</nav>
          <Link href="/" className="brand" aria-label="Grace Point Chapel home">
            <img src={asset('/img/logo-160.webp')} width="54" height="54" alt="" />
            <span>Grace Point Chapel<small>{v('site.tagline')}</small></span>
          </Link>
          <nav className="nav r" aria-label="More">{R.map(a)}</nav>
          <button className="burger" aria-expanded={open} aria-controls="drawer" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><i /></button>
        </div></header>
      </div>
      <div id="drawer" className={`drawer${open ? ' open' : ''}`}>
        {[...L, ...R].map(([h, t]) => <Link key={h} href={h} aria-current={cur(h)}>{t}</Link>)}
        <div className="meta">Every {v('site.day')} · {v('site.time')}<br />{v('site.street')}, {v('site.postcode')}</div>
        <Socials />
      </div>
    </>
  );
}
