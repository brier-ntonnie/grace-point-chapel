import localFont from 'next/font/local';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import { SITE, BASE } from '@/lib/site';

const cg = localFont({ src: [
  { path: './fonts/cg-600.woff2', weight: '600', style: 'normal' },
  { path: './fonts/cg-700.woff2', weight: '700', style: 'normal' },
  { path: './fonts/cg-600i.woff2', weight: '600', style: 'italic' },
], variable: '--font-cg', display: 'swap' });
const ms = localFont({ src: [
  { path: './fonts/ms-400.woff2', weight: '400' },
  { path: './fonts/ms-500.woff2', weight: '500' },
  { path: './fonts/ms-600.woff2', weight: '600' },
  { path: './fonts/ms-700.woff2', weight: '700' },
], variable: '--font-ms', display: 'swap' });

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | ${SITE.tagline} in Camberwell, London`, template: `%s | ${SITE.name}` },
  description: `${SITE.name} is a Reformed congregation meeting every Sunday, 1:30 – 4:30 PM, at the Harry Caddick Community Centre, 63 Lilford Road, Camberwell, London SE5 9HN. All are welcome.`,
  icons: { icon: BASE + '/img/logo-96.webp', apple: BASE + '/img/logo-192.png' },
  openGraph: { type: 'website', siteName: SITE.name, images: [BASE + '/img/og.jpg'] },
};
export const viewport = { themeColor: '#0b0a08', width: 'device-width', initialScale: 1 };

const ld = {
  '@context': 'https://schema.org', '@type': 'Church', name: SITE.name, url: SITE.url, telephone: SITE.phone, email: SITE.email,
  address: { '@type': 'PostalAddress', streetAddress: `${SITE.venue}, ${SITE.street}`, addressLocality: 'London', postalCode: SITE.postcode, addressCountry: 'GB' },
  sameAs: [SITE.youtube],
  event: { '@type': 'Event', name: 'Sunday worship service', eventSchedule: { '@type': 'Schedule', byDay: 'https://schema.org/Sunday', startTime: '13:30', endTime: '16:30', repeatFrequency: 'P1W' } },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-GB" className={`${cg.variable} ${ms.variable}`}>
      <body>
        <noscript><style>{'.rv{opacity:1!important;transform:none!important}'}</style></noscript>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Reveal />
        {process.env.NEXT_PUBLIC_REL && <script dangerouslySetInnerHTML={{ __html: `addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="/"]');if(!a||a.target)return;e.preventDefault();e.stopPropagation();var h=a.getAttribute('href').slice(1),i=h.indexOf('#'),p=i<0?h:h.slice(0,i),x=i<0?'':h.slice(i),q=p.indexOf('?'),qs='';if(q>=0){qs=p.slice(q);p=p.slice(0,q)}if(p===''||p.slice(-1)==='/')p+='index.html';location.href=new URL(p+qs+x,document.baseURI).href},true);setTimeout(function(){try{if(parent!==self&&parent.document.getElementById('stage'))return}catch(e){}if(/admin/.test(location.pathname))return;var a=document.createElement('a');a.href=new URL('devices.html',document.baseURI).href;a.textContent='See it on phone, tablet & laptop';a.style.cssText='position:fixed;left:14px;bottom:16px;z-index:70;background:#c9a24a;color:#1a140a;font:700 12px/1 system-ui,sans-serif;padding:12px 14px;border-radius:99px;box-shadow:0 8px 20px -8px #000';document.body.appendChild(a)},1200)` }} />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </body>
    </html>
  );
}
