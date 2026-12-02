export function matchesCategory(categories: string[], selected: string): boolean {
  return selected === 'all' || categories.includes(selected);
}
