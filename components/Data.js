'use client';
// Live content for menus and lists. Pages first show the built-in list (so menus are in the HTML),
// then swap in what the admin has changed.
import { useEffect, useState } from 'react';
import SEED from '@/lib/seed.json';
import { getPublic } from '@/lib/store';

const seedMins = SEED.ministries.filter((m) => m.status === 'live').sort((a, b) => a.order - b.order);
let pub = null;
export function usePub() {
  const [d, setD] = useState(pub);
  useEffect(() => { if (!pub) getPublic().then((x) => { pub = x; setD(x); }); }, []);
  return d;
}
export function useMinistries() { const d = usePub(); return (d && d.ministries) || seedMins; }
export function useDocs(folder) { const d = usePub(); return d ? (d.docs || []).filter((x) => !folder || x.folder === folder) : null; }
export const minHref = (m) => `/ministry/?m=${encodeURIComponent(m.id)}`;
export const isStudy = (m) => m.kind === 'study' || m.kind === 'fellowship';
