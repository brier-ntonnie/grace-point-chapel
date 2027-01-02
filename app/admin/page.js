'use client';
import { useEffect, useMemo, useState } from 'react';
import { admin, endOf, TRASH_DAYS, ytId, KINDS } from '@/lib/store';
import { BASE, asset } from '@/lib/site';
import { GROUPS, DEF } from '@/lib/texts';
import { NETWORKS } from '@/components/Social';
import { Player } from '@/components/Clips';

const DAY = 86400000;
const TABS = [['start', 'Start here'], ['texts', 'Page text & pictures'], ['ministries', 'Ministries'], ['docs', 'Sermon & study PDFs'], ['events', 'Events'], ['clips', 'Our videos'], ['videos', 'YouTube sermons'], ['photos', 'Photos'], ['slides', 'Hero pictures'], ['archive', 'Archive'], ['trash', 'Trash'], ['history', 'History & undo'], ['settings', 'Settings']];
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date((d || today()) + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };

export default function Admin() {
  const [st, setSt] = useState(null);
  const [db, setDb] = useState(null);
  const [tab, setTab] = useState('start');
  const [msg, setMsg] = useState('');
  const [feed, setFeed] = useState([]);

  const load = async () => { const s = await admin.status().catch((e) => ({ error: e.message })); setSt(s); if (s.loggedIn) { setDb(await admin.all()); admin.youtubeFeed().then(setFeed); } };
  useEffect(() => { document.title = 'Admin | Grace Point Chapel'; load(); }, []);
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 2600); };
  const run = async (fn, m) => { try { setDb(await fn()); if (m) flash(m); } catch (e) { flash('⚠ ' + e.message); } };

  if (!st) return <div className="adm"><p style={{ padding: 40 }}>Loading…</p></div>;
  if (st.error) return <div className="adm"><div className="login"><h2>Admin</h2><p className="err">{st.error}</p></div></div>;
  if (!st.loggedIn) return <Login setup={!st.setup} done={load} />;
  if (!db) return <div className="adm"><p style={{ padding: 40 }}>Loading…</p></div>;

  const count = (k, s = 'live') => (db[k] || []).filter((x) => x.status === s).length;
  const all = KINDS;
  const n = { archive: all.reduce((a, k) => a + count(k, 'archived'), 0), trash: all.reduce((a, k) => a + count(k, 'trashed'), 0) };

  return (
    <div className="adm">
      <div className="bar"><div className="wrap"><b>Grace Point · Admin</b><div className="row">
        <a className="btn line" href={BASE + '/'} target="_blank" rel="noopener" style={{ minHeight: 38 }}>View site</a>
 <button className="btn gold" style={{ minHeight: 38 }} title="Undo the last change" onClick={() => run(() => admin.undo(), 'Last change undone.')}>↶ Undo</button>
        {st.mode === 'live' && <button className="btn line" style={{ minHeight: 38 }} onClick={async () => { await admin.logout(); load(); }}>Log out</button>}
      </div></div></div>
      <div className="wrap">
        {st.mode === 'preview' && <div className="note"><b>Preview mode.</b> This copy of the site has no server, so changes are saved only in this browser. On the live site (Shujaa Host) changes are saved for everyone. <button className="g" onClick={() => { if (confirm('Reset preview data?')) { admin.resetPreview(); load(); } }}>Reset preview</button></div>}
        <div className="atabs" role="tablist">{TABS.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{t}{n[k] ? <span>{n[k]}</span> : null}</button>)}</div>
        {msg && <div className="note" role="status">{msg}</div>}
        {tab === 'start' && <Start db={db} go={setTab} />}
        {tab === 'texts' && <TextsAdmin db={db} run={run} />}
        {tab === 'ministries' && <MinistriesAdmin db={db} run={run} />}
        {tab === 'docs' && <DocsAdmin db={db} run={run} />}
        {tab === 'history' && <History run={run} db={db} />}
        {tab === 'events' && <EventsAdmin db={db} run={run} />}
        {tab === 'clips' && <ClipsAdmin db={db} run={run} />}
        {tab === 'videos' && <VideosAdmin db={db} run={run} feed={feed} mode={st.mode} />}
        {tab === 'photos' && <MediaAdmin kind="photos" db={db} run={run} />}
        {tab === 'slides' && <MediaAdmin kind="slides" db={db} run={run} />}
        {tab === 'archive' && <Bin db={db} run={run} status="archived" />}
        {tab === 'trash' && <Bin db={db} run={run} status="trashed" />}
        {tab === 'settings' && <Settings db={db} run={run} />}
      </div>
    </div>
  );
}

function Login({ setup, done }) {
  const [p, setP] = useState(''); const [p2, setP2] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setErr('');
    if (setup && p.length < 10) return setErr('Use at least 10 characters.');
    if (setup && p !== p2) return setErr('The two passwords do not match.');
    setBusy(true);
    try { setup ? await admin.setup(p) : await admin.login(p); done(); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div className="adm"><form className="login" onSubmit={go}>
      <img src={asset('/img/logo-160.webp')} alt="" />
      <h2 style={{ textAlign: 'center', marginBottom: 6 }}>{setup ? 'Create the admin password' : 'Admin login'}</h2>
      <p className="mute" style={{ textAlign: 'center', fontSize: '.86rem', marginBottom: 18 }}>{setup ? 'This is the first visit. Choose a strong password; only people with it can edit the site.' : 'Grace Point Chapel website'}</p>
      <label>Password<input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete={setup ? 'new-password' : 'current-password'} required /></label>
      {setup && <label style={{ marginTop: 12 }}>Repeat password<input type="password" value={p2} onChange={(e) => setP2(e.target.value)} autoComplete="new-password" required /></label>}
      {err && <p className="err">{err}</p>}
      <button className="btn ink" style={{ width: '100%', marginTop: 18 }} disabled={busy}>{busy ? 'Please wait…' : setup ? 'Save password' : 'Log in'}</button>
    </form></div>
  );
}

