'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { asset } from '@/lib/site';
import { T, P, useTexts, rich } from './Edit';
import { useMinistries, usePub, minHref, isStudy } from './Data';
import { Docs } from './Docs';
import { WaBtn } from './Info';

function Card({ m, v }) {
  return <Link href={minHref(m)} className="mcard rv">
    <div className="mimg"><img src={asset(m.image || '/img/bible-640.webp')} alt="" loading="lazy" decoding="async" /></div>
    <div className="mtx"><h3>{m.name}</h3>{m.when && <small>{m.when}</small>}{m.short && <p>{m.short}</p>}<i>{v('min.more')}</i></div>
  </Link>;
}
export function MinistryList() {
  const v = useTexts(); const mins = useMinistries();
  const st = mins.filter(isStudy), ot = mins.filter((m) => !isStudy(m));
  return <>
    {st.length > 0 && <section className="sec"><div className="wrap">
      <div className="head rv"><T className="kick" id="min.studyK" /><T as="h2" id="min.studyT" /></div>
      <div className="mgrid">{st.map((m) => <Card key={m.id} m={m} v={v} />)}</div>
    </div></section>}
    {ot.length > 0 && <section className={`sec ${st.length ? 'alt' : ''}`}><div className="wrap">
      <div className="head rv"><T className="kick" id="min.allK" /><T as="h2" id="min.allT" /></div>
      <div className="mgrid">{ot.map((m) => <Card key={m.id} m={m} v={v} />)}</div>
    </div></section>}
    <Join />
  </>;
}
function Join() {
  return <section className="sec dark tight"><div className="bokeh" /><div className="wrap" style={{ position: 'relative', textAlign: 'center', maxWidth: 760 }}>
    <T as="h2" id="min.joinT" style={{ marginBottom: 14 }} /><P id="min.joinP" style={{ color: 'var(--soft)' }} />
    <div className="row" style={{ justifyContent: 'center', marginTop: 22 }}><Link className="btn gold" href="/visit/#prayer"><T id="min.b1" /></Link><WaBtn className="btn line" label={<T id="min.b2" />} /></div>
  </div></section>;
}

function ZoomRequest({ m }) {
  const v = useTexts();
  const [f, setF] = useState({ name: '', email: '' });
  const send = (e) => {
    e.preventDefault();
    const text = `Hello Grace Point Chapel, I would like the Zoom link for the ${m.name}${m.when ? ` (${m.when})` : ''}.\nName: ${f.name.trim()}\nEmail: ${f.email.trim()}`;
    window.open(`https://wa.me/${v('site.whatsapp')}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };
  return <section className="sec dark tight" id="zoom"><div className="bokeh" /><div className="wrap zreq">
    <div className="rv"><T className="kick" id="min.zK" /><T as="h2" id="min.zT" style={{ margin: '10px 0 12px' }} /><P id="min.zP" style={{ color: 'var(--soft)' }} /></div>
    <form className="zform rv" onSubmit={send}>
      <label>{v('min.zName')} *<input required autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label>{v('min.zEmail')} *<input required type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <button className="btn gold">{v('min.zBtn')}</button>
      <small>{v('min.zNote')}</small>
    </form>
  </div></section>;
}

export function MinistryPage() {
  const v = useTexts(); const mins = useMinistries(); const pub = usePub();
  const id = useSearchParams().get('m') || '';
  const m = mins.find((x) => x.id === id);
  useEffect(() => { if (m) document.title = `${m.name} · Grace Point Chapel`; window.scrollTo(0, 0); }, [m && m.id]);
  if (!m) return <>
    <section className="phead"><div className="wrap" style={{ position: 'relative' }}><div className="crumb"><Link href="/">Home</Link> / <Link href="/ministries/">Ministries</Link></div><h1>{pub || !id ? 'Ministry not found' : 'Loading…'}</h1></div></section>
    {(pub || !id) && <section className="sec"><div className="wrap"><p className="mute" style={{ marginBottom: 20 }}>This page may have been renamed or removed.</p><Link className="btn ink" href="/ministries/">See all ministries</Link></div></section>}
  </>;
  const study = isStudy(m);
  const more = mins.filter((x) => x.id !== m.id && isStudy(x) === study).slice(0, 4);
  return <>
    <section className="phead">
      <img className="bg" src={asset(m.image || '/img/bible-1280.webp')} alt="" fetchPriority="high" />
      <div className="bokeh" />
      <div className="wrap" style={{ position: 'relative' }}>
        <div className="crumb"><Link href="/">Home</Link> / <Link href="/ministries/">Ministries</Link> / {m.name}</div>
        <h1>{m.name}</h1>
        {m.short && <p>{m.short}</p>}
      </div>
    </section>
    <section className="sec"><div className="wrap mdet">
      <div className="rv">
        {m.about ? String(m.about).split(/\n\s*\n/).map((p, i) => <p key={i} className={i ? 'mute' : 'lead'} style={i ? { marginTop: 12 } : null}>{rich(p)}</p>)
          : <p className="lead">{v(study ? 'min.defStudy' : 'min.defMin')}</p>}
        <div className="row" style={{ marginTop: 24 }}><Link className="btn ink" href="/visit/#prayer">{v(study ? 'min.askStudy' : 'min.askMin')}</Link><WaBtn label={v('min.b2')} /></div>
      </div>
      <aside className="mfacts rv">
        <div><span>{v('min.whenL')}</span><b>{m.when || v('min.tbc')}</b></div>
        <div><span>{v('min.whereL')}</span><b>{m.where || (study ? v('min.tba') : `${v('site.venue')}, ${v('site.street')}`)}</b></div>
        {m.leader && <div><span>{v('min.leadL')}</span><b>{m.leader}</b></div>}
        {m.zoom && <a className="btn gold sm" href="#zoom">{v('min.zBtn')}</a>}
      </aside>
    </div></section>
    {m.zoom && <ZoomRequest m={m} />}
    {m.docs && <section className="sec alt"><div className="wrap"><Docs folder={m.id} title={`${m.name}: ${v('min.notesT')}`} empty="min.notesE" /></div></section>}
    {more.length > 0 && <section className={`sec ${m.docs ? '' : 'alt'} tight`}><div className="wrap">
      <div className="head rv"><span className="kick">{v(study ? 'min.alsoK' : 'min.otherK')}</span></div>
      <div className="mgrid">{more.map((x) => <Card key={x.id} m={x} v={v} />)}</div>
    </div></section>}
  </>;
}
