import type { Opportunity } from './opportunities';

/** CIS opportunities. Same rules as biology-opportunities.ts. */
export const cisOpportunities: Opportunity[] = [
  {
    id: 'lcls-summer-internship-2027',
    title: 'LCLS Summer Internship',
    organization: 'SLAC National Accelerator Laboratory (Stanford)',
    location: 'Menlo Park, CA (first week remote; Stanford campus housing paid)',
    description:
      'Paid 10-week summer internship at the Linac Coherent Light Source, matched with a staff scientist or engineer mentor on a real research project. Project areas include Computer Science and Data Science, plus engineering, laser and X-ray physics, and more. Ends with a poster session.',
    eligibility:
      'Undergraduate and graduate students, 18 or older when the internship begins, with US work authorization. Selection is based on resumes; candidates are not interviewed.',
    departments: ['cis'],
    category: 'internships',
    cycle: 'Summer 2027',
    datesStatus: 'confirmed',
    deadlineOn: '2027-01-25',
    programStart: '2027-06-14',
    programEnd: '2027-08-20',
    stipend: 'Paid internship',
    support: 'Housing on the Stanford campus paid for onsite interns (meal card required)',
    url: 'https://lcls.slac.stanford.edu/internships',
    expiresOn: '2027-01-25',
    verifiedOn: '2026-12-24',
    addedOn: '2026-12-24',
  },
  {
    id: 'us-cms-undergraduate-internship-2027',
    title: 'US CMS Summer Undergraduate Research Internship',
    organization: 'Fermilab / US CMS',
    location: 'Onsite at a US CMS institution site, including Fermilab',
    description:
      '10-week paid research internship analyzing data from the CMS experiment at the Large Hadron Collider, using computational tools and data-science methods, mentored by physicists at US CMS institutions. Covers instrumentation, technology, and computing projects.',
    eligibility:
      'Full-time undergraduates at an accredited US institution who have completed at least one year, 18 or older, in physics, engineering, computer science, math, chemistry, or a related major. Application needs a letter of recommendation, unofficial transcript, one-page resume, and a 400-word essay.',
    departments: ['cis'],
    category: 'internships',
    cycle: 'Summer 2027',
    datesStatus: 'confirmed',
    opensOn: '2027-01-01',
    deadlineOn: '2027-02-15',
    programStart: '2027-05-24',
    programEnd: '2027-07-31',
    stipend: '$600 stipend for 40 hours per week (as stated on the program page)',
    support: 'Travel to and housing at the research institution site provided',
    letters: 'One letter of recommendation, ideally from a STEM faculty member',
    url: 'https://internships.fnal.gov/u-s-cms-undergraduate-internship/',
    expiresOn: '2027-02-15',
    verifiedOn: '2026-12-24',
    addedOn: '2026-12-24',
  },
];
