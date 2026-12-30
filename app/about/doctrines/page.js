import PageHead from '@/components/PageHead';
import SubNav from '@/components/SubNav';
import { ABOUT } from '@/components/Header';
import Body from './body';
export const metadata = { title: 'Doctrines & beliefs', description: 'The doctrines and beliefs of Grace Point Chapel, a Reformed congregation in Camberwell, London.' };
export default function Doctrines() {
  return (<><PageHead crumb="Doctrines & beliefs" parent={['/about/', 'About']} t="doc.title" s="doc.sub" img="img.docHead" />
    <SubNav items={ABOUT} />
    <section className="sec"><div className="wrap narrow"><Body /></div></section></>);
}
