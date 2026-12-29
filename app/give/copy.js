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
        <span className="kick">Bank transfer</span>
        <h3 style={{ marginTop: 10 }}>Church bank account</h3>
        <dl><Row label="Account name" value={v('bank.name')} /><Row label="Sort code" value={v('bank.sort')} strip /><Row label="Account number" value={v('bank.account')} strip /></dl>
        <p style={{ fontSize: '.8rem', color: 'var(--soft2)', marginTop: 16 }}>Tap Copy to paste the details straight into your banking app.</p>
      </div>
    </div>
  );
}
