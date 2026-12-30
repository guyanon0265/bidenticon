import { Identicon, isValidToken } from 'https://esm.sh/bidenticon';

const avatar = document.getElementById('avatar');
const seedInput = document.getElementById('seedInput');
const tokenInput = document.getElementById('tokenInput');
const tokenBreakdown = document.getElementById('tokenBreakdown');
const fileInput = document.getElementById('fileInput');
const status = document.getElementById('status');

let currentIcon = Identicon.fromSeed(seedInput.value);

function updateBreakdown(token) {
  const rowsPart = token.slice(0, 5);
  const fgPart = token.slice(5, 13);
  const bgPart = token.slice(13, 21);

  tokenBreakdown.innerHTML = `
    <div class="part"><strong>${rowsPart}</strong><span>Layout</span></div>
    <div class="part"><strong>#${fgPart}</strong><span>FG RGBA</span></div>
    <div class="part"><strong>#${bgPart}</strong><span>BG RGBA</span></div>
  `;
}

function render(icon, updateToken = true) {
  currentIcon = icon;
  const token = icon.toToken();
  avatar.src = icon.toPngDataUri(256);
  if (updateToken) tokenInput.value = token;
  updateBreakdown(token);
  status.textContent = '';
}

seedInput.addEventListener('input', () => {
  render(Identicon.fromSeed(seedInput.value));
});

tokenInput.addEventListener('input', () => {
  const val = tokenInput.value.trim();
  if (isValidToken(val)) {
    seedInput.value = '';
    render(Identicon.fromToken(val), false);
  } else {
    status.textContent = 'Invalid token';
  }
});

fileInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    seedInput.value = '';
    render(Identicon.fromPng(bytes));
  } catch {
    status.textContent = 'Could not decode PNG into a bidenticon';
  }
});

document.getElementById('randomBtn').addEventListener('click', () => {
  seedInput.value = '';
  render(Identicon.random());
});

document.getElementById('downloadPngBtn').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = currentIcon.toPngDataUri(256);
  a.download = `${currentIcon.toToken()}.png`;
  a.click();
});

document.getElementById('downloadSvgBtn')?.addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = currentIcon.toSvgDataUri(256);
  a.download = `${currentIcon.toToken()}.svg`;
  a.click();
});

render(currentIcon);
