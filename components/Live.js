'use client';
// Client pieces that read live content: countdown, events, videos, photos.
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { SITE, asset, BASE } from '@/lib/site';
import { getPublic, getVideos } from '@/lib/store';
import { Ico } from './Icons';
import { useTexts, T } from './Edit';

/* ---------------- next service countdown (London time) ---------------- */
function nextService(now = new Date()) {
  // find next Sunday 13:30 Europe/London; service runs until 16:30
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, weekday: 'short' });
  const parts = Object.fromEntries(fmt.formatToParts(now).map((p) => [p.type, p.value]));
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  const mins = +parts.hour * 60 + +parts.minute + +parts.second / 60;
  if (dow === 0 && mins >= 810 && mins < 990) return { live: true };
  let days = (7 - dow) % 7; if (days === 0 && mins >= 990) days = 7;
  const diffMin = days * 1440 + 810 - mins;
  return { live: false, ms: diffMin * 60000 };
}
export function ServiceStrip() {
  const v = useTexts();
  const [s, setS] = useState(null);
  useEffect(() => { const f = () => setS(nextService()); f(); const t = setInterval(f, 1000); return () => clearInterval(t); }, []);
  let cd = null;
  if (s && !s.live) {
    const t = Math.max(0, s.ms / 1000); const d = Math.floor(t / 86400), h = Math.floor(t / 3600) % 24, m = Math.floor(t / 60) % 60, sec = Math.floor(t % 60);
    cd = <span className="cd" aria-label={`${d} days ${h} hours ${m} minutes`}>{[[d, 'd'], [h, 'h'], [m, 'm'], [sec, 's']].map(([v, u]) => <span key={u}>{String(v).padStart(2, '0')}<small>{u}</small></span>)}</span>;
  }
  return (
    <div className="strip"><div className="wrap">
      <span><b>{s?.live ? v('live.now') : v('live.next')}</b> {s?.live ? <a href={v('site.youtube')} target="_blank" rel="noopener">{v('live.watch')}</a> : <>{v('site.day')} · {v('site.time')}</>}</span>
      {cd}
      <Link href="/visit/">{v('live.dirs')}</Link>
    </div></div>
  );
}

/* ---------------- events ---------------- */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function fmtDate(d) { if (!d) return ''; const x = new Date(d + 'T12:00:00'); return x.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
export function EventCard({ e, past }) {
  const d = e.date ? new Date(e.date + 'T12:00:00') : null;
  return (
    <article className={`card ev${past ? ' past' : ''}`}>
      <div className="im">
        <img src={asset(e.image || '/img/bible-640.webp')} alt="" loading="lazy" decoding="async" />
        {d && <div className="date"><b>{d.getDate()}</b><small>{MON[d.getMonth()]}</small></div>}
        {e.tag ? <span className="pill">{e.tag}</span> : past ? <span className="pill"><T id="ev.pastTag" /></span> : null}
      </div>
      <div className="bd">
        <h3>{e.title}</h3>
        {e.desc && <p>{e.desc}</p>}
        {e.date && <div className="meta"><Ico.cal />{fmtDate(e.date)}</div>}
        {e.time && <div className="meta"><Ico.clock />{e.time}</div>}
        {e.location && <div className="meta"><Ico.pin />{e.location}</div>}
      </div>
    </article>
  );
}
export function Events({ limit, showPast = false, withSunday = true }) {
  const v = useTexts();
  const SUNDAY = { id: 'sunday', title: v('ev.sunT'), desc: v('ev.sunD'), time: v('site.time'), location: v('site.venue'), image: v('img.sunday'), tag: 'Every ' + v('site.day') };
  const [d, setD] = useState(null);
  useEffect(() => { getPublic().then(setD); }, []);
  const up = d ? d.upcoming : [];
  const list = [...(withSunday ? [SUNDAY] : []), ...up].slice(0, limit || 99);
  return (
    <>
      <div className="grid g3">
        {list.map((e) => <EventCard key={e.id} e={e} />)}
        {d && up.length === 0 && <div className="empty evempty"><Ico.cal /><p>{v('ev.empty')}</p><a className="g" href={v('site.youtube')} target="_blank" rel="noopener">{v('ev.follow')}</a></div>}
      </div>
      {showPast && d && d.past.length > 0 && (
        <div style={{ marginTop: 'clamp(40px,6vw,70px)' }}>
          <div className="head"><span className="kick">{v('ev.pastK')}</span><h2>{v('ev.pastT')}</h2></div>
          <div className="grid g3">{d.past.map((e) => <EventCard key={e.id} e={e} past />)}</div>
        </div>
      )}
    </>
  );
}

/* ---------------- videos (YouTube) ---------------- */
function ago(iso) {
  if (!iso) return '';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  const u = [[31536000, 'year'], [2592000, 'month'], [604800, 'week'], [86400, 'day'], [3600, 'hour'], [60, 'minute']];
  for (const [n, w] of u) if (s >= n) { const k = Math.floor(s / n); return `${k} ${w}${k > 1 ? 's' : ''} ago`; }
  return 'just now';
}
const embed = (id, preview) => `https://www.youtube-nocookie.com/embed/${id}?${preview ? 'autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist=' + id + '&' : 'autoplay=1&'}rel=0&modestbranding=1`;

function VideoCard({ v, onOpen, active, setActive }) {
  const timer = useRef(0);
  const el = useRef(null);
  const playing = active === v.youtubeId;
  // desktop: hover to preview (after a short pause so passing the mouse over doesn't load videos)
  const enter = () => { if (!matchMedia('(hover:hover)').matches) return; clearTimeout(timer.current); timer.current = setTimeout(() => setActive(v.youtubeId), 450); };
  const leave = () => { clearTimeout(timer.current); if (playing) setActive(null); };
  return (
    <article ref={el} data-yt={v.youtubeId} className="vcard" tabIndex={0} onMouseEnter={enter} onMouseLeave={leave}
      onClick={() => onOpen(v)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen(v))} aria-label={`Play ${v.title}`}>
      <div className={`vthumb${playing ? ' playing' : ''}`}>
        <img src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" />
        {playing && <iframe src={embed(v.youtubeId, true)} title="" allow="autoplay; encrypted-media" tabIndex={-1} />}
        <div className="play"><i><Ico.tri /></i></div>
        <span className="muted">Preview · muted</span><span className="bar" />
      </div>
      <div className="vinfo">
        <img src={asset("/img/logo-96.webp")} alt="" loading="lazy" />
        <div><h3>{v.title}</h3><p>Grace Point Chapel{v.published ? ' · ' + ago(v.published) : ''}</p></div>
      </div>
    </article>
  );
}

