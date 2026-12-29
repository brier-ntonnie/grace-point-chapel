'use client';
// Social media icons. YouTube is on from the start; the rest are switched on in Admin → Settings.
import { useEffect, useState } from 'react';
import { getPublic } from '@/lib/store';
import { useTexts } from './Edit';

export const NETWORKS = [
  ['youtube', 'YouTube', <svg key="y" viewBox="0 0 28 20"><rect width="28" height="20" rx="5" fill="#FF0000" /><path d="M11.2 5.8v8.4l7.3-4.2z" fill="#fff" /></svg>],
  ['facebook', 'Facebook', <svg key="f" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#1877F2" /><path d="M13.4 19.5v-6h2l.3-2.4h-2.3V9.6c0-.7.2-1.2 1.2-1.2h1.2V6.3c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.8H9v2.4h2v6z" fill="#fff" /></svg>],
  ['instagram', 'Instagram', <svg key="i" viewBox="0 0 24 24"><defs><radialGradient id="igg" cx="30%" cy="107%" r="150%"><stop offset="0" stopColor="#fdf497" /><stop offset=".05" stopColor="#fdf497" /><stop offset=".45" stopColor="#fd5949" /><stop offset=".6" stopColor="#d6249f" /><stop offset=".9" stopColor="#285AEB" /></radialGradient></defs><rect width="24" height="24" rx="6" fill="url(#igg)" /><rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" strokeWidth="1.7" /><circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" strokeWidth="1.7" /><circle cx="16.3" cy="7.7" r="1" fill="#fff" /></svg>],
  ['tiktok', 'TikTok', <svg key="t" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#000" /><path d="M15.6 5.5c.3 1.6 1.4 2.7 3 2.9v2.3a5.6 5.6 0 0 1-3-1v4.6a4.2 4.2 0 1 1-4.2-4.2h.5v2.4a1.9 1.9 0 1 0 1.4 1.8V5.5z" fill="#25F4EE" transform="translate(-.6 -.4)" /><path d="M15.6 5.5c.3 1.6 1.4 2.7 3 2.9v2.3a5.6 5.6 0 0 1-3-1v4.6a4.2 4.2 0 1 1-4.2-4.2h.5v2.4a1.9 1.9 0 1 0 1.4 1.8V5.5z" fill="#FE2C55" transform="translate(.6 .4)" /><path d="M15.6 5.5c.3 1.6 1.4 2.7 3 2.9v2.3a5.6 5.6 0 0 1-3-1v4.6a4.2 4.2 0 1 1-4.2-4.2h.5v2.4a1.9 1.9 0 1 0 1.4 1.8V5.5z" fill="#fff" /></svg>],
  ['x', 'X', <svg key="x" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#000" /><path d="M6 6h3.6l3.1 4.3L16.4 6h1.8l-4.7 5.4L18.5 18h-3.6l-3.3-4.6L7.6 18H5.8l5-5.8z" fill="#fff" /></svg>],
  ['whatsapp', 'WhatsApp', <svg key="w" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#25D366" /><path d="M16.6 13.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.7.7-.9 1.7-.5 2.7.8 2 2.6 3.7 4.8 4.3 1 .3 1.9.2 2.5-.4.3-.3.5-.7.5-1.1 0-.1-.1-.2-.2-.2zM12 4.5a7.5 7.5 0 0 0-6.4 11.4L4.6 19.5l3.7-1a7.5 7.5 0 1 0 3.7-14z" fill="#fff" fillRule="evenodd" opacity="0" /><path d="M12 5.2a6.8 6.8 0 0 0-5.8 10.3l-.9 3.3 3.4-.9A6.8 6.8 0 1 0 12 5.2z" fill="none" stroke="#fff" strokeWidth="1.4" /></svg>],
  ['spotify', 'Spotify', <svg key="s" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#1DB954" /><path d="M6.5 9.3c3.6-1 7.9-.7 11 1.1M7.2 12.4c3-.8 6.4-.5 9 1M7.8 15.3c2.4-.6 4.9-.4 7 .8" stroke="#000" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>],
  ['linkedin', 'LinkedIn', <svg key="l" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#0A66C2" /><path d="M7 9.5h2.4V17H7zM8.2 5.8a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zM11 9.5h2.3v1c.4-.7 1.2-1.2 2.4-1.2 2.4 0 2.8 1.6 2.8 3.6V17h-2.4v-3.6c0-.9 0-2-1.2-2s-1.5 1-1.5 2V17H11z" fill="#fff" /></svg>],
];

export function useSocial() {
  const v = useTexts();
  const [s, setS] = useState(null);
  useEffect(() => { getPublic().then((d) => setS(d.settings?.social || {})); }, []);
  const conf = s || {};
  return NETWORKS.map(([k, label, icon]) => {
    const c = conf[k] || {};
    const url = c.url || (k === 'youtube' ? v('site.youtube') : k === 'whatsapp' && c.on ? `https://wa.me/${v('site.whatsapp')}` : '');
    const on = k === 'youtube' ? c.on !== false : !!c.on;
    return { k, label, icon, url, on: on && !!url };
  }).filter((x) => x.on);
}
export function Socials({ className = '' }) {
  const list = useSocial();
  return <span className={`socials ${className}`}>{list.map((n) => <a key={n.k} className={n.k === 'youtube' ? 'yt' : ''} href={n.url} target="_blank" rel="noopener" aria-label={n.label} title={n.label}>{n.icon}</a>)}</span>;
}
