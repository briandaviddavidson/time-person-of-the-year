// @vitest-environment node
import { buildSeo, SITE_URL } from '../seo.mjs';
import people from './data/people.json';

test('title, description and body come from people.json', () => {
  const seo = buildSeo(people);
  const latest = people.reduce((a, b) => (Number(b.year) > Number(a.year) ? b : a));
  expect(seo.title).toContain(latest.year);
  expect(seo.description).toContain(latest.name);
  expect(seo.description.length).toBeLessThanOrEqual(160);
  expect(seo.title.length).toBeLessThanOrEqual(65);
  expect(seo.body.match(/<li>/g)).toHaveLength(people.length);
  expect(seo.head).toContain(`<link rel="canonical" href="${SITE_URL}" />`);
});

test('structured data is valid JSON', () => {
  const m = buildSeo(people).head.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
  expect(JSON.parse(m[1])['@type']).toBe('Dataset');
});
