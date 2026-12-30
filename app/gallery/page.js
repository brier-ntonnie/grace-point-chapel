import PageHead from '@/components/PageHead';
import GalleryTabs from './tabs';
export const metadata = { title: 'Gallery', description: 'Sermon highlights, short videos and photos from Grace Point Chapel.' };
export default function Gallery() {
  return (<><PageHead crumb="Gallery" t="gal.title" s="gal.sub" img="img.galHead" />
    <section className="sec dark"><div className="wrap"><GalleryTabs /></div></section></>);
}
