import Link from 'next/link';
export default function NotFound() {
  return <section className="band" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}><div className="bokeh" /><div className="wrap" style={{ position: 'relative' }}><span className="kick">404</span><h2 style={{ marginTop: 12 }}>This page could not be found</h2><p>It may have moved. Let’s get you back home.</p><div className="row"><Link className="btn gold" href="/">Go to the home page</Link></div></div></section>;
}