export function Videos({ limit, dark, hideEmpty }) {
  const v = useTexts();
  const [d, setD] = useState(null);
  const [open, setOpen] = useState(null);
  const [active, setActive] = useState(null);
  const box = useRef(null);
  useEffect(() => { getVideos().then(setD); }, []);
  // phones: like the YouTube app, the card in the middle of the screen plays a muted preview
  useEffect(() => {
    if (!d || !box.current || matchMedia('(hover:hover)').matches) return;
    if (navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''))) return;
    const vis = new Map(); let t;
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => vis.set(e.target.dataset.yt, e.intersectionRatio));
      clearTimeout(t);
      t = setTimeout(() => { let best = null, r = 0.75; vis.forEach((v, k) => { if (v > r) { r = v; best = k; } }); setActive(best); }, 900);
    }, { threshold: [0, 0.5, 0.75, 0.9, 1] });
    box.current.querySelectorAll('[data-yt]').forEach((n) => io.observe(n));
    return () => { io.disconnect(); clearTimeout(t); };
  }, [d]);
  useEffect(() => { const k = (e) => e.key === 'Escape' && setOpen(null); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);

  const list = useMemo(() => (d ? d.videos.slice(0, limit || 999) : []), [d, limit]);
  if (!d) return <div className="vgrid">{Array.from({ length: Math.min(limit || 6, 6) }).map((_, i) => <div key={i}><div className="vthumb" style={{ background: dark ? '#17140f' : '#e7dfcf' }} /></div>)}</div>;
  if (!list.length && hideEmpty) return null;
  if (!list.length) return (
    <div>
      <div className="playlist"><iframe loading="lazy" src={`https://www.youtube-nocookie.com/embed/videoseries?list=UU${SITE.channelId.slice(2)}&rel=0`} title="Grace Point Chapel sermons on YouTube" allow="encrypted-media; picture-in-picture" allowFullScreen /></div>
      <p className="mute" style={{ marginTop: 12, fontSize: '.85rem' }}>All our sermons are on <a className="g" href={v('site.youtube')} target="_blank" rel="noopener">our YouTube channel</a>.</p>
    </div>
  );
  return (
    <>
      <div className="vgrid" ref={box}>{list.map((v) => <VideoCard key={v.youtubeId} v={v} onOpen={setOpen} active={active} setActive={setActive} />)}</div>
      {open && (
        <div className="vmodal" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)}>
          <button className="x" aria-label="Close video">×</button>
          <div className="box" onClick={(e) => e.stopPropagation()}>
            <div className="fr"><iframe src={embed(open.youtubeId, false)} title={open.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /></div>
            <h3>{open.title}</h3>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------------- photos ---------------- */
export function Photos({ home, mosaic }) {
  const [d, setD] = useState(null);
  const [lb, setLb] = useState(null);
  useEffect(() => { getPublic().then(setD); }, []);
  useEffect(() => { const k = (e) => e.key === 'Escape' && setLb(null); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  if (!d) return null;
  const list = d.photos.filter((p) => !home || p.home).slice(0, mosaic ? 5 : 999);
  if (!list.length) return <p className="empty">{v('gal.noPhotos')}</p>;
  const box = lb && <div className="lightbox" onClick={() => setLb(null)} role="dialog" aria-modal="true"><img src={asset(lb.src)} alt={lb.caption || ''} />{lb.caption && <p>{lb.caption}</p>}</div>;
  if (mosaic) return <><div className="mosaic">{list.map((p) => <a key={p.id} href="#" onClick={(e) => { e.preventDefault(); setLb(p); }}><img src={asset(p.src)} alt={p.caption || ''} loading="lazy" decoding="async" />{p.caption && <span>{p.caption}</span>}</a>)}</div>{box}</>;
  return <><div className="pgrid">{list.map((p) => <figure key={p.id} onClick={() => setLb(p)}><img src={asset(p.src)} alt={p.caption || ''} loading="lazy" decoding="async" />{p.caption && <figcaption>{p.caption}</figcaption>}</figure>)}</div>{box}</>;
}

export function GiveButton() {
  const [u, setU] = useState('');
  useEffect(() => { getPublic().then((d) => setU(d.settings?.givingUrl || '')); }, []);
  if (!u) return null;
  return <a className="btn gold" href={u} target="_blank" rel="noopener"><Ico.give />Give online</a>;
}
