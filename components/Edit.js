'use client';
// Editable text and pictures. The page first shows the original wording (built into the HTML,
// so it is instant and good for Google), then swaps in anything changed in the admin.
import { useEffect, useState, Fragment } from 'react';
import { DEF } from '@/lib/texts';
import { getPublic } from '@/lib/store';
import { asset } from '@/lib/site';

let cache = null;
export function useTexts() {
  const [t, setT] = useState(cache);
  useEffect(() => { if (!cache) getPublic().then((d) => { cache = d.texts || {}; setT(cache); }); }, []);
  return (id) => (t && t[id] != null && t[id] !== '' ? t[id] : DEF[id] ?? '');
}
export function rich(s) {
  return String(s).split(/(\*[^*]+\*)/g).map((p, i) => (p.startsWith('*') && p.endsWith('*') && p.length > 2 ? <em key={i} className="g">{p.slice(1, -1)}</em> : <Fragment key={i}>{p}</Fragment>));
}
export function T({ id, as: Tag = 'span', ...rest }) {
  const v = useTexts()(id);
  return <Tag {...rest}>{rich(v)}</Tag>;
}
// paragraphs: blank lines start a new paragraph
export function P({ id, className, style }) {
  const v = useTexts()(id);
  return <>{String(v).split(/\n\s*\n/).map((x, i) => <p key={i} className={className} style={i ? { ...style, marginTop: 12 } : style}>{rich(x)}</p>)}</>;
}
const VAR = /-(640|900|1280|1920)\.webp$/;
export function Pic({ id, sizes, ...rest }) {
  const src = useTexts()(id);
  let srcSet;
  if (VAR.test(src) && src.startsWith('/img/')) {
    const b = asset(src.replace(VAR, ''));
    srcSet = src.includes('pastor') ? `${b}-600.webp 600w, ${b}-900.webp 900w` : `${b}-640.webp 640w, ${b}-1280.webp 1280w, ${b}-1920.webp 1920w`;
  }
  return <img src={asset(src)} srcSet={srcSet} sizes={srcSet ? sizes || '100vw' : undefined} alt="" decoding="async" {...rest} />;
}
