import test from 'node:test';
import assert from 'node:assert/strict';

test('category filters include multi-category projects and match whole categories', async () => {
  const { matchesCategory } = await import('../../src/lib/projects.ts');
  const categories = ['Scientific Software', 'Spacecraft Engineering'];
  assert.equal(matchesCategory(categories, 'all'), true);
  assert.equal(matchesCategory(categories, 'Scientific Software'), true);
  assert.equal(matchesCategory(categories, 'Spacecraft Engineering'), true);
  assert.equal(matchesCategory(categories, 'Engineering'), false);
  assert.equal(matchesCategory([], 'Academic Research'), false);
});

test('partial project dates describe only what is known', async () => {
  const { projectPeriod } = await import('../../src/lib/projects.ts');
  assert.equal(projectPeriod('2020', undefined), 'Started 2020');
  assert.equal(projectPeriod(undefined, '2024'), 'Ended 2024');
  assert.equal(projectPeriod('2020', '2024'), '2020 – 2024');
  assert.equal(projectPeriod(undefined, undefined), undefined);
});
