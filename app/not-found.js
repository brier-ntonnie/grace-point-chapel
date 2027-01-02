import Link from 'next/link';
import { T } from '@/components/Edit';
export default function NotFound() {
  return <section className="band" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}><div className="bokeh" /><div className="wrap" style={{ position: 'relative' }}><span className="kick">404</span><T as="h2" id="nf.t" style={{ marginTop: 12 }} /><T as="p" id="nf.p" /><div className="row"><Link className="btn gold" href="/"><T id="nf.b" /></Link></div></div></section>;
}
