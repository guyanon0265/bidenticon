import { Identicon } from 'bidenticon';

const DEFAULT_SIZE = 128;
const MIN_SIZE = 5;
const MAX_PNG_SIZE = 1024;
const MAX_SVG_SIZE = 4096;

export default {
  fetch(req: Request): Response {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      });
    }

    const url = new URL(req.url);
    const random = url.searchParams.has('random');
    const seed = url.searchParams.get('seed');
    const token = url.searchParams.get('token');
    const format = url.searchParams.get('format')?.toLowerCase() ?? 'png';

    const modes =
      Number(random) + Number(seed !== null) + Number(token !== null);
    if (modes !== 1) {
      return new Response('Provide single arg: random, seed, or token', {
        status: 400,
      });
    }

    if (format !== 'png' && format !== 'svg') {
      return new Response('Invalid format (expected PNG or SVG)', {
        status: 400,
      });
    }

    const raw = Math.trunc(Number(url.searchParams.get('size')));
    const size =
      raw > 0
        ? Math.min(
            Math.max(raw, MIN_SIZE),
            format === 'svg' ? MAX_SVG_SIZE : MAX_PNG_SIZE
          )
        : DEFAULT_SIZE;

    let identicon: Identicon;
    if (random) {
      identicon = Identicon.random();
    } else if (token !== null) {
      try {
        identicon = Identicon.fromToken(token);
      } catch {
        return new Response('Invalid token', { status: 400 });
      }
    } else {
      try {
        identicon = Identicon.fromSeed(seed as string);
      } catch {
        return new Response('Invalid seed', { status: 400 });
      }
    }

    const headers = new Headers({
      'Content-Type': format === 'svg' ? 'image/svg+xml' : 'image/png',
      'X-Content-Type-Options': 'nosniff',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': random
        ? 'no-store'
        : 'public, max-age=31536000, immutable',
    });

    if (req.method === 'HEAD') {
      return new Response(null, { status: 200, headers });
    }

    return new Response(
      format === 'svg' ? identicon.toSvg(size) : identicon.toPng(size),
      { headers }
    );
  },
};
