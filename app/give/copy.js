'use client';
import { useState } from 'react';
import { useTexts } from '@/components/Edit';
function Row({ label, value, strip }) {
  const [ok, setOk] = useState(false);
  const go = async () => { try { await navigator.clipboard.writeText(strip ? value.replace(/\D/g, '') : value); } catch {} setOk(true); setTimeout(() => setOk(false), 1600); };
  return <div><span><dt>{label}</dt><dd>{value}</dd></span><button className={`copy${ok ? ' ok' : ''}`} onClick={go} aria-label={`Copy ${label}`}>{ok ? 'Copied' : 'Copy'}</button></div>;
}
export default function Bank() {
  const v = useTexts();
  return (
    <div className="bank rv"><div className="bokeh" />
      <div style={{ position: 'relative' }}>
        <span className="kick">{v('give.bankK')}</span>
        <h3 style={{ marginTop: 10 }}>{v('give.bankT')}</h3>
        <dl><Row label={v('give.l1')} value={v('bank.name')} /><Row label={v('give.l2')} value={v('bank.sort')} strip /><Row label={v('give.l3')} value={v('bank.account')} strip /></dl>
        <p style={{ fontSize: '.8rem', color: 'var(--soft2)', marginTop: 16 }}>{v('give.tip')}</p>
      </div>
    </div>
  );
}
