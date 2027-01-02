'use client';
import Link from 'next/link';
import { useTexts, rich } from '@/components/Edit';
// The admin writes this page as plain text: "## " starts a heading, "1. " starts a numbered point.
export default function Body() {
  const v = useTexts();
  const body = String(v('doc.body') || '').trim();
  if (!body) return <div className="docempty rv"><p>{rich(v('doc.empty'))}</p><Link className="btn ink" href="/about/faith/">Read the Statement of faith</Link></div>;
  const out = []; let list = [];
  const flush = () => { if (list.length) { out.push(<ol key={'l' + out.length} className="faith doclist">{list}</ol>); list = []; } };
  body.split(/\n\s*\n/).forEach((raw, i) => {
    const b = raw.trim().replace(/\s*\n\s*/g, ' ');
    const m = b.match(/^(\d+)[.)]\s+(.*)$/);
    if (m) { list.push(<li key={i} className="rv"><span className="n">{m[1].padStart(2, '0')}</span><p>{rich(m[2])}</p></li>); return; }
    flush();
    out.push(b.startsWith('##') ? <h2 key={i}>{rich(b.replace(/^#+\s*/, ''))}</h2> : <p key={i}>{rich(b)}</p>);
  });
  flush();
  return <div className="doctext">{out}</div>;
}
