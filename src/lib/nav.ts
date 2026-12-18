import type { CollectionEntry } from 'astro:content';

export type AovEntry = CollectionEntry<'aov'> | CollectionEntry<'aovVi'>;

const SECTION_ORDER = [
  'Introduction',
  'Inside the App',
  'Networking',
  'Battle Engine',
  'Security',
  'Live Viewer',
  'Journey & Lab',
  'Reference',
  'Showcase',
];

export function sortEntries<T extends AovEntry>(entries: T[]): T[] {
  return [...entries].sort((a, b) => a.id.localeCompare(b.id));
}

export interface NavGroup<T extends AovEntry = AovEntry> {
  section: string;
  items: T[];
}

export function groupBySection<T extends AovEntry>(entries: T[]): NavGroup<T>[] {
  const sorted = sortEntries(entries);
  const map = new Map<string, T[]>();

  for (const entry of sorted) {
    const key = entry.data.section;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(entry);
  }

  const orderedKeys = [
    ...SECTION_ORDER.filter((s) => map.has(s)),
    ...[...map.keys()].filter((s) => !SECTION_ORDER.includes(s)),
  ];

  return orderedKeys.map((section) => ({
    section,
    items: map.get(section)!,
  }));
}

export function getPrevNext<T extends AovEntry>(entries: T[], currentId: string) {
  const sorted = sortEntries(entries);
  const idx = sorted.findIndex((e) => e.id === currentId);
  return {
    prev: idx > 0 ? sorted[idx - 1] : null,
    next: idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null,
  };
}
