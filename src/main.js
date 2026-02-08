import './style.css';
import { state, addJelly, purchaseUpgrade, loadGame, saveGame } from './game/GameState.js';
import * as UI from './game/UI.js';

let lastTime = 0;

function init() {
    const splash = document.querySelector('#splash-screen');
    const loading = document.querySelector('#loading-screen');
    const game = document.querySelector('#game-screen');
    const hasSave = loadGame(); // Check for saved data

    // Splash Click
    splash.addEventListener('click', () => {
        splash.classList.add('hidden');

        // If we have a save
        if (hasSave) {
            game.classList.remove('hidden');
            if (state.offlineEarnings > 0) {
                setTimeout(() => {
                    alert(`Welcome Back! You earned ${state.offlineEarnings} Jelly while away!`);
                    state.offlineEarnings = 0; // Clear it
                }, 500);
            }
        } else {
            loading.classList.remove('hidden');
            startLoading();
        }
    });

    // Game Loop
    requestAnimationFrame(gameLoop);

    // Interaction
    setupGameInteractions();

    // Navigation
    setupNavigation();

    // Auto-Save every 10 seconds
    setInterval(() => {
        saveGame();
        // Optional: Visual indicator "Saved"
    }, 10000);
}

function startLoading() {
    const bar = document.querySelector('#loading-bar');
    const loading = document.querySelector('#loading-screen');
    const game = document.querySelector('#game-screen');

    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 20; // Faster loading
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(() => {
                loading.classList.add('hidden');
                game.classList.remove('hidden');
            }, 500);
        }
        bar.style.width = `${progress}%`;
    }, 100);
}

function gameLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const deltaTime = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    // Add passive income
    if (state.jps > 0) {
        addJelly(state.jps * deltaTime);
    }

    // Update UI every frame
    UI.updateJellyDisplay();

    // If the shop is open, update the buttons enabled state occasionally
    // This is a simple but effective optimization compared to doing it every frame
    if (document.querySelector('#modal-overlay').classList.contains('visible') && Math.random() < 0.1) {
        UI.updateShopUI(); // This re-renders full list, which is heavy. 
        // In a real app, we'd update specific DOM elements. For now, it's fine.
        attachShopListeners();
    }

    requestAnimationFrame(gameLoop);
}

function setupGameInteractions() {
    const catContainer = document.querySelector('#cat-container');

    catContainer.addEventListener('pointerdown', (e) => {
        // Add Jelly
        addJelly(state.clickPower);

        // Animation
        UI.animateCatClick();

        // Floating Text
        const x = e.clientX;
        const y = e.clientY;
        UI.showFloatingText(x, y, state.clickPower);
    });
}

function setupNavigation() {
    const buttons = document.querySelectorAll('.nav-btn');
    const modal = document.querySelector('#modal-overlay');
    const closeBtn = document.querySelector('#modal-close');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.target;
            if (target === 'shop') {
                openModal('Shop');
                UI.updateShopUI();
                attachShopListeners();
            } else if (target === 'collection') {
                openModal('Collection');
                document.querySelector('.modal-body').innerHTML = '<p>Collection coming soon...</p>';
            } else if (target === 'settings') {
                openModal('Settings');
                document.querySelector('.modal-body').innerHTML = '<p>Settings coming soon...</p>';
            }
        });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
}

function openModal(title) {
    const modal = document.querySelector('#modal-overlay');
    document.querySelector('#modal-title').textContent = title;
    modal.classList.add('visible');
}

function closeModal() {
    document.querySelector('#modal-overlay').classList.remove('visible');
}

function attachShopListeners() {
    const buyBtns = document.querySelectorAll('.buy-btn');
    buyBtns.forEach(btn => {
        // Only add if not already has listener effectively (but here we re-render so it's fresh)
        btn.onclick = (e) => {
            const id = e.target.dataset.id;
            if (purchaseUpgrade(id)) {
                UI.updateShopUI();
                attachShopListeners();
            }
        };
    });
}

// Start
document.addEventListener('DOMContentLoaded', init);
