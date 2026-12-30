'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
// Fades sections in as they scroll into view. One tiny observer for the whole site;
// also picks up blocks that appear later (lists loaded from the admin data).
export default function Reveal() {
  const path = usePathname();
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { document.querySelectorAll('.rv').forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    const scan = () => document.querySelectorAll('.rv:not(.in):not([data-rv])').forEach((e) => { e.dataset.rv = '1'; io.observe(e); });
    scan();
    let t = 0; const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 30); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); clearTimeout(t); document.querySelectorAll('[data-rv]').forEach((e) => delete e.dataset.rv); };
  }, [path]);
  return null;
}
