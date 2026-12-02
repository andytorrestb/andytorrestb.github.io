import test from 'node:test';
import assert from 'node:assert/strict';

test('unrecognized or absent theme preferences follow the system', async () => {
  const { normalizePreference, resolveTheme } = await import('../../src/lib/theme.ts');
  for (const input of [null, undefined, '', 'invalid', 'LIGHT']) {
    assert.equal(normalizePreference(input), 'system');
  }
  assert.equal(resolveTheme('system', true), 'dark');
  assert.equal(resolveTheme('system', false), 'light');
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
});

test('category filters include multi-category projects and match whole categories', async () => {
  const { matchesCategory } = await import('../../src/lib/projects.ts');
  const categories = ['Scientific Software', 'Spacecraft Engineering'];
  assert.equal(matchesCategory(categories, 'all'), true);
  assert.equal(matchesCategory(categories, 'Scientific Software'), true);
  assert.equal(matchesCategory(categories, 'Spacecraft Engineering'), true);
  assert.equal(matchesCategory(categories, 'Engineering'), false);
  assert.equal(matchesCategory([], 'Academic Research'), false);
});
