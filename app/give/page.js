import PageHead from '@/components/PageHead';
import { GiveButton } from '@/components/Live';
import { T, P } from '@/components/Edit';
import { WaBtn } from '@/components/Info';
import Bank from './copy';
export const metadata = { title: 'Give', description: 'Support the work of Grace Point Chapel by bank transfer.' };
export default function Give() {
  return (
    <>
      <PageHead crumb="Give" t="give.title" s="give.sub" img="img.giveHead" />
      <section className="sec"><div className="wrap split">
        <div className="rv">
          <T className="kick" id="give.k" />
          <T as="h2" id="give.t" style={{ margin: '12px 0 16px' }} />
          <P className="lead" id="give.l" />
          <blockquote className="scripture"><T id="give.v" /><T as="cite" id="give.r" /></blockquote>
          <P className="mute" id="give.p" />
          <div className="row" style={{ marginTop: 18 }}><GiveButton /><WaBtn label={<T id="give.ask" />} /></div>
        </div>
        <Bank />
      </div></section>
    </>
  );
}
