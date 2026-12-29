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
    const seed = url.searchParams.get('seed')?.replace(/\.png$/i, '');
    const token = url.searchParams.get('token')?.replace(/\.png$/i, '');

    if (!random && !seed && !token) {
      return new Response('Provide args random, seed, or token', {
        status: 400,
      });
    }

    const rawSize = Number(url.searchParams.get('size')) || 128;
    const size = Math.min(Math.max(rawSize, 5), 1024);

    try {
      const identicon = random
        ? Identicon.random()
        : token
          ? Identicon.fromToken(token)
          : Identicon.fromSeed(seed as string);

      const bytes = new Uint8Array(identicon.toPng(size));

      return new Response(bytes, {
        headers: {
          'Content-Type': 'image/png',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': random
            ? 'no-store'
            : 'public, max-age=31536000, immutable',
        },
      });
    } catch {
      return new Response('Invalid seed or token', { status: 400 });
    }
  },
};