function Img({ src }) { return src ? <img src={asset(src)} alt="" loading="lazy" /> : <img alt="" />; }
function Upload({ onDone, label = 'Upload picture' }) {
  const [busy, setBusy] = useState(false);
  return <label className="btn ghost" style={{ cursor: 'pointer', display: 'inline-flex', width: 'auto' }}>{busy ? 'Uploading…' : label}
    <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={async (e) => { const f = e.target.files[0]; if (!f) return; setBusy(true); try { onDone(await admin.upload(f)); } catch (x) { alert(x.message); } setBusy(false); e.target.value = ''; }} />
  </label>;
}
function Acts({ kind, x, run, onEdit }) {
  return <div className="acts">
    {onEdit && <button onClick={() => onEdit(x)}>Edit</button>}
    <button onClick={() => run(() => admin.setStatus(kind, x.id, 'archived'), 'Archived. Find it in the Archive tab.')}>Archive</button>
    <button className="d" onClick={() => run(() => admin.setStatus(kind, x.id, 'trashed'), `Moved to Trash. It will be deleted for good after ${TRASH_DAYS} days.`)}>Delete</button>
  </div>;
}

/* ---------------- events ---------------- */
const blank = () => ({ title: '', desc: '', date: addDays(today(), 7), time: '', location: 'Harry Caddick Community Centre', image: '', keep: 'day', showUntil: '', onExpire: 'past', tag: '' });
function EventsAdmin({ db, run }) {
  const [f, setF] = useState(null);
  const live = (db.events || []).filter((e) => e.status === 'live');
  const now = Date.now();
  const save = async (e) => {
    e.preventDefault();
    const it = { ...f };
    // never hide a post before its own event day
    const until = it.keep === 'day' ? it.date : it.keep === 'custom' ? it.showUntil : addDays(today(), +it.keep);
    it.showUntil = until < it.date ? it.date : until;
    await run(() => admin.save('events', it), 'Event saved.'); setF(null);
  };
  return <>
    {!f && <button className="btn ink" style={{ marginTop: 18 }} onClick={() => setF(blank())}>+ Add event</button>}
    {f && <form className="aform" onSubmit={save}>
      <h3>{f.id ? 'Edit event' : 'New event'}</h3>
      <div className="fgrid">
        <label className="full">Title *<input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} required /></label>
        <label className="full">Description<textarea value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} /></label>
        <label>Date *<input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} required /></label>
        <label>Time<input value={f.time} placeholder="e.g. 6:00 – 8:00 PM" onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
        <label>Place<input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></label>
        <label>Label on picture (optional)<input value={f.tag} placeholder="e.g. Conference" onChange={(e) => setF({ ...f, tag: e.target.value })} /></label>
        <label>How long should this post show?
          <select value={f.keep} onChange={(e) => setF({ ...f, keep: e.target.value })}>
            <option value="day">Until the event day ends</option><option value="7">1 week from today</option><option value="14">2 weeks from today</option><option value="30">1 month from today</option><option value="custom">Until a date I choose</option>
          </select></label>
        {f.keep === 'custom' ? <label>Show until<input type="date" value={f.showUntil} onChange={(e) => setF({ ...f, showUntil: e.target.value })} required /></label> : <span />}
        <label className="full">When the time ends
          <select value={f.onExpire} onChange={(e) => setF({ ...f, onExpire: e.target.value })}>
            <option value="past">Move it to Past events</option><option value="delete">Delete it (kept in Trash for {TRASH_DAYS} days first)</option>
          </select></label>
        <div className="full" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          {f.image && <img src={asset(f.image)} alt="" style={{ width: 140, height: 90, objectFit: 'cover', borderRadius: 10 }} />}
          <Upload label={f.image ? 'Change poster / picture' : 'Add poster / picture'} onDone={(u) => setF({ ...f, image: u })} />
        </div>
      </div>
      <div className="row" style={{ marginTop: 18 }}><button className="btn ink">Save event</button><button type="button" className="btn ghost" onClick={() => setF(null)}>Cancel</button></div>
    </form>}
    <div className="alist">
      {live.length === 0 && <p className="mute">No events yet. The weekly Sunday service is always shown automatically.</p>}
      {live.map((e) => { const ended = endOf(e) < now; return (
        <div key={e.id} className="aitem"><Img src={e.image || '/img/bible-640.webp'} />
          <div><h4>{e.title}{ended ? <span className="badge">Past event</span> : <span className="badge">Showing</span>}</h4>
            <p>{e.date} {e.time} · {ended ? 'Now in Past events' : `Shows until ${e.showUntil || e.date}, then ${e.onExpire === 'delete' ? 'deleted' : 'moved to Past events'}`}</p></div>
          <Acts kind="events" x={e} run={run} onEdit={(x) => setF({ ...blank(), ...x, keep: x.showUntil && x.showUntil !== x.date ? 'custom' : 'day' })} />
        </div>); })}
    </div>
  </>;
}

