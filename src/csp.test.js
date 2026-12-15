// @vitest-environment node
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// The CSP in index.html allows the inline Google Analytics snippet by hash.
// If someone edits the snippet without updating the hash, analytics is
// silently blocked in production, so fail here instead.
test('index.html CSP hash matches the inline analytics script', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)];
  expect(inline).toHaveLength(1);
  const hash = 'sha256-' + createHash('sha256').update(inline[0][1]).digest('base64');
  expect(html).toContain(`'${hash}'`);
});
