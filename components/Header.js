'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { asset } from '@/lib/site';
import { useTexts } from './Edit';
import { Socials } from './Social';
import { useMinistries, minHref, isStudy } from './Data';

export const ABOUT_IDS = [['/about/', 'nav.story'], ['/about/vision/', 'nav.vm'], ['/about/faith/', 'nav.faith'], ['/about/doctrines/', 'nav.doc'], ['/about/leadership/', 'nav.lead']];

// The header floats over the top picture of every page (so pictures are never cut by a bar),
// turns solid once you scroll, and slides away while scrolling down so phones get the full screen.
export default function Header() {
  const path = usePathname() || '/';
  const v = useTexts();
  const mins = useMinistries();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState(null);   // which drop-down is open (keyboard, touch and phone menu)
  const [solid, setSolid] = useState(false);
  const [hide, setHide] = useState(false);
  const navRef = useRef(null);
  useEffect(() => { setOpen(false); setSub(null); }, [path]);
  useEffect(() => {
    let last = scrollY, raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const y = scrollY; setSolid(y > 40); setHide(y > 320 && y > last + 4 ? true : y < last - 4 ? false : (h) => h); last = y; }); };
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const k = (e) => { if (e.key === 'Escape') { setOpen(false); setSub(null); } };
    const c = (e) => { if (navRef.current && !navRef.current.contains(e.target)) setSub(null); };
    addEventListener('keydown', k); addEventListener('pointerdown', c);
    return () => { removeEventListener('keydown', k); removeEventListener('pointerdown', c); };
  }, [open]);
  if (path.startsWith('/admin')) return null;

  const studies = mins.filter(isStudy), others = mins.filter((m) => !isStudy(m));
  const ABOUT = ABOUT_IDS.map(([h, k]) => [h, v(k)]);
  const MIN = [['/ministries/', v('nav.allMin')], ...studies.map((m) => [minHref(m), m.name, v('nav.grpStudy')]), ...others.map((m) => [minHref(m), m.name, v('nav.grpMin')])];
  const L = [['/', v('nav.home')], ['/about/', v('nav.about'), ABOUT], ['/ministries/', v('nav.min'), MIN], ['/sermons/', v('nav.ser')]];
  const R = [['/events/', v('nav.ev')], ['/gallery/', v('nav.gal')], ['/visit/', v('nav.vis')], ['/give/', v('nav.give'), null, 'cta']];
  const base = (h) => h.split('?')[0];
  const cur = (h) => ((h === '/' ? path === '/' : path.startsWith(base(h)) || (h === '/ministries/' && path.startsWith('/ministry'))) ? 'page' : undefined);

  const item = ([h, t, kids, c]) => {
    if (!kids) return <Link key={h} href={h} className={c} aria-current={cur(h)}>{t}</Link>;
    const on = sub === h;
    let lastGroup = null;
    return (
      <div key={h} className={`dd${on ? ' on' : ''}${kids.length > 7 ? ' wide' : ''}`} onMouseLeave={() => on && setSub(null)}>
        <Link href={h} aria-current={cur(h)}>{t}</Link>
        <button className="car" aria-expanded={on} aria-label={`${t} menu`} onClick={() => setSub(on ? null : h)}><i /></button>
        <div className="ddp" role="menu">
          {kids.map(([kh, kt, grp]) => {
            const head = grp && grp !== lastGroup ? <span className="ddg" key={'g' + grp}>{grp}</span> : null; lastGroup = grp || lastGroup;
            return [head, <Link key={kh} href={kh} role="menuitem">{kt}</Link>];
          })}
        </div>
      </div>
    );
  };
  const drawerItem = ([h, t, kids]) => {
    if (!kids) return <Link key={h} href={h} aria-current={cur(h)}>{t}</Link>;
    const on = sub === 'm' + h;
    return (
      <div key={h} className={`dacc${on ? ' on' : ''}`}>
        <button aria-expanded={on} onClick={() => setSub(on ? null : 'm' + h)}>{t}<i /></button>
        <div className="dsub">{kids.map(([kh, kt]) => <Link key={kh} href={kh}>{kt}</Link>)}</div>
      </div>
    );
  };
  return (
    <>
      <div className={`hwrap${solid || open ? ' solid' : ''}${hide && !open ? ' up' : ''}`}>
        <div className="top"><div className="wrap">
          <span className="tbl">{v('site.area')} · Every {v('site.day')} {v('site.time')}</span>
          <Socials className="tbr" />
        </div></div>
        <header className="hdr"><div className="wrap" ref={navRef}>
          <nav className="nav" aria-label="Main">{L.map(item)}</nav>
          <Link href="/" className="brand" aria-label="Grace Point Chapel home">
            <img src={asset('/img/logo-160.webp')} width="54" height="54" alt="" />
            <span>Grace Point Chapel<small>{v('site.tagline')}</small></span>
          </Link>
          <nav className="nav r" aria-label="More">{R.map(item)}</nav>
          <button className="burger" aria-expanded={open} aria-controls="drawer" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><i /></button>
        </div></header>
      </div>
      <div id="drawer" className={`drawer${open ? ' open' : ''}`}>
        {[...L, ...R].map(drawerItem)}
        <div className="meta">Every {v('site.day')} · {v('site.time')}<br />{v('site.street')}, {v('site.postcode')}</div>
        <Socials />
      </div>
    </>
  );
}
