import { Identicon } from 'bidenticon';

const DEFAULT_SIZE = 128;
const MIN_SIZE = 5;
const MAX_PNG_SIZE = 1024;
const MAX_SVG_SIZE = 4096;

const ALLOW_METHODS = 'GET, HEAD, OPTIONS';

const errorHeaders = {
  'Content-Type': 'text/plain; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'Access-Control-Allow-Origin': '*',
  'Cross-Origin-Resource-Policy': 'cross-origin',
  'Cache-Control': 'no-store',
};

export default {
  fetch(req: Request): Response {
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          Allow: ALLOW_METHODS,
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': ALLOW_METHODS,
          'Access-Control-Allow-Headers':
            req.headers.get('Access-Control-Request-Headers') ?? '*',
          'Access-Control-Max-Age': '86400',
          'Cross-Origin-Resource-Policy': 'cross-origin',
          Vary: 'Access-Control-Request-Headers',
        },
      });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: { Allow: ALLOW_METHODS, ...errorHeaders },
      });
    }

    try {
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
          headers: errorHeaders,
        });
      }

      if (format !== 'png' && format !== 'svg') {
        return new Response('Invalid format (expected PNG or SVG)', {
          status: 400,
          headers: errorHeaders,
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
          return new Response('Invalid token', {
            status: 400,
            headers: errorHeaders,
          });
        }
      } else {
        try {
          identicon = Identicon.fromSeed(seed as string);
        } catch {
          return new Response('Invalid seed', {
            status: 400,
            headers: errorHeaders,
          });
        }
      }

      const headers = new Headers({
        'Content-Type': format === 'svg' ? 'image/svg+xml' : 'image/png',
        'X-Content-Type-Options': 'nosniff',
        ...(format === 'svg' && {
          'Content-Security-Policy': "default-src 'none'; sandbox",
        }),
        'Content-Disposition': `inline; filename="identicon.${format}"`,
        'Access-Control-Allow-Origin': '*',
        'Cross-Origin-Resource-Policy': 'cross-origin',
        'Cache-Control': random
          ? 'no-store'
          : 'public, max-age=31536000, s-maxage=31536000, immutable',
      });

      if (req.method === 'HEAD') {
        return new Response(null, { status: 200, headers });
      }

      return new Response(
        format === 'svg' ? identicon.toSvg(size) : identicon.toPng(size),
        { headers }
      );
    } catch (err) {
      console.error('Failed to generate identicon:', err);
      return new Response('Internal Server Error', {
        status: 500,
        headers: errorHeaders,
      });
    }
  },
};
