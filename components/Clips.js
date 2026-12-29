'use client';
// Our own uploaded videos (sermon highlights, welcome video…). Smooth player with speed, volume,
// full screen and an optional download button the admin can switch off per video.
import { useEffect, useRef, useState } from 'react';
import { getPublic } from '@/lib/store';
import { asset } from '@/lib/site';
import { Ico } from './Icons';

const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, '0')}`; };
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function Clips({ limit, dark }) {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const [hover, setHover] = useState(null);
  const timer = useRef(0);
  useEffect(() => { getPublic().then((d) => setList((d.clips || []).slice(0, limit || 99))); }, [limit]);
  if (!list) return <div className="cgrid">{[0, 1, 2, 3].slice(0, limit || 4).map((i) => <div key={i} className="clip"><div className="cthumb" style={{ background: dark ? '#17140f' : '#e7dfcf' }} /></div>)}</div>;
  if (!list.length) return null;
  const enter = (c) => { if (!matchMedia('(hover:hover)').matches) return; clearTimeout(timer.current); timer.current = setTimeout(() => setHover(c.id), 350); };
  const leave = () => { clearTimeout(timer.current); setHover(null); };
  return (
    <>
      <div className="cgrid">
        {list.map((c) => (
          <article key={c.id} className={`clip ${c.wide ? 'wide' : ''}`} tabIndex={0} aria-label={`Play ${c.title}`}
            onMouseEnter={() => enter(c)} onMouseLeave={leave} onClick={() => setOpen(c)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(c))}>
            <div className="cthumb">
              <img src={asset(c.poster)} alt="" loading="lazy" decoding="async" />
              {hover === c.id && <video src={asset(c.src)} muted autoPlay playsInline loop preload="auto" onContextMenu={(e) => !c.download && e.preventDefault()} />}
              <div className="play"><i><Ico.tri /></i></div>
              {c.duration ? <span className="dur">{fmt(c.duration)}</span> : null}
            </div>
            <div className="cinfo"><h3>{c.title}</h3>{c.sub && <p>{c.sub}</p>}</div>
          </article>
        ))}
      </div>
      {open && <Player c={open} onClose={() => setOpen(null)} />}
    </>
  );
}

export function Player({ c, onClose }) {
  const v = useRef(null);
  const box = useRef(null);
  const [st, setSt] = useState({ t: 0, d: c.duration || 0, playing: false, vol: 1, muted: false, rate: 1, buf: 0, wait: true });
  const [menu, setMenu] = useState(false);
  const [idle, setIdle] = useState(false);
  const idleT = useRef(0);
  const set = (o) => setSt((s) => ({ ...s, ...o }));
  useEffect(() => {
    const el = v.current; if (!el) return;
    try { const saved = JSON.parse(localStorage.getItem('gpc-player') || '{}'); if (saved.vol != null) { el.volume = saved.vol; } if (saved.rate) el.playbackRate = saved.rate; } catch {}
    el.play().catch(() => {});
    const k = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); el.paused ? el.play() : el.pause(); }
      if (e.key === 'ArrowRight') el.currentTime += 5;
      if (e.key === 'ArrowLeft') el.currentTime -= 5;
      if (e.key === 'ArrowUp') { e.preventDefault(); el.volume = Math.min(1, el.volume + 0.1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); el.volume = Math.max(0, el.volume - 0.1); }
      if (e.key === 'm') el.muted = !el.muted;
      if (e.key === 'f') full();
    };
    addEventListener('keydown', k); document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, []);
  const save = (o) => { try { localStorage.setItem('gpc-player', JSON.stringify({ vol: v.current.volume, rate: v.current.playbackRate, ...o })); } catch {} };
  const full = () => { const b = box.current; if (!document.fullscreenElement) (b.requestFullscreen || b.webkitRequestFullscreen || (() => v.current.webkitEnterFullscreen?.())).call(b); else document.exitFullscreen(); };
  const poke = () => { setIdle(false); clearTimeout(idleT.current); idleT.current = setTimeout(() => setIdle(true), 2600); };
  const seek = (e) => { const r = e.currentTarget.getBoundingClientRect(); const x = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width; v.current.currentTime = Math.max(0, Math.min(1, x)) * (st.d || 0); };
  const toggle = () => (v.current.paused ? v.current.play() : v.current.pause());
  const pct = st.d ? (st.t / st.d) * 100 : 0;
  return (
    <div className="vmodal" role="dialog" aria-modal="true" aria-label={c.title} onClick={onClose}>
      <button className="x" aria-label="Close video">×</button>
      <div className={`pbox ${c.wide ? 'wide' : 'tall'}${idle && st.playing ? ' idle' : ''}`} ref={box} onClick={(e) => e.stopPropagation()} onMouseMove={poke} onTouchStart={poke}>
        <video ref={v} src={asset(c.src)} poster={asset(c.poster)} playsInline preload="auto"
          controlsList={c.download ? undefined : 'nodownload noplaybackrate'} disablePictureInPicture={!c.download}
          onContextMenu={(e) => !c.download && e.preventDefault()} onClick={toggle} onDoubleClick={full}
          onLoadedMetadata={(e) => set({ d: e.target.duration, vol: e.target.volume, rate: e.target.playbackRate })}
          onTimeUpdate={(e) => set({ t: e.target.currentTime })}
          onProgress={(e) => { const b = e.target.buffered; if (b.length) set({ buf: b.end(b.length - 1) }); }}
          onPlay={() => { set({ playing: true }); poke(); }} onPause={() => set({ playing: false })}
          onWaiting={() => set({ wait: true })} onPlaying={() => set({ wait: false })} onCanPlay={() => set({ wait: false })}
          onVolumeChange={(e) => { set({ vol: e.target.volume, muted: e.target.muted }); save({}); }}
          onRateChange={(e) => { set({ rate: e.target.playbackRate }); save({}); }} />
        {st.wait && <div className="spin" aria-hidden="true" />}
        {!st.playing && !st.wait && <button className="bigplay" onClick={toggle} aria-label="Play"><Ico.tri /></button>}
        <div className="pctl">
          <div className="pbar" onClick={seek} onTouchMove={seek} role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(st.d)} aria-valuenow={Math.round(st.t)} tabIndex={0}>
            <i className="b" style={{ width: (st.d ? (st.buf / st.d) * 100 : 0) + '%' }} /><i className="p" style={{ width: pct + '%' }} /><i className="h" style={{ left: pct + '%' }} />
          </div>
          <div className="prow">
            <button onClick={toggle} aria-label={st.playing ? 'Pause' : 'Play'}>{st.playing ? <svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg> : <Ico.tri />}</button>
            <button onClick={() => (v.current.currentTime -= 10)} aria-label="Back 10 seconds" className="tx">−10</button>
            <button onClick={() => (v.current.currentTime += 10)} aria-label="Forward 10 seconds" className="tx">+10</button>
            <div className="vol">
              <button onClick={() => (v.current.muted = !v.current.muted)} aria-label={st.muted ? 'Unmute' : 'Mute'}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />{st.muted || st.vol === 0 ? <path d="M16 9l5 6M21 9l-5 6" /> : <><path d="M16 9a4 4 0 0 1 0 6" />{st.vol > 0.5 && <path d="M18.5 6.5a8 8 0 0 1 0 11" />}</>}</svg>
              </button>
              <input type="range" min="0" max="1" step="0.02" value={st.muted ? 0 : st.vol} aria-label="Volume" onChange={(e) => { v.current.volume = +e.target.value; v.current.muted = +e.target.value === 0; }} />
            </div>
            <span className="time">{fmt(st.t)} / {fmt(st.d)}</span>
            <span style={{ flex: 1 }} />
            <div className="spd">
              <button onClick={() => setMenu(!menu)} aria-label="Playback speed" aria-expanded={menu} className="tx">{st.rate}×</button>
              {menu && <div className="smenu">{SPEEDS.map((r) => <button key={r} aria-pressed={st.rate === r} onClick={() => { v.current.playbackRate = r; setMenu(false); }}>{r === 1 ? 'Normal' : r + '×'}</button>)}</div>}
            </div>
            {c.download && <a href={asset(c.src)} download={(c.title || 'video').replace(/[^\w\- ]+/g, '') + '.mp4'} aria-label="Download video" className="dl" onClick={(e) => e.stopPropagation()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg></a>}
            <button onClick={full} aria-label="Full screen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg></button>
          </div>
        </div>
      </div>
      <h3 className="ptitle" onClick={(e) => e.stopPropagation()}>{c.title}</h3>
    </div>
  );
}