/* ---------------- videos ---------------- */
function VideosAdmin({ db, run, feed, mode }) {
  const [u, setU] = useState(''); const [t, setT] = useState('');
  const overrides = Object.fromEntries((db.videos || []).map((v) => [v.youtubeId, v]));
  const manual = (db.videos || []).filter((v) => v.source === 'manual' && v.status === 'live');
  const feedLive = feed.filter((v) => !overrides[v.youtubeId] || overrides[v.youtubeId].status === 'live');
  const add = async (e) => { e.preventDefault(); const id = ytId(u); if (!id) return alert('That does not look like a YouTube link.'); await run(() => admin.save('videos', { youtubeId: id, title: t || 'Sermon', source: 'manual', published: new Date().toISOString(), status: 'live' }), 'Video added.'); setU(''); setT(''); };
  const hideFeed = (v, status) => run(() => admin.save('videos', { ...v, id: overrides[v.youtubeId]?.id, source: 'feed', status, trashedAt: status === 'trashed' ? Date.now() : undefined }), status === 'trashed' ? `Removed from the site. In Trash for ${TRASH_DAYS} days.` : 'Archived.');
  return <>
    <div className="note">New sermons uploaded to the YouTube channel appear on the site by themselves{mode === 'live' ? '' : ' on the live site'}. Use this page to add other videos or to hide one.</div>
    <form className="aform" onSubmit={add}><h3>Add a YouTube video</h3><div className="fgrid">
      <label>YouTube link *<input value={u} onChange={(e) => setU(e.target.value)} placeholder="https://youtu.be/…" required /></label>
      <label>Title<input value={t} onChange={(e) => setT(e.target.value)} /></label></div>
      <button className="btn ink" style={{ marginTop: 14 }}>Add video</button></form>
    <div className="alist">
      {manual.map((v) => <div key={v.id} className="aitem"><Img src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`} /><div><h4>{v.title}<span className="badge">Added</span></h4><p>{v.youtubeId}</p></div><Acts kind="videos" x={v} run={run} /></div>)}
      {feedLive.map((v) => <div key={v.youtubeId} className="aitem"><Img src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`} /><div><h4>{v.title}<span className="badge">From YouTube</span></h4><p>{(v.published || '').slice(0, 10)}</p></div>
        <div className="acts"><button onClick={() => hideFeed(v, 'archived')}>Archive</button><button className="d" onClick={() => hideFeed(v, 'trashed')}>Delete</button></div></div>)}
      {mode === 'live' && !feed.length && <p className="mute">The YouTube feed could not be loaded right now. Try again later.</p>}
    </div>
  </>;
}

/* ---------------- photos & hero pictures ---------------- */
function MediaAdmin({ kind, db, run }) {
  const [cap, setCap] = useState('');
  const live = (db[kind] || []).filter((x) => x.status === 'live');
  const slides = kind === 'slides';
  return <>
    <div className="aform"><h3>{slides ? 'Add a hero picture' : 'Add a photo'}</h3>
      <p className="mute" style={{ fontSize: '.86rem', marginBottom: 12 }}>{slides ? 'Wide (landscape) pictures work best. They zoom slowly and change one after another at the top of the home page.' : 'Photos appear in the gallery. Tick “Show on home page” to feature them there.'}</p>
      <div className="row" style={{ alignItems: 'end' }}>
        <label style={{ flex: 1, minWidth: 200 }}>{slides ? 'Description (for screen readers)' : 'Caption'}<input value={cap} onChange={(e) => setCap(e.target.value)} /></label>
        <Upload onDone={(src) => { run(() => admin.save(kind, slides ? { src, alt: cap, status: 'live' } : { src, caption: cap, home: false, status: 'live' }), 'Added.'); setCap(''); }} />
      </div></div>
    <div className="alist">{live.map((x) => (
      <div key={x.id} className="aitem"><Img src={x.src} /><div><h4>{x.caption || x.alt || 'Picture'}{x.home && <span className="badge">On home page</span>}</h4>
        {!slides && <label className="check" style={{ marginTop: 6 }}><input type="checkbox" checked={!!x.home} onChange={(e) => run(() => admin.save(kind, { ...x, home: e.target.checked }))} /> Show on home page</label>}</div>
        <Acts kind={kind} x={x} run={run} /></div>))}
    </div>
  </>;
}

/* ---------------- archive & trash ---------------- */
function Bin({ db, run, status }) {
  const items = KINDS.flatMap((k) => (db[k] || []).filter((x) => x.status === status).map((x) => ({ k, x })));
  const label = { events: 'Event', photos: 'Photo', slides: 'Hero picture', videos: 'YouTube video', clips: 'Our video', ministries: 'Ministry', docs: 'PDF' };
  return <div className="alist">
    <div className="note">{status === 'trashed' ? `Deleted items stay here for ${TRASH_DAYS} days, then they are removed for good.` : 'Archived items are hidden from the website but kept. Restore them any time.'}</div>
    {items.length === 0 && <p className="mute">Nothing here.</p>}
    {items.map(({ k, x }) => {
      const left = x.trashedAt ? Math.max(0, Math.ceil(TRASH_DAYS - (Date.now() - x.trashedAt) / DAY)) : TRASH_DAYS;
      return <div key={k + x.id} className="aitem"><Img src={x.poster || x.image || (x.src && !/\.pdf$|^blob:/.test(x.src) ? x.src : '') || (x.youtubeId && `https://i.ytimg.com/vi/${x.youtubeId}/mqdefault.jpg`)} />
        <div><h4>{x.title || x.name || x.caption || x.alt || 'Item'}<span className="badge">{label[k]}</span>{status === 'trashed' && <span className="badge red">{left} days left</span>}</h4></div>
        <div className="acts"><button onClick={() => run(() => admin.setStatus(k, x.id, 'live'), 'Restored to the website.')}>Restore</button>
          {status === 'archived' ? <button className="d" onClick={() => run(() => admin.setStatus(k, x.id, 'trashed'), 'Moved to Trash.')}>Delete</button>
            : <button className="d" onClick={() => confirm('Delete this for good? This cannot be undone.') && run(() => admin.purge(k, x.id), 'Deleted for good.')}>Delete forever</button>}</div></div>;
    })}
  </div>;
}

