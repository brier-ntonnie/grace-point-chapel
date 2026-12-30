'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
// a row of tabs under the page title, for pages that belong together (About)
export default function SubNav({ items }) {
  const path = usePathname() || '';
  return <nav className="subnav" aria-label="In this section"><div className="wrap">
    {items.map(([h, t]) => <Link key={h} href={h} aria-current={path === h || path === h.replace(/\/$/, '') ? 'page' : undefined}>{t}</Link>)}
  </div></nav>;
}
