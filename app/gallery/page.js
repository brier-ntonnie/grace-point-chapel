import PageHead from '@/components/PageHead';
import GalleryTabs from './tabs';
export const metadata = { title: 'Sermons & Gallery', description: 'Watch sermons from Grace Point Chapel and see photos from our church family.' };
export default function Gallery() {
  return (<><PageHead crumb="Sermons & Gallery" t="gal.title" s="gal.sub" img="img.galHead" />
    <section className="sec dark"><div className="wrap"><GalleryTabs /></div></section></>);
}
