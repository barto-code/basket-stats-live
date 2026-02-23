document.addEventListener('DOMContentLoaded', () => {
    // State Management
    let games = JSON.parse(localStorage.getItem('basketball_games')) || [];

    // UI Elements
    const navItems = document.querySelectorAll('.nav-item');
    const viewSections = document.querySelectorAll('.view-section');
    const viewTitle = document.getElementById('view-title');
    const uploadBtn = document.getElementById('upload-btn');
    const gameUploadInput = document.getElementById('game-upload-input');
    const recentGamesTable = document.getElementById('recent-games-table').querySelector('tbody');

    // Stats Elements
    const totalGamesCount = document.getElementById('total-games-count');
    const topTeamName = document.getElementById('top-team-name');
    const avgPointsGame = document.getElementById('avg-points-game');

    // Navigation Logic
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const view = item.dataset.view;
            if (!view) return; // Skip if no view is defined (e.g. external link)
            showView(view);

            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        });
    });

    function showView(viewId) {
        viewSections.forEach(section => {
            section.classList.add('hidden');
        });

        const targetView = document.getElementById(`${viewId}-view`);
        if (targetView) targetView.classList.remove('hidden');

        viewTitle.textContent = viewId.charAt(0).toUpperCase() + viewId.slice(1);

        if (viewId === 'teams') renderTeams();
        if (viewId === 'players') renderPlayers();
        if (viewId === 'games') renderGames();
        if (viewId === 'dashboard') updateDashboard();
    }

    // --- File Upload Logic ---
    if (uploadBtn) {
        uploadBtn.addEventListener('click', () => {
            console.log('Upload button clicked');
            gameUploadInput.click();
        });
    }

    if (gameUploadInput) {
        gameUploadInput.addEventListener('change', async (e) => {
            console.log('File input changed');
            const file = e.target.files[0];
            if (file) {
                console.log('File selected:', file.name);
                if (file.name.toLowerCase().endsWith('.json')) {
                    const gameData = await handleJSONImport(file);
                    if (gameData) {
                        openReviewModal(gameData);
                    }
                } else {
                    alert('Please upload a .json file (case-insensitive check).');
                }
            }
            gameUploadInput.value = '';
        });
    }

    // --- Drop Zone Logic ---
    const dropZone = document.getElementById('drop-zone');
    if (dropZone) {
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('drag-over');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('drag-over');
        });

        dropZone.addEventListener('drop', async (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            console.log('File dropped');
            const file = e.dataTransfer.files[0];

            if (file && file.name.toLowerCase().endsWith('.json')) {
                const gameData = await handleJSONImport(file);
                if (gameData) {
                    openReviewModal(gameData);
                }
            } else {
                alert('Please drop a valid .json game file.');
            }
        });

        dropZone.addEventListener('click', () => {
            console.log('Drop zone clicked');
            gameUploadInput.click();
        });
    }

    // --- JSON Import Handling ---
    async function handleJSONImport(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    console.log('File read successfully, parsing JSON...');
                    const json = JSON.parse(e.target.result);
                    console.log('JSON parsed:', json);

                    // Detailed Validation
                    const missingFields = [];
                    if (!json.game_id) missingFields.push('game_id');
                    if (!json.teams) missingFields.push('teams');
                    else {
                        if (!json.teams.A) missingFields.push('teams.A');
                        if (!json.teams.B) missingFields.push('teams.B');
                    }

                    if (missingFields.length > 0) {
                        const msg = "Invalid Game JSON structure. Missing: " + missingFields.join(', ');
                        console.error(msg);
                        alert(msg);
                        return resolve(null);
                    }
                    resolve(json);
                } catch (err) {
                    console.error('Error parsing JSON:', err);
                    alert("Error parsing JSON file: " + err.message);
                    resolve(null);
                }
            };
            reader.onerror = (err) => {
                console.error('FileReader error:', err);
                alert("Error reading file");
                resolve(null);
            };
            reader.readAsText(file);
        });
    }
    // Games View
    function renderGames() {
        const gamesView = document.getElementById('games-view');
        let html = `
            <div class="games-grid">
                ${games.map(game => {
            const ps = game.partial_scores || {};
            return `
                    <div class="game-card glass" id="game-card-${game.game_id}">
                        <div class="game-header">
                            <span class="game-date">${game.metadata?.date || game.data?.date}</span>
                            <div class="header-actions">
                                <span class="competition-tag">${game.metadata?.competition || game.data?.competition}</span>
                                <button class="btn-trash delete-game-btn" data-id="${game.game_id}">🗑️</button>
                            </div>
                        </div>
                        <div class="matchup-row">
                            <div class="team-info team-a">
                                <span class="team-name">${game.teams.A.name}</span>
                                <span class="team-score">${game.teams.A.final_score}</span>
                            </div>
                            <div class="vs-divider">VS</div>
                            <div class="team-info team-b">
                                <span class="team-score">${game.teams.B.final_score}</span>
                                <span class="team-name">${game.teams.B.name}</span>
                            </div>
                        </div>
                        <div class="card-partials">
                            <span class="mini-q">Q1: ${ps.q1?.A}-${ps.q1?.B}</span>
                            <span class="mini-q">Q2: ${ps.q2?.A}-${ps.q2?.B}</span>
                            <span class="mini-q">Q3: ${ps.q3?.A}-${ps.q3?.B}</span>
                            <span class="mini-q">Q4: ${ps.q4?.A}-${ps.q4?.B}</span>
                        </div>
                        <div class="game-footer">
                            <div class="game-meta-pills">
                                <span>Winner: <strong>${game.winner}</strong></span>
                                ${game.metadata?.locality ? `<span class="location-pill">📍 ${game.metadata.locality}</span>` : ''}
                            </div>
                            <button class="btn-text view-game-btn" data-id="${game.game_id}">See Full Acta</button>
                        </div>
                    </div>
                `}).join('')}
            </div>
        `;
        gamesView.innerHTML = games.length ? html : '<p class="text-muted">No games uploaded yet.</p>';

        // Add delete listeners
        gamesView.querySelectorAll('.delete-game-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                if (confirm('Are you sure you want to delete this game?')) {
                    deleteGame(id);
                }
            });
        });

        // Add view detail listeners
        gamesView.querySelectorAll('.view-game-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                renderGameDetails(btn.dataset.id);
            });
        });
    }

    // --- Teams View ---
    function renderTeams() {
        const teamsView = document.getElementById('teams-view');
        const stats = {};

        games.forEach(game => {
            ['A', 'B'].forEach(side => {
                const tName = game.teams[side].name;
                const score = game.teams[side].final_score || 0;
                const oppScore = game.teams[side === 'A' ? 'B' : 'A'].final_score || 0;
                const win = game.winner === tName;

                if (!stats[tName]) {
                    stats[tName] = { name: tName, gp: 0, w: 0, l: 0, pf: 0, pa: 0 };
                }

                stats[tName].gp++;
                if (win) stats[tName].w++; else stats[tName].l++;
                stats[tName].pf += score;
                stats[tName].pa += oppScore;
            });
        });

        const sortedTeams = Object.values(stats).sort((a, b) => b.w - a.w || (b.pf - b.pa) - (a.pf - a.pa));

        let html = `
            <div class="glass" style="overflow-x: auto;">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Team</th>
                            <th>GP</th>
                            <th>W</th>
                            <th>L</th>
                            <th>PF</th>
                            <th>PA</th>
                            <th>Diff</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sortedTeams.map(t => `
                            <tr>
                                <td class="font-bold">${t.name}</td>
                                <td>${t.gp}</td>
                                <td><span class="badge-win">${t.w}</span></td>
                                <td><span class="badge-loss">${t.l}</span></td>
                                <td>${t.pf}</td>
                                <td>${t.pa}</td>
                                <td>${t.pf - t.pa > 0 ? '+' : ''}${t.pf - t.pa}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        teamsView.innerHTML = sortedTeams.length ? html : '<p class="text-muted">No teams data available.</p>';
    }

    // --- Players View ---
    function renderPlayers() {
        const playersView = document.getElementById('players-view');
        const pStats = {};

        games.forEach(game => {
            ['A', 'B'].forEach(side => {
                const players = game.teams[side].players || [];
                const tName = game.teams[side].name;

                players.forEach(p => {
                    // Use Name + Number as unique ID (simple approach) or just Name
                    const id = `${p.number}_${p.name}`;
                    if (!pStats[id]) {
                        pStats[id] = {
                            name: p.name,
                            number: p.number,
                            team: tName, // Most recent team
                            gp: 0,
                            pts: 0,
                            fouls: 0,
                            val: 0
                        };
                    }

                    // Update stats
                    pStats[id].gp++;
                    pStats[id].pts += (p.points || 0);
                    pStats[id].fouls += (p.fouls || 0);
                    // Approximation of VAL if not stored directly on player root, check stats obj
                    const val = p.stats?.val || 0;
                    pStats[id].val += val;
                });
            });
        });

        const sortedPlayers = Object.values(pStats).sort((a, b) => b.pts - a.pts);

        let html = `
            <div class="glass" style="overflow-x: auto;">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Player</th>
                            <th>Team</th>
                            <th>GP</th>
                            <th>PTS</th>
                            <th>PPG</th>
                            <th>Fouls</th>
                            <th>Total VAL</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sortedPlayers.map(p => `
                            <tr>
                                <td>
                                    <div class="player-cell">
                                        <span class="p-num">${p.number}</span>
                                        <span class="p-name">${p.name}</span>
                                    </div>
                                </td>
                                <td>${p.team}</td>
                                <td>${p.gp}</td>
                                <td class="font-bold text-primary">${p.pts}</td>
                                <td>${(p.pts / p.gp).toFixed(1)}</td>
                                <td>${p.fouls}</td>
                                <td>${p.val}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        playersView.innerHTML = sortedPlayers.length ? html : '<p class="text-muted">No players data available.</p>';
    }

    function renderGameDetails(gameId) {
        const game = games.find(g => g.game_id === gameId);
        if (!game) return;

        const modal = document.getElementById('game-detail-modal');
        const body = document.getElementById('game-detail-body');

        const m = game.metadata || {};
        const off = m.officials || {};
        const ps = game.partial_scores || {};
        const mvp = game.mvp;

        body.innerHTML = `
            <div class="acta-full">
                <div class="acta-header">
                    <h2>ACTA DEL PARTIDO</h2>
                    <div class="meta-grid">
                        <div><strong>Competición:</strong> ${m.competition || '-'}</div>
                        <div><strong>Partido Nº:</strong> ${m.match_number || '-'}</div>
                        <div><strong>Fecha:</strong> ${m.date || '-'}</div>
                        <div><strong>Localidad:</strong> ${m.locality || '-'}</div>
                    </div>
                    ${mvp ? `
                    <div class="mvp-banner glass" style="margin-top: 1rem; border: 1px solid #fbbf24; color: #fbbf24; text-align: center; padding: 10px;">
                        <h3>🏆 MVP DEL PARTIDO 🏆</h3>
                        <div style="font-size: 1.2rem; font-weight: bold;">${mvp.number} - ${mvp.name} (${mvp.team})</div>
                        <div style="font-size: 0.9rem;">VAL: <strong>${mvp.val}</strong></div>
                    </div>
                    ` : ''}
                </div>

                <div class="scoring-summary glass">
                    <h3>PARCIALES (Cuartos)</h3>
                    <div class="partials-grid">
                        <div class="p-col"><span>Q1</span><strong>${ps.q1?.A || 0}-${ps.q1?.B || 0}</strong></div>
                        <div class="p-col"><span>Q2</span><strong>${ps.q2?.A || 0}-${ps.q2?.B || 0}</strong></div>
                        <div class="p-col"><span>Q3</span><strong>${ps.q3?.A || 0}-${ps.q3?.B || 0}</strong></div>
                        <div class="p-col"><span>Q4</span><strong>${ps.q4?.A || 0}-${ps.q4?.B || 0}</strong></div>
                    </div>
                </div>

                <div class="teams-comparison">
                    <div class="team-panel">
                        <h3>EQUIPO A: ${game.teams.A.name}</h3>
                        <table>
                            <thead><tr><th>Nº</th><th>Jugador</th><th>PTS</th><th>F</th></tr></thead>
                            <tbody>
                                ${game.teams.A.players.map(p => `<tr><td>${p.number}</td><td>${p.name}</td><td>${p.points}</td><td>${p.fouls}</td></tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div class="team-panel">
                        <h3>EQUIPO B: ${game.teams.B.name}</h3>
                        <table>
                            <thead><tr><th>Nº</th><th>Jugador</th><th>PTS</th><th>F</th></tr></thead>
                            <tbody>
                                ${game.teams.B.players.map(p => `<tr><td>${p.number}</td><td>${p.name}</td><td>${p.points}</td><td>${p.fouls}</td></tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="finals-footer glass">
                    <h3>Tanteo Final: ${game.teams.A.final_score} - ${game.teams.B.final_score}</h3>
                    <p>Ganador: <strong>${game.winner}</strong></p>
                    <div class="officials-footer">
                        <small>Árbitro Principal: ${off.referee_1 || '-'}</small>
                        <small>Árbitro Auxiliar: ${off.referee_2 || '-'}</small>
                    </div>
                </div>
            </div>
        `;

        modal.classList.remove('hidden');
    }

    // ... (unchanged code) ...

    // --- Review Modal Logic ---
    const reviewModal = document.getElementById('review-modal');
    let currentGameData = null;

    function openReviewModal(data) {
        currentGameData = data;

        // Populate Inputs
        document.getElementById('review-match-id-input').value = data.metadata?.match_number || '';
        document.getElementById('review-team-a-name').value = data.teams.A.name;
        document.getElementById('review-team-a-score').value = data.teams.A.final_score;
        document.getElementById('review-team-b-name').value = data.teams.B.name;
        document.getElementById('review-team-b-score').value = data.teams.B.final_score;

        // Populate MVP if input exists
        const mvpInput = document.getElementById('review-mvp-input');
        if (mvpInput && data.mvp) {
            mvpInput.value = `${data.mvp.number} - ${data.mvp.name} (${data.mvp.val} VAL)`;
        } else if (mvpInput) {
            mvpInput.value = "N/A";
        }

        // Populate Players A
        const tbodyA = document.getElementById('table-players-a').querySelector('tbody');
        tbodyA.innerHTML = '';
        (data.teams.A.players || []).forEach(p => addPlayerRow(tbodyA, p));

        // Populate Players B
        const tbodyB = document.getElementById('table-players-b').querySelector('tbody');
        tbodyB.innerHTML = '';
        (data.teams.B.players || []).forEach(p => addPlayerRow(tbodyB, p));

        // Reset Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.add('hidden'));
        document.querySelector('.tab-btn[data-tab="summary"]').classList.add('active');
        document.getElementById('tab-summary').classList.remove('hidden');

        reviewModal.classList.remove('hidden');
    }

    // Tab Switching Logic
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));

            btn.classList.add('active');
            const tabId = `tab-${btn.dataset.tab}`;
            document.getElementById(tabId).classList.remove('hidden');
        });
    });

    function addPlayerRow(tbody, player) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="text" class="review-p-num" value="${player.number || ''}" style="width: 40px;"></td>
            <td><input type="text" class="review-p-name" value="${player.name || ''}"></td>
            <td><input type="number" class="review-p-pts" value="${player.points || 0}" style="width: 60px;"></td>
            <td><input type="number" class="review-p-fls" value="${player.fouls || 0}" style="width: 50px;"></td>
            <td><button class="btn-trash remove-row">×</button></td>
        `;
        row.querySelector('.remove-row').onclick = () => row.remove();
        tbody.appendChild(row);
    }

    // Add Player Buttons
    const btnAddA = document.getElementById('add-player-a');
    if (btnAddA) btnAddA.onclick = () => {
        addPlayerRow(document.getElementById('table-players-a').querySelector('tbody'), { number: '', name: 'New Player', points: 0, fouls: 0 });
    };

    const btnAddB = document.getElementById('add-player-b');
    if (btnAddB) btnAddB.onclick = () => {
        addPlayerRow(document.getElementById('table-players-b').querySelector('tbody'), { number: '', name: 'New Player', points: 0, fouls: 0 });
    };

    // Scrape data from table
    function scrapePlayersFromTable(tableId) {
        const rows = document.getElementById(tableId).querySelectorAll('tbody tr');
        return Array.from(rows).map(row => {
            const inputs = row.querySelectorAll('input');
            return {
                number: inputs[0].value,
                name: inputs[1].value,
                points: parseInt(inputs[2].value) || 0,
                fouls: parseInt(inputs[3].value) || 0
            };
        });
    }

    // Save Review
    const btnSaveReview = document.getElementById('save-review');
    if (btnSaveReview) {
        btnSaveReview.addEventListener('click', () => {
            if (!currentGameData) return;

            // Update Metadata
            currentGameData.metadata.match_number = document.getElementById('review-match-id-input').value;
            currentGameData.teams.A.name = document.getElementById('review-team-a-name').value;
            currentGameData.teams.A.final_score = parseInt(document.getElementById('review-team-a-score').value) || 0;
            currentGameData.teams.B.name = document.getElementById('review-team-b-name').value;
            currentGameData.teams.B.final_score = parseInt(document.getElementById('review-team-b-score').value) || 0;

            // Scrape Players
            currentGameData.teams.A.players = scrapePlayersFromTable('table-players-a');
            currentGameData.teams.B.players = scrapePlayersFromTable('table-players-b');

            // Winner logic
            currentGameData.winner = currentGameData.teams.A.final_score > currentGameData.teams.B.final_score ? currentGameData.teams.A.name : currentGameData.teams.B.name;

            // Ensure partial scores exist if missing
            if (!currentGameData.partial_scores) {
                currentGameData.partial_scores = {
                    q1: { A: 0, B: 0 }, q2: { A: 0, B: 0 }, q3: { A: 0, B: 0 },
                    q4: { A: currentGameData.teams.A.final_score, B: currentGameData.teams.B.final_score }
                };
            }

            saveGame(currentGameData);
            reviewModal.classList.add('hidden');
            currentGameData = null;
        });
    }

    const btnCancelReview = document.getElementById('cancel-review');
    if (btnCancelReview) {
        btnCancelReview.addEventListener('click', () => {
            if (confirm("Discard pending game data?")) {
                reviewModal.classList.add('hidden');
                currentGameData = null;
            }
        });
    }

    // --- Core Data Handling ---

    function saveGame(gameData) {
        // Ensure valid ID
        if (!gameData.game_id) gameData.game_id = `game_${Date.now()}`;

        // Check for duplicates
        const existingIndex = games.findIndex(g => g.game_id === gameData.game_id);
        if (existingIndex >= 0) {
            if (confirm("Game with this ID already exists. Overwrite?")) {
                games[existingIndex] = gameData;
            } else {
                return; // Cancel save
            }
        } else {
            games.push(gameData);
        }

        localStorage.setItem('basketball_games', JSON.stringify(games));
        updateDashboard();
        renderGames();
        alert('Game Saved Successfully!');
        showView('games');
    }

    function deleteGame(gameId) {
        games = games.filter(g => g.game_id !== gameId);
        localStorage.setItem('basketball_games', JSON.stringify(games));
        updateDashboard();
        renderGames();
        // Also refresh other views if they are active
        const activeView = document.querySelector('.nav-item.active').dataset.view;
        if (activeView === 'teams') renderTeams();
        if (activeView === 'players') renderPlayers();
    }

    // Dashboard Updates
    function updateDashboard() {
        if (games.length === 0) {
            totalGamesCount.textContent = '0';
            topTeamName.textContent = '-';
            avgPointsGame.textContent = '0';
            recentGamesTable.innerHTML = '';
            return;
        }

        totalGamesCount.textContent = games.length;

        // Calculate Top Team (most wins)
        const teamWins = {};
        let totalPoints = 0;

        games.forEach(game => {
            const winner = game.winner;
            if (winner) teamWins[winner] = (teamWins[winner] || 0) + 1;
            totalPoints += (game.teams.A.final_score || 0) + (game.teams.B.final_score || 0);
        });

        let topTeam = '-';
        if (Object.keys(teamWins).length > 0) {
            topTeam = Object.keys(teamWins).reduce((a, b) => teamWins[a] > teamWins[b] ? a : b);
        }
        topTeamName.textContent = topTeam;

        avgPointsGame.textContent = (totalPoints / (games.length * 2)).toFixed(1);

        renderRecentGames();
    }

    function renderRecentGames() {
        recentGamesTable.innerHTML = '';
        const displayGames = [...games].reverse().slice(0, 5);

        displayGames.forEach(game => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${game.metadata?.date || '-'}</td>
                <td>${game.teams.A.name} vs ${game.teams.B.name}</td>
                <td>${game.teams.A.final_score} - ${game.teams.B.final_score}</td>
                <td><span class="status-badge">Completed</span></td>
                <td>
                    <button class="btn-trash delete-game-btn" data-id="${game.game_id}">🗑️</button>
                </td>
            `;
            // Add listener immediately to avoid delegation issues or just use delegation in parent
            row.querySelector('.delete-game-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm('Delete this game?')) {
                    deleteGame(game.game_id);
                }
            });
            recentGamesTable.appendChild(row);
        });
    }

    // Initialization
    updateDashboard();
    initCharts();

});

// Chart.js Setup
function initCharts() {
    const ctx = document.getElementById('pointsTrendChart').getContext('2d');

    // This would be populated from 'games' state in a real scenario
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Avg Points',
                data: [65, 59, 80, 81, 56, 75],
                borderColor: '#fbbf24',
                backgroundColor: 'rgba(251, 191, 36, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
            }
        }
    });
}