function Settings({ db, run }) {
  const [g, setG] = useState(db.settings?.givingUrl || '');
  const start = db.settings?.social || {};
  const [soc, setSoc] = useState(() => Object.fromEntries(NETWORKS.map(([k]) => [k, { on: k === 'youtube' ? start[k]?.on !== false : !!start[k]?.on, url: start[k]?.url || '' }])));
  const save = (e) => {
    e.preventDefault();
    if (g && !/^https:\/\//.test(g)) return alert('The giving link must start with https://');
    for (const [k, x] of Object.entries(soc)) if (x.on && x.url && !/^https:\/\//.test(x.url)) return alert(`The ${k} link must start with https://`);
    run(() => admin.settings({ givingUrl: g, social: soc }), 'Saved. The icons now show at the top and bottom of every page.');
  };
  return <form className="aform" onSubmit={save}>
    <h3>Social media icons</h3>
    <p className="mute" style={{ fontSize: '.86rem', marginBottom: 14 }}>Switch an icon on and paste the page link. It appears at the top of the site, in the menu on phones and in the footer. YouTube uses the channel link from Church details if this box is empty.</p>
    <div style={{ display: 'grid', gap: 10 }}>
      {NETWORKS.map(([k, label, icon]) => <div key={k} style={{ display: 'grid', gridTemplateColumns: '28px 130px 1fr', gap: 12, alignItems: 'center' }}>
        <span style={{ width: 26, height: 26, display: 'inline-flex' }}>{icon}</span>
        <label className="check" style={{ fontSize: '.86rem', color: 'var(--text)' }}><input type="checkbox" checked={soc[k].on} onChange={(e) => setSoc({ ...soc, [k]: { ...soc[k], on: e.target.checked } })} /> {label}</label>
        <input value={soc[k].url} placeholder={k === 'whatsapp' ? 'Leave empty to use the church WhatsApp number' : k === 'youtube' ? 'Uses the channel link if empty' : `https://… ${label} page link`} onChange={(e) => setSoc({ ...soc, [k]: { ...soc[k], url: e.target.value.trim() } })} />
      </div>)}
    </div>
    <h3 style={{ marginTop: 26 }}>Online giving link</h3>
    <p className="mute" style={{ fontSize: '.86rem', marginBottom: 12 }}>When you have an online giving page (for example a Stripe Payment Link), paste it here. A “Give online” button will appear on the Give page. Leave empty to hide it.</p>
    <label>Giving link<input value={g} onChange={(e) => setG(e.target.value.trim())} placeholder="https://…" /></label>
    <button className="btn ink" style={{ marginTop: 18 }}>Save settings</button>
  </form>;
}

/* ---------------- our own videos ---------------- */
function grabPoster(url) {
  // takes a picture from 2 seconds into the video to use as its cover
  return new Promise((res) => {
    const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = url; v.crossOrigin = 'anonymous';
    v.onloadedmetadata = () => { v.currentTime = Math.min(2, (v.duration || 4) / 3); };
    v.onseeked = () => { const c = document.createElement('canvas'); const s = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight)); c.width = v.videoWidth * s; c.height = v.videoHeight * s; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      c.toBlob((b) => res({ blob: b, duration: Math.round(v.duration), wide: v.videoWidth > v.videoHeight }), 'image/jpeg', 0.8); };
    v.onerror = () => res(null);
  });
}
function ClipsAdmin({ db, run }) {
  const live = (db.clips || []).filter((c) => c.status === 'live');
  const [busy, setBusy] = useState(''); const [title, setTitle] = useState(''); const [sub, setSub] = useState(''); const [dl, setDl] = useState(true);
  const [edit, setEdit] = useState(null); const [play, setPlay] = useState(null);
  const add = async (file) => {
    if (!file) return;
    try {
      setBusy('Reading video…');
      const local = URL.createObjectURL(file); const p = await grabPoster(local);
      let poster = ''; if (p?.blob) poster = await admin.upload(new File([p.blob], 'cover.jpg', { type: 'image/jpeg' }));
      setBusy('Uploading… 0%');
      const src = await admin.uploadVideo(file, (x) => setBusy(`Uploading… ${Math.round(x * 100)}%`));
      await run(() => admin.save('clips', { title: title || file.name.replace(/\.\w+$/, ''), sub, src, poster, duration: p?.duration || 0, wide: !!p?.wide, download: dl, status: 'live', published: new Date().toISOString() }), 'Video added.');
      setTitle(''); setSub('');
    } catch (x) { alert(x.message); }
    setBusy('');
  };
  return <>
    <div className="note">Short videos you upload here (sermon highlights, welcome videos, announcements) play on the site with speed, volume and full-screen controls. Choose for each one whether visitors may <b>download</b> it.</div>
    <div className="aform"><h3>Upload a video</h3>
      <div className="fgrid">
        <label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Walking With God · highlight" /></label>
        <label>Small line under the title<input value={sub} onChange={(e) => setSub(e.target.value)} placeholder="e.g. Sermon highlight · Genesis 5" /></label>
        <label className="check full"><input type="checkbox" checked={dl} onChange={(e) => setDl(e.target.checked)} /> Visitors can download this video</label>
      </div>
      <label className="btn ink" style={{ marginTop: 14, display: 'inline-flex', width: 'auto', cursor: busy ? 'wait' : 'pointer' }}>{busy || 'Choose video (MP4)'}
        <input type="file" accept="video/mp4,video/webm" hidden disabled={!!busy} onChange={(e) => { add(e.target.files[0]); e.target.value = ''; }} /></label>
      <p className="mute" style={{ fontSize: '.78rem', marginTop: 10 }}>Tip: export from your editor as MP4 (H.264), 720p or 1080p. Under 100 MB loads fastest.</p>
    </div>
    {edit && <form className="aform" onSubmit={async (e) => { e.preventDefault(); await run(() => admin.save('clips', edit), 'Saved.'); setEdit(null); }}>
      <h3>Edit video</h3><div className="fgrid">
        <label>Title<input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></label>
        <label>Small line<input value={edit.sub || ''} onChange={(e) => setEdit({ ...edit, sub: e.target.value })} /></label>
        <label className="check full"><input type="checkbox" checked={!!edit.wide} onChange={(e) => setEdit({ ...edit, wide: e.target.checked })} /> Landscape video (shows wider)</label>
        <div className="full" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}><img src={asset(edit.poster)} alt="" style={{ width: 90, height: 120, objectFit: 'cover', borderRadius: 8 }} /><Upload label="Change cover picture" onDone={(u) => setEdit({ ...edit, poster: u })} /></div>
      </div>
      <div className="row" style={{ marginTop: 14 }}><button className="btn ink">Save</button><button type="button" className="btn ghost" onClick={() => setEdit(null)}>Cancel</button></div>
    </form>}
    <div className="alist">{live.map((c) => <div key={c.id} className="aitem"><Img src={c.poster} />
      <div><h4>{c.title}{c.download ? <span className="badge">Downloadable</span> : <span className="badge red">No download</span>}</h4><p>{c.sub}{c.duration ? ` · ${Math.floor(c.duration / 60)}:${String(c.duration % 60).padStart(2, '0')}` : ''}</p>
        <label className="check" style={{ marginTop: 6 }}><input type="checkbox" checked={!!c.download} onChange={(e) => run(() => admin.save('clips', { ...c, download: e.target.checked }), e.target.checked ? 'Visitors can now download it.' : 'Download switched off.')} /> Allow download</label></div>
      <div className="acts"><button onClick={() => setPlay(c)}>Play</button><button onClick={() => setEdit(c)}>Edit</button>
        <button onClick={() => run(() => admin.setStatus('clips', c.id, 'archived'), 'Archived.')}>Archive</button>
        <button className="d" onClick={() => run(() => admin.setStatus('clips', c.id, 'trashed'), `Moved to Trash for ${TRASH_DAYS} days.`)}>Delete</button></div></div>)}</div>
    {play && <Player c={play} onClose={() => setPlay(null)} />}
  </>;
}

