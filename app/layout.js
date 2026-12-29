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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </body>
    </html>
  );
}
