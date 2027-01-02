'use client';
import { useTexts, T } from '@/components/Edit';
// No mail server needed: the message opens ready to send in WhatsApp or the visitor's email app.
function Form({ id, title, hint, fields, subject }) {
  const v = useTexts();
  const send = (e, via) => {
    e.preventDefault();
    const f = e.target.closest('form'); if (!f.reportValidity()) return;
    const d = new FormData(f); const lines = [subject];
    for (const [k, v] of d.entries()) if (v) lines.push(`${f.querySelector(`[name="${k}"]`).dataset.l}: ${v}`);
    const text = lines.join('\n');
    if (via === 'wa') window.open(`https://wa.me/${v('site.whatsapp')}?text=${encodeURIComponent(text)}`, '_blank');
    else location.href = `mailto:${v('site.email')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  };
  return (
    <form className="fcard rv" id={id} onSubmit={(e) => send(e, 'wa')}>
      <T as="h3" id={title} /><T as="p" id={hint} className="mute" style={{ margin: '6px 0 18px', fontSize: '.9rem' }} />
      <div className="fgrid">{fields.map(([n, l, t, req, full]) => (
        <label key={n} className={full ? 'full' : ''}>{v(l)}{req ? ' *' : ''}
          {t === 'area' ? <textarea name={n} data-l={v(l)} required={req} /> : <input name={n} data-l={v(l)} type={t} required={req} autoComplete={n === 'name' ? 'name' : n === 'phone' ? 'tel' : 'off'} />}
        </label>
      ))}</div>
      <div className="row" style={{ marginTop: 18 }}><button className="btn gold" type="submit">{v('form.wa')}</button><button className="btn ghost" type="button" onClick={(e) => send(e, 'mail')}>{v('form.mail')}</button></div>
    </form>
  );
}
export default function Forms() {
  return (
    <div className="grid g2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))' }}>
      <Form id="prayer-form" title="vis.prayT" hint="vis.prayP" subject="Prayer request"
        fields={[['name', 'form.name', 'text', true], ['phone', 'form.contact', 'text', false], ['msg', 'form.pray', 'area', true, true]]} />
      <Form id="contact" title="vis.msgT" hint="vis.msgP" subject="Message from the website"
        fields={[['name', 'form.name', 'text', true], ['phone', 'form.contact', 'text', true], ['msg', 'form.msg', 'area', true, true]]} />
    </div>
  );
}
