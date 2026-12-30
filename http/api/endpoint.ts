import { Identicon } from 'bidenticon';

export default {
  fetch(req: Request): Response {
    if (req.method !== 'GET') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: { Allow: 'GET' },
      });
    }

    const url = new URL(req.url);

    const random = url.searchParams.has('random');
    const seed = url.searchParams.get('seed');
    const token = url.searchParams.get('token');
    const format = url.searchParams.get('format') ?? 'png';

    if (!random && !seed && !token) {
      return new Response('Provide args: random, seed, or token', {
        status: 400,
      });
    }

    if (format !== 'png' && format !== 'svg') {
      return new Response('Invalid format (expected PNG or SVG)', {
        status: 400,
      });
    }

    const raw = Math.trunc(Number(url.searchParams.get('size'))) || 128;
    const size = Math.min(Math.max(raw, 5), format === 'svg' ? 4096 : 1024);

    try {
      const identicon = random
        ? Identicon.random()
        : token
          ? Identicon.fromToken(token)
          : Identicon.fromSeed(seed as string);

      const cacheControl = random
        ? 'no-store'
        : 'public, max-age=31536000, immutable';

      if (format === 'svg') {
        return new Response(identicon.toSvg(size), {
          headers: {
            'Content-Type': 'image/svg+xml',
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': cacheControl,
          },
        });
      }

      const bytes = new Uint8Array(identicon.toPng(size));
      return new Response(bytes, {
        headers: {
          'Content-Type': 'image/png',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': cacheControl,
        },
      });
    } catch {
      return new Response('Invalid seed or token', { status: 400 });
    }
  },
};
