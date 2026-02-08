const SAVE_KEY = 'project_jelly_v1_save';

const defaultState = {
    jelly: 0,
    jps: 0,
    clickPower: 1,
    upgrades: [
        { id: 'desk_lamp', name: 'Cozy Lamp', cost: 10, jps: 1, count: 0 },
        { id: 'plant', name: 'Succulent', cost: 50, jps: 5, count: 0 },
        { id: 'mech_kb', name: 'Mech Keyboard', cost: 150, jps: 12, count: 0 },
        { id: 'monitor', name: 'Dual Monitor', cost: 500, jps: 30, count: 0 }
    ],
    isFirstTime: true,
    lastSave: Date.now()
};

export let state = { ...defaultState };

export function loadGame() {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            // Merge to handle new keys in updates
            state = { ...defaultState, ...parsed, isFirstTime: false };

            // Offline Calculation
            const now = Date.now();
            const lastSave = state.lastSave || now;
            const diffSeconds = (now - lastSave) / 1000;

            recalculateJPS();

            // Calculate offline earnings (e.g. 50% efficiency for now)
            if (diffSeconds > 60 && state.jps > 0) {
                const offlineGain = Math.floor(diffSeconds * state.jps * 0.5);
                if (offlineGain > 0) {
                    state.jelly += offlineGain;
                    state.offlineEarnings = offlineGain; // Store temporary for UI display
                }
            }

            return true; // Loaded successfully
        } catch (e) {
            console.error('Save file corrupted', e);
            return false;
        }
    }
    return false;
}

export function saveGame() {
    state.lastSave = Date.now();
    state.isFirstTime = false;
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

export function resetGame() {
    localStorage.removeItem(SAVE_KEY);
    state = { ...defaultState };
    recalculateJPS();
    location.reload();
}

export function addJelly(amount) {
    state.jelly += amount;
}

export function purchaseUpgrade(upgradeId) {
    const upgrade = state.upgrades.find(u => u.id === upgradeId);
    if (upgrade && state.jelly >= upgrade.cost) {
        state.jelly -= upgrade.cost;
        upgrade.count++;
        upgrade.cost = Math.floor(upgrade.cost * 1.5);
        recalculateJPS();
        saveGame();
        return true;
    }
    return false;
}

function recalculateJPS() {
    state.jps = state.upgrades.reduce((total, u) => total + (u.jps * u.count), 0);
}
