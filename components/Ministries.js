'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { asset } from '@/lib/site';
import { T, P, useTexts, rich } from './Edit';
import { useMinistries, usePub, minHref, isStudy } from './Data';
import { Docs } from './Docs';
import { WaBtn } from './Info';

function Card({ m, v }) {
  return <Link href={minHref(m)} className="mcard rv">
    <div className="mimg"><img src={asset(m.image || '/img/bible-640.webp')} alt="" loading="lazy" decoding="async" /></div>
    <div className="mtx"><h3>{m.name}</h3><small>{m.when || v('min.tbc')}</small>{m.short && <p>{m.short}</p>}<i>Learn more →</i></div>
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
    <div className="row" style={{ justifyContent: 'center', marginTop: 22 }}><Link className="btn gold" href="/visit/#prayer">Send us a message</Link><WaBtn className="btn line" label="WhatsApp us" /></div>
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
          : <p className="lead">{study ? 'Join us as we open the Scriptures together, pray and encourage one another.' : 'More about this ministry will be shared here soon.'}</p>}
        <div className="row" style={{ marginTop: 24 }}><Link className="btn ink" href="/visit/#prayer">Ask about {study ? 'joining' : 'serving'}</Link><WaBtn label="WhatsApp us" /></div>
      </div>
      <aside className="mfacts rv">
        <div><span>When</span><b>{m.when || v('min.tbc')}</b></div>
        <div><span>Where</span><b>{m.where || (study ? 'To be announced' : `${v('site.venue')}, ${v('site.street')}`)}</b></div>
        {m.leader && <div><span>Led by</span><b>{m.leader}</b></div>}
      </aside>
    </div></section>
    {m.docs && <section className="sec alt"><div className="wrap"><Docs folder={m.id} title={`${m.name}: ${v('min.notesT')}`} empty="min.notesE" /></div></section>}
    {more.length > 0 && <section className={`sec ${m.docs ? '' : 'alt'} tight`}><div className="wrap">
      <div className="head rv"><span className="kick">{study ? 'Also meeting' : 'Other ministries'}</span></div>
      <div className="mgrid">{more.map((x) => <Card key={x.id} m={x} v={v} />)}</div>
    </div></section>}
  </>;
}
