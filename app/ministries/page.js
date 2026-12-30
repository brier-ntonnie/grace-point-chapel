import PageHead from '@/components/PageHead';
import { MinistryList } from '@/components/Ministries';
export const metadata = { title: 'Ministries', description: 'Bible studies, home fellowship and ministries at Grace Point Chapel, Camberwell.' };
export default function Ministries() {
  return <><PageHead crumb="Ministries" t="min.title" s="min.sub" img="img.minHead" /><MinistryList /></>;
}
