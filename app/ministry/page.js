import { Suspense } from 'react';
import { MinistryPage } from '@/components/Ministries';
export const metadata = { title: 'Ministry', description: 'A ministry of Grace Point Chapel, Camberwell.' };
export default function Ministry() { return <Suspense fallback={<section className="phead"><div className="wrap"><h1>&nbsp;</h1></div></section>}><MinistryPage /></Suspense>; }
