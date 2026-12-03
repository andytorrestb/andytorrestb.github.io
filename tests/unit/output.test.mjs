import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

async function fixture(t, files) {
  const root = await mkdtemp(join(tmpdir(), 'portfolio-output-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const [name, content] of Object.entries(files)) {
    await mkdir(join(root, name, '..'), { recursive: true });
    await writeFile(join(root, name), content);
  }
  return root;
}

test('output validation accepts resolved routes, encoded anchors, assets, and external references', async t => {
  const root = await fixture(t, {
    'index.html': '<a href="/about/#the%20team">About</a><img src="/image.svg"><a href="https://github.com/andytorrestb">Code</a>',
    'about/index.html': '<h1 id="the team">Team</h1><a href="../">Home</a>',
    'image.svg': '<svg xmlns="http://www.w3.org/2000/svg"></svg>',
  });
  const { validateOutput } = await import('../../scripts/check-output.mjs');
  const result = await validateOutput(root, { requiredRoutes: ['/', '/about/'] });
  assert.deepEqual(result.errors, []);
  assert.equal(result.pages, 2);
  assert.deepEqual(result.externalLinks, ['https://github.com/andytorrestb']);
});

test('output validation rejects broken routes, fragments, and images', async t => {
  const root = await fixture(t, { 'index.html': '<h1 id="main">Home</h1><a href="/missing/">Missing</a><a href="#absent">Anchor</a><img src="/absent.png">' });
  const { validateOutput } = await import('../../scripts/check-output.mjs');
  const { errors } = await validateOutput(root, { requiredRoutes: ['/'] });
  assert.ok(errors.some(error => error.includes('/missing/')));
  assert.ok(errors.some(error => error.includes('#absent')));
  assert.ok(errors.some(error => error.includes('/absent.png')));
});

test('the one-page deployment rejects an unlinked secondary content page', async t => {
  const root = await fixture(t, {
    'index.html': '<h1>Portfolio</h1>',
    '404.html': '<h1>Page not found</h1>',
    'projects/index.html': '<h1>Obsolete project library</h1>',
  });
  const { validateOutput } = await import('../../scripts/check-output.mjs');
  const { errors } = await validateOutput(root);
  assert.deepEqual(errors, ['Unexpected page in deployment: /projects/']);
});

test('output validation rejects undeclared professional documents and leaked source files', async t => {
  const root = await fixture(t, {
    'index.html': '<h1>Home</h1>',
    'documents/private.pdf': 'private document',
    'docs/notes.md': 'unpublished source notes',
    '.env': 'SECRET=value',
  });
  const { validateOutput } = await import('../../scripts/check-output.mjs');
  const { errors } = await validateOutput(root, { requiredRoutes: ['/'] });
  assert.ok(errors.some(error => error.includes('private.pdf')));
  assert.ok(errors.some(error => error.includes('notes.md')));
  assert.ok(errors.some(error => error.includes('.env')));
});

test('output validation checks CSS font references and required generated pages', async t => {
  const root = await fixture(t, { 'index.html': '<link rel="stylesheet" href="/style.css">', 'style.css': '@font-face{src:url("/missing.woff2")}' });
  const { validateOutput } = await import('../../scripts/check-output.mjs');
  const { errors } = await validateOutput(root, { requiredRoutes: ['/', '/cv/'] });
  assert.ok(errors.some(error => error.includes('/missing.woff2')));
  assert.ok(errors.some(error => error.includes('/cv/')));
});

test('output validation lists pages that still show placeholder content without failing the build', async t => {
  const root = await fixture(t, {
    'index.html': '<h1>Home</h1><p data-placeholder>[Role title]</p><span data-placeholder>[Dates]</span>',
    'about/index.html': '<h1>About</h1>',
    'cv/index.html': '<h1>CV</h1><li data-placeholder>[Degree]</li>',
  });
  const { validateOutput } = await import('../../scripts/check-output.mjs');
  const result = await validateOutput(root, { requiredRoutes: ['/', '/about/', '/cv/'] });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.placeholders, [{ route: '/', count: 2 }, { route: '/cv/', count: 1 }]);
});

test('every document needs approval even when it is unlinked or uses a different extension', async t => {
  const root = await fixture(t, {
    'index.html': '<h1>Home</h1>',
    'documents/defense.ppt': 'unapproved presentation',
    'documents/research.xlsx': 'unapproved spreadsheet',
    'documents/notes.txt': 'unapproved notes',
    'documents/resume.pdf': 'approved public document',
  });
  const { validateOutput } = await import('../../scripts/check-output.mjs');
  const { errors } = await validateOutput(root, { requiredRoutes: ['/'], allowedDocuments: ['/documents/resume.pdf'] });
  for (const filename of ['defense.ppt', 'research.xlsx', 'notes.txt']) assert.ok(errors.some(error => error.includes(filename)));
  assert.equal(errors.some(error => error.includes('resume.pdf')), false);
});
