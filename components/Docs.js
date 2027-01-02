'use client';
// A folder of PDFs (sermon notes, Bible study notes). Visitors can read or download each one.
import { useMemo, useState } from 'react';
import { asset } from '@/lib/site';
import { useDocs } from './Data';
import { useTexts } from './Edit';

const kb = (n) => (!n ? '' : n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
const day = (d) => (d ? new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const Pdf = () => <svg viewBox="0 0 32 40" aria-hidden="true"><path d="M3 1h18l8 8v28a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="#fff" stroke="currentColor" strokeWidth="1.5" /><path d="M21 1v8h8" fill="none" stroke="currentColor" strokeWidth="1.5" /><rect x="1" y="22" width="22" height="10" rx="1.5" fill="currentColor" /><text x="12" y="29.6" textAnchor="middle" fontSize="7" fontWeight="700" fill="#fff" fontFamily="sans-serif">PDF</text></svg>;
const Dl = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function Docs({ folder, title, empty, dark }) {
  const v = useTexts();
  const all = useDocs(folder);
  const [q, setQ] = useState('');
  const [yr, setYr] = useState('');
  const years = useMemo(() => [...new Set((all || []).map((d) => (d.date || '').slice(0, 4)).filter(Boolean))], [all]);
  const list = (all || []).filter((d) => (!yr || (d.date || '').startsWith(yr)) && (!q || `${d.title} ${d.scripture} ${d.by} ${d.note}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div className={`folder${dark ? ' dk' : ''}`}>
      <div className="fhead">
        <span className="ftab" aria-hidden="true" />
        <div><b>{title}</b><small>{all ? `${all.length} ${all.length === 1 ? 'file' : 'files'}` : 'Loading…'}</small></div>
        {all && all.length > 5 && <div className="ftools">
          <input type="search" placeholder={v('docs.search')} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the notes" />
          {years.length > 1 && <select value={yr} onChange={(e) => setYr(e.target.value)} aria-label="Year"><option value="">{v('docs.all')}</option>{years.map((y) => <option key={y}>{y}</option>)}</select>}
        </div>}
      </div>
      {all && all.length === 0 && <p className="fempty">{v(empty)}</p>}
      {all && all.length > 0 && list.length === 0 && <p className="fempty">{v('docs.none')}</p>}
      <ul className="flist">
        {list.map((d) => {
          const href = asset(d.src);
          const file = (d.title || 'notes').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.pdf';
          return <li key={d.id}>
            <a className="fico" href={href} target="_blank" rel="noopener" aria-label={`Read ${d.title}`}><Pdf /></a>
            <div className="fmeta">
              <a href={href} target="_blank" rel="noopener"><b>{d.title}</b></a>
              <small>{[day(d.date), d.scripture, d.by].filter(Boolean).join(' · ')}</small>
              {d.note && <p>{d.note}</p>}
            </div>
            <div className="fact">
              <a className="btn ghost sm" href={href} target="_blank" rel="noopener">{v('docs.read')}</a>
              <a className="btn ink sm" href={href} download={file}><Dl />{v('docs.dl')}{d.size ? <span>{kb(d.size)}</span> : null}</a>
            </div>
          </li>;
        })}
      </ul>
    </div>
  );
}
