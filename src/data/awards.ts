export interface Award {
  /** Awards with the same group are shown together under that heading. */
  group: string;
  title: string;
  organization: string;
  year: string;
  description?: string;
  logo?: string;
  logoAlt?: string;
  source?: string;
  /** true while any field still shows bracketed placeholder text. */
  placeholder?: boolean;
}
// Replace the bracketed text with the exact award name, year and a one-line description, then remove `placeholder`.
export const awards: Award[] = [
  { group: 'Fellowships & awards', title: 'Graduate Research Fellowship', organization: 'National Science Foundation', year: '2024', description: 'Fully funds 3 years of graduate research.', logo: '/images/logos/nsf.png', logoAlt: 'National Science Foundation logo', placeholder: false },
  { group: 'Fellowships & awards', title: 'Summer Research Fellowship', organization: 'Florida Space Grant Consortium', year: '2023', description: 'Supported a summer research internship at NASA KSC.', logo: '/images/logos/fsgc.png', logoAlt: 'NASA Florida Space Grant Consortium logo', placeholder: false },
  // NASA MUREP award administered through the University of Central Florida, so it shows the UCF seal.
  { group: 'Fellowships & awards', title: 'Space Technology and Research Fellowship', organization: 'Minority University Research Education Project', year: '2022', description: 'Supported two semesters of research at NASA KSC.', logo: '/images/logos/ucf-seal.png', logoAlt: 'University of Central Florida seal', placeholder: false },
];
