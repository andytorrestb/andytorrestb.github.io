import { readdir, readFile } from 'node:fs/promises';
import { resolve, relative, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'parse5';

const productionSite = 'https://andytorrestb.github.io';
const expectedRoutes = ['/', '/projects/', '/projects/pyrpod/', '/projects/graduate-thesis/', '/projects/rarefied-plume/', '/projects/senior-design/', '/research/', '/about/', '/cv/', '/credits/', '/404.html'];

async function filesIn(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(entry => entry.isDirectory() ? filesIn(resolve(directory, entry.name)) : [resolve(directory, entry.name)]));
  return files.flat();
}

function visit(node, action) {
  action(node);
  for (const child of node.childNodes ?? []) visit(child, action);
  if (node.content) visit(node.content, action);
}

function routeFor(file) {
  return file === 'index.html' ? '/' : file.endsWith('/index.html') ? `/${file.slice(0, -10)}` : `/${file}`;
}

export async function validateOutput(directory, { requiredRoutes = expectedRoutes, allowedDocuments = [] } = {}) {
  const root = resolve(directory);
  const paths = await filesIn(root);
  const files = new Set(paths.map(file => relative(root, file).replaceAll('\\', '/')));
  const errors = [];
  const pages = new Map();
  const externalLinks = new Set();
  let links = 0;
  let assets = 0;

  for (const file of files) {
    if (/(^|\/)(?:\.env(?:\..*)?|\.git|\.astro|node_modules|docs|src)(?:\/|$)/.test(file) || /\.(?:md|mdx|ts|tsx|py|docx|pptx|map)$/i.test(file)) errors.push(`Source/private file in deployment: ${file}`);
    if ((file.toLowerCase().startsWith('documents/') || /\.(?:pdf|doc|odt|zip)$/i.test(file)) && !allowedDocuments.includes(`/${file}`)) errors.push(`Unapproved document in deployment: ${file}`);
    if (!file.endsWith('.html')) continue;
    const tree = parse(await readFile(resolve(root, file), 'utf8'));
    const ids = new Set();
    const references = [];
    let placeholderCount = 0;
    visit(tree, node => {
      const attributes = Object.fromEntries((node.attrs ?? []).map(attr => [attr.name, attr.value]));
      if (attributes.id) ids.add(attributes.id);
      if ('data-placeholder' in attributes) placeholderCount++;
      for (const key of ['href', 'src', 'poster']) if (attributes[key]) references.push(attributes[key]);
      if (attributes.srcset) for (const source of attributes.srcset.split(',')) references.push(source.trim().split(/\s+/)[0]);
    });
    pages.set(file, { ids, references, route: routeFor(file), placeholderCount });
  }

  function targetFile(pathname) {
    let path;
    try { path = decodeURIComponent(pathname).replace(/^\//, ''); } catch { return undefined; }
    if (files.has(path)) return path;
    const index = `${path.replace(/\/$/, '')}${path ? '/' : ''}index.html`;
    if (files.has(index)) return index;
    return undefined;
  }

  for (const route of requiredRoutes) if (!targetFile(route)) errors.push(`Required page missing: ${route}`);

  function checkReference(value, source, route) {
    if (!value || /^(?:data:|mailto:|tel:|blob:)/i.test(value)) return;
    let url;
    try { url = new URL(value, new URL(route, productionSite)); } catch { errors.push(`${source}: invalid URL ${value}`); return; }
    if (!['http:', 'https:'].includes(url.protocol)) { errors.push(`${source}: unsupported URL ${value}`); return; }
    if (url.origin !== productionSite) { externalLinks.add(url.href); return; }
    const target = targetFile(url.pathname);
    links++;
    if (!target) { errors.push(`${source}: missing local target ${value}`); return; }
    if (!target.endsWith('.html')) assets++;
    if (url.hash && pages.has(target)) {
      let id;
      try { id = decodeURIComponent(url.hash.slice(1)); } catch { errors.push(`${source}: invalid fragment ${value}`); return; }
      if (id && !pages.get(target).ids.has(id)) errors.push(`${source}: missing fragment ${value}`);
    }
  }

  for (const [file, page] of pages) for (const reference of page.references) checkReference(reference, file, page.route);
  for (const file of files) if (extname(file) === '.css') {
    const css = await readFile(resolve(root, file), 'utf8');
    for (const match of css.matchAll(/url\(\s*['"]?([^\s)'";]+)['"]?\s*\)/g)) checkReference(match[1], file, `/${file}`);
  }
  const placeholders = [...pages.values()].filter(page => page.placeholderCount > 0)
    .map(page => ({ route: page.route, count: page.placeholderCount }))
    .sort((a, b) => a.route.localeCompare(b.route));
  return { pages: pages.size, links, assets, errors, placeholders, externalLinks: [...externalLinks].sort() };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const { profile } = await import('../src/data/profile.ts');
    const result = await validateOutput(process.argv[2] ?? 'dist', { allowedDocuments: [profile.resume, profile.academicCv].filter(Boolean) });
    console.log(`Checked ${result.pages} HTML pages, ${result.links} internal references, ${result.assets} asset references, and deployment file inventory.`);
    if (result.placeholders.length) console.warn(`Warning: placeholder content is still shown on ${result.placeholders.map(page => `${page.route} (${page.count})`).join(', ')}. Replace it before merging to main, which deploys the site.`);
    if (result.errors.length) { for (const error of result.errors) console.error(error); process.exitCode = 1; }
    else console.log('All required pages, internal links, fragments, local assets, and publication boundaries passed.');
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
