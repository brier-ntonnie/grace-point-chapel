'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { asset } from '@/lib/site';
import { useTexts } from './Edit';

const L = [['/', 'Home'], ['/about/', 'About'], ['/gallery/', 'Sermons & Gallery']];
const R = [['/events/', 'Events'], ['/visit/', 'Visit'], ['/give/', 'Give', 'cta']];

export default function Header() {
  const path = usePathname() || '/';
  const v = useTexts();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; const k = (e) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [open]);
  if (path.startsWith('/admin')) return null;
  const cur = (h) => (h === '/' ? path === '/' : path.startsWith(h)) ? 'page' : undefined;
  const a = ([h, t, c]) => <Link key={h} href={h} className={c} aria-current={cur(h)}>{t}</Link>;
  return (
    <>
      <div className="top"><div className="wrap">
        <span className="tbl">{v('site.area')} · Every {v('site.day')} {v('site.time')}</span>
        <span className="tbr"><a href={`tel:${v('site.phone').replace(/\s/g, '')}`}>{v('site.phone')}</a><a href={v('site.youtube')} target="_blank" rel="noopener">YouTube</a></span>
      </div></div>
      <header className="hdr"><div className="wrap">
        <nav className="nav" aria-label="Main">{L.map(a)}</nav>
        <Link href="/" className="brand" aria-label="Grace Point Chapel home">
          <img src={asset("/img/logo-160.webp")} width="54" height="54" alt="" />
          <span>Grace Point Chapel<small>{v('site.tagline')}</small></span>
        </Link>
        <nav className="nav r" aria-label="More">{R.map(a)}</nav>
        <button className="burger" aria-expanded={open} aria-controls="drawer" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><i /></button>
      </div></header>
      <div id="drawer" className={`drawer${open ? ' open' : ''}`} hidden={!open && undefined}>
        {[...L, ...R].map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}
        <p className="meta">Every {v('site.day')} · {v('site.time')}<br />{v('site.street')}, {v('site.postcode')}<br />{v('site.phone')}</p>
      </div>
    </>
  );
}
