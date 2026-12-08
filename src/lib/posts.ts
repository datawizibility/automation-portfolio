import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

/** Human labels for tag slugs. Add to this map when you introduce a new tag. */
export const TAG_LABELS: Record<string, string> = {
  'apps-script': 'Google Apps Script',
  'power-query': 'Power Query',
  python: 'Python',
  powershell: 'PowerShell',
  tally: 'Tally',
  node: 'Node.js',
  gst: 'GST & Compliance',
  ai: 'AI & Agents',
  fundamentals: 'Fundamentals',
  sheets: 'Google Sheets',
  excel: 'Excel',
  recipe: 'Recipes',
  practice: 'Practice & Pricing',
  'build-log': 'Build Logs',
  'failure-modes': 'Failure Modes',
};

export function tagLabel(slug: string): string {
  return (
    TAG_LABELS[slug] ??
    slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** The most recent post flagged `featured: true`, used for the "Start here" block. */
export async function getFeaturedPost(): Promise<Post | undefined> {
  const posts = await getPublishedPosts();
  return posts.find((p) => p.data.featured);
}

/** ~200 wpm, rounded up, minimum 1 minute. */
export function readingTime(body: string | undefined): number {
  if (!body) return 1;
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function isoDate(date: Date): string {
  return date.toISOString();
}

/** Tag slug -> number of published posts. Sorted by count, then name. */
export async function tagCounts(): Promise<Array<{ tag: string; count: number }>> {
  const posts = await getPublishedPosts();
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/** Posts sharing a tag, most recent first, excluding the current one. */
export async function relatedPosts(post: Post, limit = 3): Promise<Post[]> {
  const posts = await getPublishedPosts();
  return posts
    .filter((p) => p.id !== post.id)
    .map((p) => ({
      post: p,
      score: p.data.tags.filter((t) => post.data.tags.includes(t)).length,
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.post.data.date.valueOf() - a.post.data.date.valueOf())
    .slice(0, limit)
    .map((x) => x.post);
}
