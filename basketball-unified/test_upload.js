const fs = require('fs');
const jsdom = require('jsdom');
const { JSDOM } = jsdom;

const html = fs.readFileSync('index.html', 'utf8');
const script = fs.readFileSync('app.js', 'utf8');

const dom = new JSDOM(html, { runScripts: "outside-only" });
const window = dom.window;
const document = window.document;

// Mock localStorage
let storage = {};
window.localStorage = {
    getItem: key => storage[key] || null,
    setItem: (key, value) => { storage[key] = value; }
};

// Polyfill prompt and alert and confirm
window.alert = console.log;
window.confirm = () => true;

// Evaluate app.js
window.eval(script);

// Simulate DOMContentLoaded
document.dispatchEvent(new window.Event('DOMContentLoaded'));

// Create a mock JSON file as from scorer.html
const testData = {
    game_id: "game_001_12345",
    metadata: {
        match_number: "001",
        date: "2026-02-22",
        time: "18:00",
        competition: "Exported Game"
    },
    teams: {
        A: { name: "Local", final_score: 55, players: [{ number: "5", name: "Player 1", points: 20 }] },
        B: { name: "Visitor", final_score: 45, players: [{ number: "10", name: "Player 2", points: 10 }] }
    },
    winner: "Local",
    mvp: { number: "5", name: "Player 1", val: 30 }
};

const file = new window.File([JSON.stringify(testData)], "game.json", { type: "application/json" });

// Simulate upload
const input = document.getElementById('game-upload-input');
Object.defineProperty(input, 'files', {
    value: [file]
});

input.dispatchEvent(new window.Event('change'));

// Need to wait for promises to resolve
setTimeout(() => {
    // Check if review modal opens
    console.log("Modal display:", document.getElementById('review-modal').classList.contains('hidden'));

    // Simulate save review
    const saveBtn = document.getElementById('save-review');
    saveBtn.click();

    console.log("LocalStorage:", window.localStorage.getItem('basketball_games'));
}, 1000);
