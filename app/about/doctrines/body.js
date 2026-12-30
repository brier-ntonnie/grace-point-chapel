'use client';
import Link from 'next/link';
import { useTexts, rich } from '@/components/Edit';
// The admin writes this page as plain text: a line starting with ## becomes a heading.
export default function Body() {
  const v = useTexts();
  const body = String(v('doc.body') || '').trim();
  if (!body) return <div className="docempty rv"><p>{rich(v('doc.empty'))}</p><Link className="btn ink" href="/about/faith/">Read the Statement of faith</Link></div>;
  return <div className="doctext">{body.split(/\n\s*\n/).map((b, i) => b.trim().startsWith('##') ? <h2 key={i}>{rich(b.trim().replace(/^#+\s*/, ''))}</h2> : <p key={i}>{rich(b.trim())}</p>)}</div>;
}
