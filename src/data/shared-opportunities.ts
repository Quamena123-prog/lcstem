import type { Opportunity } from './opportunities';

/** Opportunities listed under more than one department. Same rules as biology-opportunities.ts. */
export const sharedOpportunities: Opportunity[] = [
  {
    id: 'propel-future-of-tech-2027',
    title: 'PROPEL U Future of Tech Innovation Challenge 2027',
    organization: 'PROPEL Center',
    location: 'Virtual (finalists present at a live showcase)',
    description:
      'A virtual challenge where HBCU teams use AI to tackle a real-world problem, then submit a pitch deck and short video (due Feb. 20, per the application site). Tracks: Cybersecurity; Energy & Climate Resilience; Health Innovation; EdTech & Accessibility; Sports, Arts & Media Tech; or an Open Challenge. Founding partners are Apple and Southern Company.',
    eligibility:
      'Undergraduates at HBCUs, in teams of 3–5 students from the same HBCU. All majors and class years are welcome, and no coding is required.',
    departments: ['biology', 'cis', 'mathematics'],
    category: 'hackathons',
    cycle: '2027',
    datesStatus: 'confirmed',
    deadlineOn: '2027-02-05',
    stipend: '$100,000+ in scholarships and prizes (amounts vary by school)',
    letters: 'None mentioned',
    url: 'https://apply.propelcenter.org/',
    expiresOn: '2027-02-05',
    verifiedOn: '2026-12-24',
    addedOn: '2026-12-24',
  },
  {
    id: 'lcnaa-annual-scholarship-2027',
    title: '2027 LCNAA Annual Scholarship',
    organization: 'Livingstone College National Alumni Association (LCNAA)',
    location: 'Livingstone College, Salisbury, NC',
    description:
      'Financial assistance from Livingstone alumni for Blue Bears with unmet financial need who take part in community service and keep solid academic performance. The LCNAA Scholarship Fund (1701) is alumni investing in current Livingstone students. Yesterday\'s Blue Bears investing in tomorrow\'s leaders. How to apply: go to fftcscholarships.communityforce.com, search "LCNAA", select "LCNAA Scholarship", click Apply, then Create New Account and complete the application.',
    eligibility:
      'Full-time Livingstone College student, minimum cumulative GPA of 3.0, and demonstrated unmet financial need. Community service and solid academic performance are part of what the fund looks for.',
    departments: ['cis', 'biology', 'mathematics'],
    category: 'scholarships',
    cycle: '2027',
    datesStatus: 'confirmed',
    deadlineOn: '2027-03-15',
    stipend: 'Award amount not stated in the announcement',
    url: 'https://fftcscholarships.communityforce.com',
    expiresOn: '2027-03-15',
    verifiedOn: '2026-12-26',
    addedOn: '2026-12-26',
  },
];
