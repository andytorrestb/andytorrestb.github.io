import { validateOutput } from './check-output.mjs';

const { externalLinks } = await validateOutput('dist');
const results = [];
const queue = [...externalLinks];
async function check() {
  while (queue.length) {
    const url = queue.shift();
    try {
      const response = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(10_000), headers: { 'User-Agent': 'AndyTorresPortfolio-LinkCheck/1.0' } });
      // Authentication walls, rate limits, server failures and timeouts are inconclusive.
      const status = response.status;
      const verdict = status === 404 || status === 410 ? 'broken' : status >= 200 && status < 400 ? 'ok' : 'inconclusive';
      results.push({ url, status, verdict });
    } catch (error) { results.push({ url, verdict: 'inconclusive', reason: error.cause?.code ?? error.name }); }
  }
}
await Promise.all([check(), check(), check()]);
results.sort((a, b) => a.url.localeCompare(b.url));
for (const result of results) console.log(`${result.verdict.toUpperCase()} ${result.status ?? result.reason ?? ''} ${result.url}`);
console.log(`External links: ${results.filter(r => r.verdict === 'ok').length} reachable, ${results.filter(r => r.verdict === 'broken').length} confirmed broken, ${results.filter(r => r.verdict === 'inconclusive').length} inconclusive.`);
if (results.some(result => result.verdict === 'broken')) process.exitCode = 1;
