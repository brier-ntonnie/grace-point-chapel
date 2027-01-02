'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTexts } from './Edit';
import { ABOUT_IDS } from './Header';
// a row of tabs under the page title, for the About pages
export default function SubNav() {
  const path = usePathname() || '';
  const v = useTexts();
  return <nav className="subnav" aria-label="In this section"><div className="wrap">
    {ABOUT_IDS.map(([h, k]) => <Link key={h} href={h} aria-current={path === h || path === h.replace(/\/$/, '') ? 'page' : undefined}>{v(k)}</Link>)}
  </div></nav>;
}
