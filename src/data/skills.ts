export interface SkillGroup {
  title: string;
  skills: string[];
}
// Only list tools you have used and can discuss. Add groups such as CAD & design or hardware & testing as needed.
export const skills: SkillGroup[] = [
  { title: 'Simulation & analysis', skills: ['Rarefied gas dynamics', 'DSMC', 'Analytical plume models', 'OpenFOAM', 'ParaView'] },
  { title: 'Programming & data', skills: ['Python', 'NumPy', 'SciPy', 'STL / VTK geometry'] },
  { title: 'Software practice', skills: ['Git & GitHub', 'Automated testing', 'Technical documentation'] },
];
