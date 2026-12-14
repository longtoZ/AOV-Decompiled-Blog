import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SECTION_LABELS } from '../../lib/i18n';

export const GET: APIRoute = async () => {
  const entries = await getCollection('aovVi');
  const items = entries.map((e) => {
    const plain = (e.body || '')
      .replace(/^import\s+.*$/gm, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[#>*_`~\[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return {
      id: e.id,
      title: e.data.title,
      section: SECTION_LABELS.vi[e.data.section] || e.data.section,
      summary: e.data.summary,
      text: plain.slice(0, 1600),
    };
  });

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json' },
  });
};
