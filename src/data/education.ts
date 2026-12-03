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
  { institution: 'Embry-Riddle Aeronautical University', degree: 'Ph.D., Aerospace Engineering', dates: '2027 – 2029 (estimated)', ongoing: false, placeholder: true },
  { institution: 'Embry-Riddle Aeronautical University', degree: 'M.S., Aerospace Engineering', dates: '2024 – 2027', ongoing: false, placeholder: true },
  { institution: 'University of Central Florida', degree: 'B.S., Aerospace Engineering', dates: '2018 - 2024', ongoing: false, placeholder: true },
];
