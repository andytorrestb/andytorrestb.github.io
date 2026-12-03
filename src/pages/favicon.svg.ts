import type { APIRoute } from 'astro';
import { faviconSvg } from '../lib/favicon';

// Astro emits /favicon.svg as a static file; no server is needed on GitHub Pages.
export const GET: APIRoute = () => new Response(faviconSvg(), {
  headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
});
