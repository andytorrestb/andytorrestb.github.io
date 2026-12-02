export function matchesCategory(categories: string[], selected: string): boolean {
  return selected === 'all' || categories.includes(selected);
}

export function projectPeriod(start?: string, end?: string): string | undefined {
  if (start && end) return `${start} – ${end}`;
  if (start) return `Started ${start}`;
  if (end) return `Ended ${end}`;
  return undefined;
}
