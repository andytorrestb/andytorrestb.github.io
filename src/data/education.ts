export interface Education {
  institution: string;
  degree: string;
  dates: string;
  ongoing: boolean;
  source: string;
}
// Add only verified degree names, institutions and dates. See CONTENT_GUIDE.md.
export const education: Education[] = [];
