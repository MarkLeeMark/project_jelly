import { state } from './GameState.js';

export function updateJellyDisplay() {
    const jellyCount = document.querySelector('.jelly-count');
    const jpsDisplay = document.querySelector('#jps-count');
    if (jellyCount) {
        jellyCount.textContent = Math.floor(state.jelly).toLocaleString();
    }
    if (jpsDisplay) {
        jpsDisplay.textContent = state.jps.toFixed(1);
    }
}

export function showFloatingText(x, y, text) {
    const el = document.createElement('div');
    el.className = 'floating-number';
    el.textContent = `+${text}`;

    document.body.appendChild(el);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;

    setTimeout(() => {
        el.remove();
    }, 1000);
}

export function animateCatClick() {
    const cat = document.querySelector('.cat-placeholder');
    if (cat) {
        // Reset animation hack
        cat.style.transform = 'scale(0.95)';
        setTimeout(() => {
            cat.style.transform = 'scale(1)';
        }, 50);
    }
}

export function updateShopUI() {
    const container = document.querySelector('.modal-body');
    container.innerHTML = '<h3>Upgrades</h3>';

    const list = document.createElement('div');
    list.className = 'upgrade-list';

    state.upgrades.forEach(u => {
        const item = document.createElement('div');
        item.className = 'upgrade-item';
        item.style.padding = '12px';
        item.style.border = '1px solid rgba(255,255,255,0.1)';
        item.style.marginBottom = '8px';
        item.style.borderRadius = '12px';
        item.style.background = 'rgba(255,255,255,0.05)';
        item.style.display = 'flex';
        item.style.justifyContent = 'space-between';
        item.style.alignItems = 'center';

        item.innerHTML = `
      <div>
        <strong style="color: var(--color-accent-mint); font-size: 1.1em;">${u.name}</strong> 
        <span style="color: var(--color-text-dim); font-size: 0.9em;">(Lv. ${u.count})</span><br>
        <small style="color: var(--color-text-dim);">+${u.jps} JPS</small>
      </div>
      <button class="buy-btn" data-id="${u.id}" 
        style="
          background: ${state.jelly >= u.cost ? 'var(--color-accent-jelly)' : '#555'};
          color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer;
        "
        ${state.jelly < u.cost ? 'disabled' : ''}>
        ${u.cost} Jelly
      </button>
    `;

        list.appendChild(item);
    });

    container.appendChild(list);
}
