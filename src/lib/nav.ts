import type { CollectionEntry } from 'astro:content';

export type AovEntry = CollectionEntry<'aov'>;

const SECTION_ORDER = [
  'Introduction',
  'Inside the App',
  'Networking',
  'Battle Engine',
  'Security',
  'Live Viewer',
  'Journey & Lab',
  'Reference',
];

export function sortEntries(entries: AovEntry[]): AovEntry[] {
  return [...entries].sort((a, b) => a.id.localeCompare(b.id));
}

export interface NavGroup {
  section: string;
  items: AovEntry[];
}

export function groupBySection(entries: AovEntry[]): NavGroup[] {
  const sorted = sortEntries(entries);
  const map = new Map<string, AovEntry[]>();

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

export function getPrevNext(entries: AovEntry[], currentId: string) {
  const sorted = sortEntries(entries);
  const idx = sorted.findIndex((e) => e.id === currentId);
  return {
    prev: idx > 0 ? sorted[idx - 1] : null,
    next: idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null,
  };
}
