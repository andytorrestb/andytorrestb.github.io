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
const placeholderLogo = { logo: '/images/placeholders/logo.svg', logoAlt: 'Placeholder for an organization logo' };
export const awards: Award[] = [
  { group: 'Fellowships & awards', title: '[Award name]', organization: 'National Science Foundation', year: '[Year]', description: '[One line: what the award recognizes or supports.]', ...placeholderLogo, placeholder: true },
  { group: 'Fellowships & awards', title: '[Award name]', organization: 'Florida Space Grant Consortium', year: '[Year]', description: '[One line: what the award recognizes or supports.]', ...placeholderLogo, placeholder: true },
  { group: 'Fellowships & awards', title: '[Award name]', organization: 'NASA MUREP', year: '[Year]', description: '[One line: what the award recognizes or supports.]', ...placeholderLogo, placeholder: true },
];
