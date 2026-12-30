import { Identicon } from 'https://esm.sh/bidenticon';

const gridEl = document.getElementById('grid');

function render() {
  gridEl.innerHTML = Array.from({ length: 16 }, () => {
    const icon = Identicon.random();
    const token = icon.toToken();
    return `
      <div class="card">
        <img src="${icon.toPngDataUri(128)}" width="128" height="128" alt="${token}" />
        <div><strong>${token}</strong></div>
      </div>
    `;
  }).join('');
}

document.getElementById('rerollBtn').addEventListener('click', render);
render();
