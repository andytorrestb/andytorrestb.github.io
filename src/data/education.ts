export interface Education {
  institution: string;
  degree: string;
  dates: string;
  ongoing: boolean;
  source?: string;
  /** true while degree or dates still show bracketed placeholder text. */
  placeholder?: boolean;
}
// List newest first. Replace the bracketed text with the exact degree, field and dates, then remove `placeholder`.
export const education: Education[] = [
  { institution: 'University of Central Florida', degree: '[Degree, field]', dates: '[YYYY – YYYY]', ongoing: false, placeholder: true },
  { institution: 'Embry-Riddle Aeronautical University', degree: '[Degree, field]', dates: '[YYYY – YYYY]', ongoing: false, placeholder: true },
  { institution: 'Universidad del Valle', degree: '[Degree, field]', dates: '[YYYY – YYYY]', ongoing: false, placeholder: true },
];
