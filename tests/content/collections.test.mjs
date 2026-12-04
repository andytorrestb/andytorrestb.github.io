import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { resolve, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const project = fileURLToPath(new URL('../../', import.meta.url));
const scratch = resolve(project, '.superpowers', 'content-tests');
const astro = resolve(project, 'node_modules/astro/bin/astro.mjs');

async function fixture(t) {
  await mkdir(scratch, { recursive: true });
  const root = await mkdtemp(join(scratch, 'case-'));
  t.after(async () => {
    if (!resolve(root).startsWith(`${scratch}${sep}`)) throw new Error('Fixture escaped the test workspace');
    // Remove the junction itself before cleaning the fixture; never traverse dependencies.
    await rm(join(root, 'node_modules'), { force: true });
    await rm(root, { recursive: true, force: true });
  });
  await cp(join(project, 'src'), join(root, 'src'), { recursive: true });
  for (const file of ['package.json', 'astro.config.mjs', 'tsconfig.json']) await cp(join(project, file), join(root, file));
  await symlink(join(project, 'node_modules'), join(root, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
  // Show the project cards in the fixture so these checks cover them even while the live site hides them.
  const features = join(root, 'src/data/features.ts');
  const source = await readFile(features, 'utf8');
  if (!/projects:\s*(true|false)/.test(source)) throw new Error('features.ts no longer has a projects switch');
  await writeFile(features, source.replace(/projects:\s*(true|false)/, 'projects: true'));
  return root;
}

function build(root) {
  return spawnSync(process.execPath, [astro, 'build', '--root', root], { cwd: root, encoding: 'utf8', timeout: 60_000, windowsHide: true });
}

test('with projects switched off, the homepage shows Coming soon and no project cards', async t => {
  const root = await fixture(t);
  const features = join(root, 'src/data/features.ts');
  await writeFile(features, (await readFile(features, 'utf8')).replace('projects: true', 'projects: false'));
  const result = build(root);
  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
  const html = await readFile(join(root, 'dist/index.html'), 'utf8');
  assert.match(html, /id="projects"/);
  assert.match(html, /Coming soon/);
  assert.doesNotMatch(html, /data-project=/);
});

test('published project slugs cannot silently replace another source file', async t => {
  const root = await fixture(t);
  const content = await readFile(join(root, 'src/content/projects/pyrpod.mdx'), 'utf8');
  await writeFile(join(root, 'src/content/projects/duplicate.mdx'), content.replace('title: PyRPOD', 'title: Duplicate fixture'));
  const result = build(root);
  assert.notEqual(result.status, 0, 'Two published records with the same slug must fail the build');
  assert.match(`${result.stdout}${result.stderr}`, /Duplicate project slug: pyrpod/);
});

test('drafts and translations cannot displace a published English project', async t => {
  const root = await fixture(t);
  const content = await readFile(join(root, 'src/content/projects/pyrpod.mdx'), 'utf8');
  await writeFile(join(root, 'src/content/projects/draft-copy.mdx'), content.replace('---\n', '---\ndraft: true\n').replace('title: PyRPOD', 'title: Private draft fixture'));
  await writeFile(join(root, 'src/content/projects/spanish-copy.mdx'), content.replace('language: en', 'language: es').replace('title: PyRPOD', 'title: Translation fixture'));
  const result = build(root);
  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
  const html = await readFile(join(root, 'dist/index.html'), 'utf8');
  assert.match(html, /data-project="pyrpod"/);
  assert.match(html, />PyRPOD<\/a>/);
  assert.doesNotMatch(html, /Private draft fixture|Translation fixture/);
});

test('featured projects appear on the homepage while unused citations and case-study bodies stay unpublished', async t => {
  const root = await fixture(t);
  const project = `---\ntitle: Maintenance fixture\nslug: maintenance-fixture\nsummary: A controlled content fixture.\ncategories: [Scientific Software]\nstatus: completed\nfeatured: true\nvisual: design\ncoverCaption: Test fixture only.\nrole: Test fixture only.\nevidence: Test fixture only.\n---\n\nA completed content fixture.\n`;
  await writeFile(join(root, 'src/content/projects/maintenance.md'), project);
  await writeFile(join(root, 'src/content/publications/verified.md'), '---\ntitle: Verified citation fixture\nauthors: [Test Author]\nvenue: Test Venue\nyear: 2020\ndraft: false\n---\n');
  const result = build(root);
  assert.ifError(result.error);
  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
  const html = await readFile(join(root, 'dist/index.html'), 'utf8');
  assert.match(html, /data-project="maintenance-fixture"/);
  assert.match(html, /A controlled content fixture\./);
  assert.doesNotMatch(html, /Verified citation fixture|A completed content fixture\.|href=""/);
  await assert.rejects(readFile(join(root, 'dist/research/index.html')), { code: 'ENOENT' });
  await assert.rejects(readFile(join(root, 'dist/projects/maintenance-fixture/index.html')), { code: 'ENOENT' });
});