/* ---------------- every word and picture ---------------- */
const PAGE = { 'Home page': '/', 'About: Our story': '/about/', 'About: Vision & mission': '/about/vision/', 'About: Statement of faith': '/about/faith/', 'About: Doctrines & beliefs': '/about/doctrines/', 'About: Leadership': '/about/leadership/', 'Ministries': '/ministries/', 'Sermons page': '/sermons/', 'Gallery page': '/gallery/', 'Events page': '/events/', 'Give page': '/give/', 'Visit page': '/visit/' };
function TextsAdmin({ db, run }) {
  const [gi, setGi] = useState(0);
  const [q, setQ] = useState('');
  const saved = db.texts && !Array.isArray(db.texts) ? db.texts : {};
  const [draft, setDraft] = useState({});
  const val = (id) => (id in draft ? draft[id] : saved[id] ?? DEF[id]);
  function val0(id) { return String(val(id) ?? ''); }
  const ql = q.trim().toLowerCase();
  const grp = ql ? { page: `Search results for “${q.trim()}”`, items: GROUPS.flatMap((g) => g.items.filter((it) => `${it.label} ${it.type === 'img' ? '' : val0(it.id)}`.toLowerCase().includes(ql)).map((it) => ({ ...it, label: `${g.page.replace(/ \(.*/, '')} · ${it.label}` }))) } : GROUPS[gi];
  const dirty = Object.keys(draft).length;
  const set = (id, v) => setDraft((d) => { const n = { ...d }; if ((saved[id] ?? DEF[id]) === v) delete n[id]; else n[id] = v; return n; });
  const save = async () => {
    const ch = {}; for (const [k, v] of Object.entries(draft)) ch[k] = v === DEF[k] ? null : v;
    await run(() => admin.texts(ch, ql ? 'Edited text' : `Edited ${grp.page.replace(/ \(.*/, '')}`), 'Saved. Open the site to see it.'); setDraft({});
  };
  const pick = (i) => { if (dirty && !confirm('You have unsaved changes on this page. Leave without saving?')) return; setDraft({}); setGi(i); };
  return <>
    <div className="note">Change any wording or picture, then press <b>Save changes</b>. Put words between *stars* to make them gold italic. Made a mistake? Use <b>↶ Undo</b> at the top, or <b>History & undo</b> to go back to any earlier version.</div>
    <input className="asearch" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search any wording, e.g. “Sunday” or “prayer”" aria-label="Search all text" />
    {!ql && <div className="atabs" style={{ paddingTop: 0 }}>{GROUPS.map((g, i) => <button key={g.page} aria-selected={gi === i} onClick={() => pick(i)}>{g.page.replace(/ \(.*/, '')}</button>)}</div>}
    <div className="aform">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}><h3>{grp.page}</h3>{!ql && PAGE[grp.page] && <a className="btn ghost sm" href={BASE + PAGE[grp.page]} target="_blank" rel="noopener">Open this page ↗</a>}</div>
      {ql && grp.items.length === 0 && <p className="mute">Nothing found. Try another word.</p>}
      <div style={{ display: 'grid', gap: 16 }}>
        {grp.items.map((it) => {
          const v = val(it.id); const changed = (saved[it.id] != null && saved[it.id] !== DEF[it.id]) || it.id in draft;
          return <div key={it.id} style={{ display: 'grid', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
              <label htmlFor={it.id} style={{ display: 'block' }}>{it.label}{changed && <span className="badge">Changed</span>}</label>
              {changed && <button type="button" className="g" style={{ fontSize: '.76rem' }} onClick={() => set(it.id, DEF[it.id])}>Use original</button>}
            </div>
            {it.type === 'img' ? <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <img src={asset(v)} alt="" style={{ width: 160, height: 100, objectFit: 'cover', borderRadius: 10, background: '#ddd' }} />
                <Upload label="Change picture" onDone={(u) => set(it.id, u)} />
              </div>
              : it.type === 'long' ? <textarea id={it.id} value={v} onChange={(e) => set(it.id, e.target.value)} rows={Math.min(8, Math.max(3, Math.ceil(v.length / 70)))} />
              : <input id={it.id} value={v} onChange={(e) => set(it.id, e.target.value)} />}
          </div>;
        })}
      </div>
      <div className="row" style={{ marginTop: 20, position: 'sticky', bottom: 0, background: '#fff', padding: '12px 0', borderTop: '1px solid #eee5d6', zIndex: 2 }}>
        <button className="btn ink" disabled={!dirty} onClick={save}>Save changes{dirty ? ` (${dirty})` : ''}</button>
        {dirty > 0 && <button className="btn ghost" onClick={() => setDraft({})}>Discard</button>}
      </div>
    </div>
  </>;
}

/* ---------------- history, undo and reset ---------------- */
function History({ run, db }) {
  const [h, setH] = useState(null);
  const load = () => admin.history().then(setH).catch(() => setH([]));
  useEffect(() => { load(); }, [db]);
  const when = (t) => new Date(t).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return <>
    <div className="note">Every change is saved as a version. <b>Undo</b> steps back one change at a time. <b>Go back</b> puts the site exactly as it was <i>before</i> that change. Going back and resetting are saved here too, so they can be reversed.</div>
    <div className="row" style={{ margin: '6px 0 14px' }}>
      <button className="btn ink" onClick={() => run(() => admin.undo(), 'Last change undone.')}>↶ Undo last change</button>
      <button className="btn ghost" style={{ borderColor: '#e7b4ad', color: '#a2342a' }} onClick={() => { if (prompt('This puts every word, picture and event back to how the site was first built. Type RESET to continue.') === 'RESET') run(() => admin.resetAll(), 'The whole site is back to its original version. (You can still undo this.)'); }}>Reset whole site to original</button>
    </div>
    <div className="alist">
      {!h && <p className="mute">Loading…</p>}
      {h && h.length === 0 && <p className="mute">No changes yet.</p>}
      {h && h.map((x, i) => <div key={x.id} className="aitem" style={{ gridTemplateColumns: '1fr auto' }}>
        <div><h4>{x.label}{i === 0 && <span className="badge">Latest</span>}{x.undone && <span className="badge red">Undone</span>}</h4><p>{when(x.at)}</p></div>
        <div className="acts"><button onClick={() => confirm('Go back to how the site was before this change?') && run(() => admin.restore(x.id), 'Done. The site is back to that version.')}>Go back</button></div>
      </div>)}
    </div>
  </>;
}

/* ---------------- start here: one screen with everything ---------------- */
function Start({ db, go }) {
  const c = (k) => (db[k] || []).filter((x) => x.status === 'live').length;
  const T = [
    ['texts', 'Change words & pictures', 'Every heading, paragraph and picture on every page, including the Statement of faith.', ''],
    ['docs', 'Upload sermon or Bible study notes', 'Add a PDF. Visitors can read it or download it.', `${c('docs')} PDFs`],
    ['ministries', 'Ministries & Bible studies', 'Add, rename, reorder or hide ministries. They appear in the Ministries menu.', `${c('ministries')} showing`],
    ['events', 'Add an event', 'Choose how long it shows, then it moves to Past events or the Trash.', `${c('events')} events`],
    ['clips', 'Upload a short video', 'Highlights and welcome videos, with download on or off.', `${c('clips')} videos`],
    ['photos', 'Photos', 'Pictures for the gallery.', `${c('photos')} photos`],
    ['slides', 'Home page top pictures', 'The pictures that zoom and change at the top of the home page.', `${c('slides')} pictures`],
    ['settings', 'Social media & giving link', 'Switch icons on and paste links.', ''],
    ['history', 'Undo a mistake', 'Go back one step, or to any earlier version of the site.', ''],
  ];
  return <>
    <div className="note"><b>Welcome.</b> Pick what you want to do. Nothing is ever lost: deleted things wait in the Trash for {TRASH_DAYS} days, and <b>↶ Undo</b> (top right) takes back the last change.</div>
    <div className="atiles">{T.map(([k, t, p, n]) => <button key={k} onClick={() => go(k)}><b>{t}</b><span>{p}</span>{n && <em>{n}</em>}</button>)}</div>
  </>;
}

/* ---------------- ministries ---------------- */
const KIND_L = { study: 'Bible study', fellowship: 'Fellowship', ministry: 'Ministry' };
const newMin = () => ({ name: '', kind: 'ministry', when: '', where: '', leader: '', short: '', about: '', image: '/img/bible-1280.webp', docs: false, status: 'live' });
function MinistriesAdmin({ db, run }) {
  const live = (db.ministries || []).filter((m) => m.status === 'live').sort((a, b) => (a.order || 0) - (b.order || 0));
  const [f, setF] = useState(null);
  const move = (i, d) => { const ids = live.map((m) => m.id); const j = i + d; if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; run(() => admin.reorder('ministries', ids), 'Order saved.'); };
  const save = async (e) => { e.preventDefault(); await run(() => admin.save('ministries', f), 'Saved. It shows in the Ministries menu.'); setF(null); };
  return <>
    <div className="note">These appear under <b>Ministries</b> in the menu and on the Ministries page, in this order. <b>Bible study</b> and <b>Fellowship</b> are listed first. Tick “Has a notes folder” to give a page its own PDF folder (upload notes in <b>Sermon & study PDFs</b>).</div>
    {!f && <button className="btn ink" style={{ marginTop: 6 }} onClick={() => setF(newMin())}>+ Add a ministry or Bible study</button>}
    {f && <form className="aform" onSubmit={save}>
      <h3>{f.id ? `Edit: ${f.name}` : 'New ministry'}</h3>
      <div className="fgrid">
        <label>Name *<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required placeholder="e.g. Friday Bible Study" /></label>
        <label>Type<select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value, docs: e.target.value === 'study' ? true : f.docs })}>
          <option value="study">Bible study</option><option value="fellowship">Fellowship</option><option value="ministry">Ministry</option></select></label>
        <label>When it meets<input value={f.when} onChange={(e) => setF({ ...f, when: e.target.value })} placeholder="e.g. Every Friday · 7:00 – 8:30 PM" /></label>
        <label>Where<input value={f.where} onChange={(e) => setF({ ...f, where: e.target.value })} placeholder="e.g. Online on Zoom, or a member’s home" /></label>
        <label>Led by (optional)<input value={f.leader} onChange={(e) => setF({ ...f, leader: e.target.value })} /></label>
        <label>One-line summary (shows on the card)<input value={f.short} onChange={(e) => setF({ ...f, short: e.target.value })} maxLength={300} /></label>
        <label className="full">About (leave a blank line between paragraphs)<textarea rows={6} value={f.about} onChange={(e) => setF({ ...f, about: e.target.value })} /></label>
        <label className="check full"><input type="checkbox" checked={!!f.zoom} onChange={(e) => setF({ ...f, zoom: e.target.checked })} /> Meets on Zoom (show a “Request the Zoom link” form; the link is never shown on the site)</label>
        <label className="check full"><input type="checkbox" checked={!!f.docs} onChange={(e) => setF({ ...f, docs: e.target.checked })} /> Has a notes folder (people can download PDFs on this page)</label>
        <div className="full" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <img src={asset(f.image || '/img/bible-640.webp')} alt="" style={{ width: 150, height: 94, objectFit: 'cover', borderRadius: 10 }} />
          <Upload label="Change picture" onDone={(u) => setF({ ...f, image: u })} />
        </div>
      </div>
      <div className="row" style={{ marginTop: 18 }}><button className="btn ink">Save</button><button type="button" className="btn ghost" onClick={() => setF(null)}>Cancel</button></div>
    </form>}
    <div className="alist">
      {live.map((m, i) => <div key={m.id} className="aitem"><Img src={m.image} />
        <div><h4>{m.name}<span className="badge">{KIND_L[m.kind] || 'Ministry'}</span>{m.docs && <span className="badge">Notes folder</span>}{m.zoom && <span className="badge">Zoom</span>}</h4><p>{m.when || 'No meeting time yet'}{m.where ? ` · ${m.where}` : ''}</p></div>
        <div className="acts">
          <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button><button onClick={() => move(i, 1)} disabled={i === live.length - 1} aria-label="Move down">↓</button>
          <a href={`${BASE}/ministry/?m=${encodeURIComponent(m.id)}`} target="_blank" rel="noopener">View</a>
          <button onClick={() => setF({ ...newMin(), ...m })}>Edit</button>
          <button onClick={() => run(() => admin.setStatus('ministries', m.id, 'archived'), 'Hidden from the site. Find it in the Archive tab.')}>Hide</button>
          <button className="d" onClick={() => run(() => admin.setStatus('ministries', m.id, 'trashed'), `Moved to Trash for ${TRASH_DAYS} days.`)}>Delete</button>
        </div></div>)}
    </div>
  </>;
}

