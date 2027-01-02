'use client';
import { useEffect, useState } from 'react';
import { Photos } from '@/components/Live';
import { Clips } from '@/components/Clips';
import { useTexts } from '@/components/Edit';
export default function GalleryTabs() {
  const v = useTexts();
  const [t, setT] = useState('videos');
  useEffect(() => { if (new URLSearchParams(location.search).get('tab') === 'photos') setT('photos'); }, []);
  const pick = (x) => { setT(x); history.replaceState(null, '', x === 'photos' ? '?tab=photos' : location.pathname); };
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={t === 'videos'} onClick={() => pick('videos')}>{v('gal.tab1')}</button>
          <button role="tab" aria-selected={t === 'photos'} onClick={() => pick('photos')}>{v('gal.tab2')}</button>
        </div>
        <a className="btn line" href={v('site.youtube') + '?sub_confirmation=1'} target="_blank" rel="noopener" style={{ marginBottom: 28 }}>{v('gal.subBtn')}</a>
      </div>
      {t === 'videos' ? <Clips dark /> : <Photos />}
    </>
  );
}
