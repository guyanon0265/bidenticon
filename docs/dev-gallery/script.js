import {
  Identicon,
  isProperToken,
  isValidToken,
  normalizeToken,
} from 'https://esm.sh/bidenticon';

const seeds = ['alpha', 'beta', 'gamma', 'delta'];
const tokens = [
  '00000e7215effb280c7ff',
  '632061525eeff77ee44ff',
  '405321a1a9dff1ea125ff',
  '372451ea125ff1a1a9dff',
];

const gridEl = document.getElementById('grid');

function render() {
  const randomIcons = Array.from({ length: 8 }, () => Identicon.random());

  const items = [
    ...seeds.map((seed) => {
      const icon = Identicon.fromSeed(seed);
      return {
        label: `seed: ${seed}`,
        rawToken: icon.toToken(),
        icon,
      };
    }),
    ...tokens.map((rawToken) => ({
      label: `token: ${rawToken}`,
      rawToken,
      icon: Identicon.fromToken(rawToken),
    })),
    ...randomIcons.map((icon) => ({
      label: 'random',
      rawToken: icon.toToken(),
      icon,
    })),
  ];

  gridEl.innerHTML = items
    .map(({ label, rawToken, icon }) => {
      const proper = icon.toToken();
      const uri = icon.toPngDataUri(128);
      const lossless = Identicon.fromPngDataUri(uri).toToken();

      const valid = isValidToken(rawToken);
      const wasProper = isProperToken(rawToken);
      const match = proper === lossless ? '✅' : `❌ (${lossless})`;
      const normalizedNote = wasProper
        ? ''
        : `<div>normalized → ${normalizeToken(rawToken)}</div>`;

      return `
            <div class="card">
              <img src="${uri}" width="128" height="128" alt="${label}" />
              <div><strong>${label}</strong></div>
              <div>token: ${rawToken}</div>
              ${normalizedNote}
              <div>valid: ${valid ? '✅' : '❌'} | proper: ${wasProper ? '✅' : '⚠️'}</div>
              <div>lossless: ${match}</div>
            </div>
          `;
    })
    .join('');
}

document.getElementById('rerollBtn').addEventListener('click', render);
render();
