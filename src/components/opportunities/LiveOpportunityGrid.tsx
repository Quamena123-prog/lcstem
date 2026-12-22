'use client';

import { compareOpportunities, getStatus, type Opportunity } from '@/data/opportunities';
import OpportunityCard, { useToday } from './OpportunityCard';

/** Cards for one category page. Re-checks dates in the browser so nothing past its deadline shows. */
export default function LiveOpportunityGrid({ listings, renderedOn }: { listings: Opportunity[]; renderedOn: string }) {
  const today = useToday(renderedOn);
  const current = listings.filter((o) => getStatus(o, today) !== 'closed').sort((a, b) => compareOpportunities(a, b, today));
  return (
    <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {current.map((o) => (
        <OpportunityCard key={o.id} o={o} status={getStatus(o, today)} today={today} />
      ))}
    </ul>
  );
}
