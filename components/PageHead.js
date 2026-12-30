import Link from 'next/link';
import { T, Pic } from './Edit';
export default function PageHead({ crumb, parent, t, s, img }) {
  return (
    <section className="phead">
      <Pic id={img} className="bg" fetchPriority="high" sizes="100vw" />
      <div className="bokeh" />
      <div className="wrap" style={{ position: 'relative' }}>
        <div className="crumb"><Link href="/">Home</Link> / {parent && <><Link href={parent[0]}>{parent[1]}</Link> / </>}{crumb}</div>
        <T as="h1" id={t} />
        <T as="p" id={s} />
      </div>
    </section>
  );
}
