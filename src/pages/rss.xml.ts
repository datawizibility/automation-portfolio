import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedPosts, tagLabel } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();

  return rss({
    title: 'datawizibility · automation journal',
    description:
      'Build logs, recipes and failure modes from production automation for Indian businesses — Google Apps Script, Power Query, Python, PowerShell and Tally.',
    site: context.site ?? 'https://automation-portfolio-amber.vercel.app',
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: `/blog/${post.id}/`,
      categories: post.data.tags.map(tagLabel),
    })),
    customData: '<language>en-in</language>',
  });
}
