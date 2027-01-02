'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { asset } from '@/lib/site';
import SEED from '@/lib/seed.json';
import { getPublic } from '@/lib/store';
import { Ico } from './Icons';
import { useTexts } from './Edit';

const DUR = 7000; // each image zooms for 7s, the next one fades in over the last 1.6s

function srcSet(src) {
  if (!/-1920\.webp$/.test(src)) return undefined;
  const b = asset(src.replace(/-1920\.webp$/, ''));
  return `${b}-640.webp 640w, ${b}-1280.webp 1280w, ${b}-1920.webp 1920w`;
}

export default function Hero() {
  const v = useTexts();
  const [slides, setSlides] = useState(SEED.slides.filter((s) => s.status === 'live'));
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [ready, setReady] = useState(1); // how many images are allowed to load (first loads at once, rest lazily)

  useEffect(() => { getPublic().then((d) => { if (d.slides && d.slides.length) setSlides(d.slides); }); }, []);
  useEffect(() => { const t = setTimeout(() => setReady(99), 1200); return () => clearTimeout(t); }, []);
  useEffect(() => {
    if (slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => { setPrev(i); setI((i + 1) % slides.length); }, DUR - 1600);
    return () => clearTimeout(t);
  }, [i, slides.length]);

  const go = (n) => { setPrev(i); setI(n); };

  return (
    <section className="hero" style={{ '--dur': DUR + 'ms' }} aria-label="Welcome">
      <div className="slides" aria-hidden="true">
        {slides.map((s, n) => (
          <div key={s.id + n} className={`slide${n === i ? ' on' : ''}${n === prev ? ' off' : ''}`}>
            {n < ready || n === i ? (
              <img src={asset(s.src.replace(/-1920\.webp$/, '-1280.webp'))} srcSet={srcSet(s.src)} sizes="100vw" alt=""
                fetchPriority={n === 0 ? 'high' : 'low'} loading={n === 0 ? 'eager' : 'lazy'} decoding="async" />
            ) : null}
          </div>
        ))}
      </div>
      <div className="wrap"><div className="hgrid">
        <div>
          <h1><small>{v('home.welcome')}</small>Grace Point <em>Chapel</em></h1>
          <div className="reformed">{v('site.tagline')}</div>
          <Typed key={v('site.verse')} text={v('site.verse')} cite={v('site.verseRef')} />
          {slides.length > 1 && (
            <div className="hdots">
              {slides.map((s, n) => <button key={n} className={n === i ? 'on' : ''} aria-label={`Show picture ${n + 1}`} onClick={() => go(n)}><i key={n === i ? i + '-' + prev : 'x'} /></button>)}
            </div>
          )}
        </div>
        <div className="tiles">
          <Link className="tile solid" href="/visit/"><Ico.pin /><b>{v('hero.t1')}</b><small>{v('site.day')} {v('site.time').split(/\s*[–-]\s*/)[0]}</small></Link>
          <Link className="tile" href="/sermons/"><Ico.play /><b>{v('hero.t2')}</b><small>{v('hero.t2s')}</small></Link>
          <Link className="tile" href="/give/"><Ico.give /><b>{v('hero.t3')}</b><small>{v('hero.t3s')}</small></Link>
          <Link className="tile" href="/visit/#prayer"><Ico.pray /><b>{v('hero.t4')}</b><small>{v('hero.t4s')}</small></Link>
        </div>
      </div></div>
    </section>
  );
}

/* Ink-reveal typewriter: each letter appears from a gold blur and settles into ivory,
   "LORD" is set in gold small capitals as in printed Bibles, then the reference draws in. */
function Typed({ text, cite }) {
  const [n, setN] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(text.length); return; }
    let k = 0, t;
    const step = () => {
      k++; setN(k);
      if (k < text.length) {
        const c = text[k - 1];
        t = setTimeout(step, c === ',' || c === ':' ? 340 : c === ' ' ? 70 : 38 + Math.random() * 34);
      }
    };
    t = setTimeout(step, 700);
    return () => clearTimeout(t);
  }, [text]);
  const done = n >= text.length;
  const lord = text.indexOf('LORD');
  const parts = [];
  for (let k = 0; k < n; k++) {
    if (k === lord) { parts.push(<span key="l" className="sc">{text.slice(lord, Math.min(n, lord + 4)).split('').map((c, j) => <span key={j} className="ch">{c.toLowerCase()}</span>)}</span>); k = Math.min(n, lord + 4) - 1; continue; }
    parts.push(<span key={k} className="ch">{text[k]}</span>);
  }
  return (
    <p ref={ref} className={`verse${done ? ' done' : ''}`} aria-label={`${text} ${cite}`}>
      <span aria-hidden="true">“{parts}{done ? '”' : ''}<span className="caret" />{<span className="ref">{cite}</span>}</span>
    </p>
  );
}
