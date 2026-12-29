'use client';
import { useEffect, useState } from 'react';
import { Videos, Photos } from '@/components/Live';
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
          <button role="tab" aria-selected={t === 'videos'} onClick={() => pick('videos')}>Sermons</button>
          <button role="tab" aria-selected={t === 'photos'} onClick={() => pick('photos')}>Photos</button>
        </div>
        <a className="btn line" href={v('site.youtube') + '?sub_confirmation=1'} target="_blank" rel="noopener" style={{ marginBottom: 28 }}>Subscribe on YouTube</a>
      </div>
      {t === 'videos' ? <>
        <div className="sublab"><h3>Highlights &amp; short videos</h3></div>
        <Clips dark />
        <div className="sublab" style={{ marginTop: 'clamp(40px,6vw,70px)' }}><h3>Full sermons on YouTube</h3></div>
        <Videos dark />
      </> : <Photos />}
    </>
  );
}