/* ---------------- PDFs: sermon notes and Bible study notes ---------------- */
function DocsAdmin({ db, run }) {
  const folders = [['sermons', 'Sermons page'], ...(db.ministries || []).filter((m) => m.status === 'live' && m.docs).map((m) => [m.id, m.name])];
  const fname = Object.fromEntries(folders);
  const pastor = db.texts?.['site.pastor'] ? `${db.texts['site.pastorTitle'] || DEF['site.pastorTitle']} ${db.texts['site.pastor']}` : `${DEF['site.pastorTitle']} ${DEF['site.pastor']}`;
  const blankD = () => ({ title: '', folder: 'sermons', date: today(), scripture: '', by: pastor, note: '' });
  const [f, setF] = useState(blankD); const [file, setFile] = useState(null); const [busy, setBusy] = useState(''); const [edit, setEdit] = useState(null); const [show, setShow] = useState('');
  const live = (db.docs || []).filter((d) => d.status === 'live' && (!show || d.folder === show)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const add = async (e) => {
    e.preventDefault(); if (!file) return alert('Choose a PDF first.');
    try {
      setBusy('Uploading… 0%');
      const up = await admin.uploadPdf(file, (x) => setBusy(`Uploading… ${Math.round(x * 100)}%`));
      await run(() => admin.save('docs', { ...f, title: f.title || file.name.replace(/\.pdf$/i, ''), src: up.url, size: up.size, status: 'live' }), `Added to ${fname[f.folder]}.`);
      setF({ ...blankD(), folder: f.folder }); setFile(null);
    } catch (x) { alert(x.message); }
    setBusy('');
  };
  const fields = (x, set) => <>
    <label>Title *<input value={x.title} onChange={(e) => set({ ...x, title: e.target.value })} placeholder="e.g. Noah Against the Odds" /></label>
    <label>Put it in<select value={x.folder} onChange={(e) => set({ ...x, folder: e.target.value })}>{folders.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
    <label>Date<input type="date" value={x.date} onChange={(e) => set({ ...x, date: e.target.value })} /></label>
    <label>Bible passage<input value={x.scripture} onChange={(e) => set({ ...x, scripture: e.target.value })} placeholder="e.g. Genesis 6:9–14" /></label>
    <label>Preached / led by<input value={x.by} onChange={(e) => set({ ...x, by: e.target.value })} /></label>
    <label>Short note (optional)<input value={x.note} onChange={(e) => set({ ...x, note: e.target.value })} maxLength={400} /></label>
  </>;
  return <>
    <div className="note">PDFs in <b>Sermons page</b> show on the Sermons page. PDFs for a Bible study show on that study’s own page. Visitors can <b>read</b> them in the browser or <b>download</b> them. To add another folder, open <b>Ministries</b> and tick “Has a notes folder”.</div>
    <form className="aform" onSubmit={add}><h3>Upload a PDF</h3>
      <div className="fgrid">{fields(f, setF)}</div>
      <div className="row" style={{ marginTop: 16, alignItems: 'center' }}>
        <label className="btn ghost" style={{ cursor: 'pointer', display: 'inline-flex', width: 'auto' }}>{file ? '📄 ' + file.name : 'Choose PDF'}
          <input type="file" accept="application/pdf,.pdf" hidden onChange={(e) => { const x = e.target.files[0]; if (x) { setFile(x); if (!f.title) setF({ ...f, title: x.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim() }); } e.target.value = ''; }} /></label>
        <button className="btn ink" disabled={!!busy || !file}>{busy || 'Upload'}</button>
      </div>
    </form>
    {edit && <form className="aform" onSubmit={async (e) => { e.preventDefault(); await run(() => admin.save('docs', edit), 'Saved.'); setEdit(null); }}>
      <h3>Edit PDF details</h3><div className="fgrid">{fields(edit, setEdit)}</div>
      <div className="row" style={{ marginTop: 14 }}><button className="btn ink">Save</button><button type="button" className="btn ghost" onClick={() => setEdit(null)}>Cancel</button></div>
    </form>}
    <div className="atabs" style={{ paddingTop: 12 }}><button aria-selected={!show} onClick={() => setShow('')}>All</button>{folders.map(([k, t]) => <button key={k} aria-selected={show === k} onClick={() => setShow(k)}>{t}</button>)}</div>
    <div className="alist">
      {live.length === 0 && <p className="mute">No PDFs here yet.</p>}
      {live.map((d) => <div key={d.id} className="aitem"><div className="pdfi">PDF</div>
        <div><h4>{d.title}<span className="badge">{fname[d.folder] || 'Folder hidden'}</span></h4><p>{[d.date, d.scripture, d.by].filter(Boolean).join(' · ')}</p></div>
        <div className="acts"><a href={asset(d.src)} target="_blank" rel="noopener">Open</a><button onClick={() => setEdit({ ...blankD(), ...d })}>Edit</button>
          <button onClick={() => run(() => admin.setStatus('docs', d.id, 'archived'), 'Archived.')}>Archive</button>
          <button className="d" onClick={() => run(() => admin.setStatus('docs', d.id, 'trashed'), `Moved to Trash for ${TRASH_DAYS} days.`)}>Delete</button></div></div>)}
    </div>
  </>;
}
