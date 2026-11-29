import { loadFeeds } from './events';

interface Env {
  ASSETS: Fetcher;
}

const DISCORD_INVITE = 'https://discord.com/invite/HTTU6kvZhp';
const FEED_CACHE_SECONDS = 3600;

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/events') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
      }
      const payload = await loadFeeds((feedUrl) =>
        fetch(feedUrl, { cf: { cacheTtl: FEED_CACHE_SECONDS, cacheEverything: true } }),
      );
      const ok = payload.upcoming !== null || payload.past !== null;
      return Response.json(payload, {
        status: ok ? 200 : 502,
        headers: { 'Cache-Control': ok ? 'public, max-age=300' : 'no-store' },
      });
    }

    if (url.pathname === '/discord' || url.pathname === '/discord/') {
      return Response.redirect(DISCORD_INVITE, 302);
    }

    const res = await env.ASSETS.fetch(request);
    return url.pathname === '/' ? absolutizeMeta(res, url.origin) : res;
  },
} satisfies ExportedHandler<Env>;

// Link previews need absolute URLs. Stamping the request origin keeps this correct on
// workers.dev today and on a custom domain later without a config change.
function absolutizeMeta(res: Response, origin: string): Response {
  if (!res.headers.get('content-type')?.includes('text/html')) return res;
  return new HTMLRewriter()
    .on('meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"]', {
      element(el) {
        for (const attr of ['content', 'href']) {
          const value = el.getAttribute(attr);
          if (value?.startsWith('/')) el.setAttribute(attr, origin + value);
        }
      },
    })
    .transform(res);
}
