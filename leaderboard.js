/* ============================================
   BRAIN MASTER — LEADERBOARD & PROFILE
   ============================================ */

function renderLeaderboardRow(p, i) {
  const statusHtml = p.status === 'playing' ? '<span class="status-live">● LIVE</span>' : '<span class="status-online">● Online</span>';

  let rankClass = '';
  if (i === 0) rankClass = 'top-player';
  else if (i === 1) rankClass = 'second-player';
  else if (i === 2) rankClass = 'third-player';
  else rankClass = 'other-player';

  return `
    <div class="lb-row futuristic-card ${rankClass} ${p.isMe ? 'current-user-card' : ''}" style="animation-delay: ${i * 0.1}s">
      ${i === 0 ? '<div class="fire-aura"></div>' : ''}
      <div class="lb-rank-badge ${i === 0 ? 'gold-glow' : i === 1 ? 'silver-glow' : i === 2 ? 'bronze-glow' : ''}">
        ${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
      </div>
      <div class="lb-avatar">${p.avatar}</div>
      <div class="lb-info">
        <div class="lb-name">
          ${p.name} ${p.isMe ? '<span class="you-tag">YOU</span>' : ''}
          ${statusHtml}
        </div>
        <div class="lb-meta">${p.rank} • ${p.xp} XP</div>
      </div>
      <div class="lb-score">
        <span class="score-val">${p.score.toLocaleString()}</span>
        <div class="lb-sub-score">pts</div>
      </div>
    </div>
  `;
}

function renderLeaderboard() {
  const players = getLeaderboard();
  
  return `
    <div class="leaderboard-page fade-slide-up">
      <div class="page-back" onclick="navigate('home')">← Back to Home</div>
      
      <div class="leaderboard-header">
        <div class="stagger-item" style="animation-delay: 0.1s">
          <div class="live-arena-badge">NEURAL LOBBY ACTIVE 📡</div>
        </div>
        <div class="stagger-item" style="animation-delay: 0.2s; margin-top: 10px;">
          <h2 class="float-text">🏆 Multiplayer Arena</h2>
        </div>
        <div class="stagger-item" style="animation-delay: 0.3s">
          <p>Real-time brain power rankings. Climb the grid!</p>
        </div>
      </div>

      <div class="lb-tabs" style="margin-bottom:25px; display:flex; justify-content:center;">
        <button class="btn btn-primary glow-btn lb-tab-purple active" data-tab="friends" style="opacity: 1 !important; transform: scale(1) !important;">
          <span class="btn-text">👥 Friends Challenge</span>
        </button>
      </div>

      <div class="leaderboard-list rank-transition-list">
        ${players.map((p, i) => renderLeaderboardRow(p, i)).join('')}
      </div>
    </div>
  `;
}

function bindLeaderboard() {
  const tabs = document.querySelectorAll('.lb-tab');
  tabs.forEach(tab => {
    tab.onclick = () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      showToast(`${tab.textContent} leaderboard coming soon!`, 'info');
    };
  });
}

function renderProfile() {
  const rank = getRank();
  const nextRank = getNextRank();
  const progress = nextRank ? ((state.xp - rank.minXP) / (nextRank.minXP - rank.minXP)) * 100 : 100;

  return `
    <div class="profile-page fade-slide-up">
      <div class="page-back" onclick="navigate('home')">← Back to Home</div>
      
      <div class="profile-main-layout" style="display: flex; gap: 40px; align-items: flex-start; margin-bottom: 40px; flex-wrap: wrap;">
        
        <!-- LEFT SIDE: AVATAR PICKER -->
        <div class="profile-left-side" style="flex: 1.2; min-width: 320px;">
          <div class="section-heading"><span>🖼️ Choose Avatar</span><span class="sh-line"></span></div>
          <div class="avatar-picker-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(60px, 1fr)); gap: 12px; margin-bottom: 20px;">
            ${['👤','🧠','⚡','🤖','👑','🔥','🦁','🐉','🎯','🧩','🌀','🎮','🚀','💎','🦊','🐺','🎭','🧙','👾','🦄'].map(a => `
              <div class="avatar-pick-item ${state.playerAvatar === a ? 'selected' : ''}" onclick="window.selectEmoji('${a}')" style="font-size: 2rem; cursor: pointer; background: rgba(255,255,255,0.05); border-radius: 12px; padding: 10px; text-align: center; transition: all 0.3s;">${a}</div>
            `).join('')}
          </div>
          <button class="btn btn-secondary" style="width:100%;" onclick="document.getElementById('avatar-input').click()">📸 Upload Photo</button>
        </div>

        <!-- RIGHT SIDE: PROFILE INFO -->
        <div class="profile-right-side" style="flex: 1; min-width: 300px; text-align: center; background: rgba(255,255,255,0.03); padding: 30px; border-radius: 24px; border: 1px solid rgba(255,255,255,0.05);">
          <div class="section-heading" style="justify-content: center;"><span>👤 Your Identity</span><span class="sh-line"></span></div>
          <div class="profile-header-card" style="background: transparent; border: none; padding: 0; margin-bottom: 0;">
            <label for="avatar-input" class="profile-avatar-big" id="profile-avatar-display" style="cursor: pointer; position: relative; margin-bottom: 20px;" title="Click to change avatar">
              ${state.playerAvatar && state.playerAvatar.length > 10 ? `<img src="${state.playerAvatar}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">` : (state.playerAvatar || '👤')}
              <div class="avatar-edit-icon" style="position:absolute; bottom:0; right:10px; background:var(--accent-purple); border-radius:50%; width:32px; height:32px; display:flex; align-items:center; justify-content:center; font-size:14px; border:2px solid #020210; z-index: 10;">✏️</div>
            </label>
            <input type="file" id="avatar-input" accept="image/*" style="display: none;" onchange="window.handleAvatarUpload(event)">
            
            <h2 class="profile-name" style="cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 20px; font-size: 2rem;" onclick="editPlayerName()" title="Click to change name">
              ${state.playerName} <span style="font-size:1rem; opacity:0.7;">✏️</span>
            </h2>
            <div class="profile-rank-badge" style="margin: 15px auto;">${rank.icon} ${rank.name}</div>
            
            <div class="xp-bar-wrap" style="margin-top: 30px; max-width: 100%;">
              <div class="xp-bar-bg">
                <div class="xp-bar-fill" style="width: ${progress}%"></div>
              </div>
              <div class="xp-label">
                <span>${state.xp} XP</span>
                <span>${nextRank ? nextRank.minXP + ' XP for ' + nextRank.name : 'Max Level Reached!'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="profile-stats-grid">
        <div class="p-stat-card">
          <div class="ps-val">${state.gamesPlayed}</div>
          <div class="ps-lbl">Games Played</div>
        </div>
        <div class="p-stat-card">
          <div class="ps-val">${state.totalScore.toLocaleString()}</div>
          <div class="ps-lbl">Total Points</div>
        </div>
        <div class="p-stat-card">
          <div class="ps-val">${state.streak}</div>
          <div class="ps-lbl">Day Streak</div>
        </div>
        <div class="p-stat-card">
          <div class="ps-val">${state.coins}</div>
          <div class="ps-lbl">Coins</div>
        </div>
      </div>

      <div class="section-heading"><span>🏅 Achievements</span><span class="sh-line"></span></div>
      <div class="achievements-grid">
        ${renderLevelBadges()}
        <div class="achievement-badge ${state.gamesPlayed >= 1 ? 'unlocked' : 'locked'}">
          <span>🎯</span> First Steps
        </div>
        <div class="achievement-badge ${state.streak >= 3 ? 'unlocked' : 'locked'}">
          <span>🔥</span> Consistent
        </div>
        <div class="achievement-badge ${state.totalScore >= 5000 ? 'unlocked' : 'locked'}">
          <span>🏆</span> High Scorer
        </div>
        <div class="achievement-badge ${state.xp >= 1500 ? 'unlocked' : 'locked'}">
          <span>🧠</span> Big Brain
        </div>
      </div>

      <div style="margin-top: 40px; display:flex; justify-content: center;">
        <button class="btn btn-danger" style="max-width: 300px; width: 100%;" onclick="resetGameData()">⚠️ Reset All Progress</button>
      </div>
    </div>
  `;
}

function renderLevelBadges() {
  let totalLevelCount = 0;
  Object.values(state.progress).forEach(game => {
    Object.values(game).forEach(levels => {
      totalLevelCount += levels.length;
    });
  });

  return `
    <div class="achievement-badge ${totalLevelCount >= 5 ? 'unlocked' : 'locked'}">
      <span>🌱</span> Initiate (5 Levels)
    </div>
    <div class="achievement-badge ${totalLevelCount >= 10 ? 'unlocked' : 'locked'}">
      <span>🏛️</span> Architect (10 Levels)
    </div>
    <div class="achievement-badge ${totalLevelCount >= 20 ? 'unlocked' : 'locked'}">
      <span>👑</span> Sovereign (20 Levels)
    </div>
  `;
}

window.resetGameData = function() {
  if (confirm("Are you sure you want to reset all your progress? This cannot be undone.\nThis will also clear your name and avatar.")) {
    localStorage.clear();
    location.reload();
  }
};

window.editPlayerName = function() {
  const currentName = state.playerName;
  const modal = document.createElement('div');
  modal.className = 'modal-overlay active';
  modal.style.zIndex = '3000';
  modal.innerHTML = `
    <div class="modal-card futuristic-card" style="max-width:420px; width:100%; padding:32px; text-align:center; flex-direction:column; gap:20px;">
      <div class="modal-title-wrap">
        <h3 style="font-size:1.6rem; font-weight:800; margin-bottom:8px; display:block;">✏️ Edit Your Name</h3>
        <p style="color:var(--text-secondary); font-size:0.95rem; display:block;">Enter your new player name</p>
      </div>
      <div style="width:100%;">
        <input id="new-name-input" type="text" maxlength="20" value="${currentName}" autocomplete="off"
          style="width:100%; background:rgba(255,255,255,0.06); border:1px solid rgba(124,58,237,0.4);
                 border-radius:14px; padding:16px 20px; color:#fff; font-size:1.2rem; outline:none;
                 font-family:'Outfit',sans-serif; transition:all 0.3s;"
          onfocus="this.style.borderColor='var(--accent-cyan)'; this.style.boxShadow='0 0 15px rgba(0,229,255,0.2)';"
          onblur="this.style.borderColor='rgba(124,58,237,0.4)'; this.style.boxShadow='none';"
        />
      </div>
      <div style="display:flex; gap:14px; width:100%;">
        <button class="btn btn-secondary" style="flex:1; justify-content:center;" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
        <button class="btn btn-primary" style="flex:1; justify-content:center;" onclick="window.saveName()">💾 Save Name</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  setTimeout(() => document.getElementById('new-name-input')?.focus(), 100);
};

window.saveName = function() {
  const input = document.getElementById('new-name-input');
  const newName = input?.value.trim();
  if (!newName) { showToast('Name cannot be empty!', 'error'); return; }
  state.playerName = newName;
  localStorage.setItem('bm_player_name', newName);
  document.querySelector('.modal-overlay')?.remove();
  showToast('✅ Name updated!', 'success');
  navigate('profile');
};

window.handleAvatarUpload = function(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { showToast('Please select an image file!', 'error'); return; }
  const reader = new FileReader();
  reader.onload = function(e) {
    state.playerAvatar = e.target.result;
    localStorage.setItem('bm_player_avatar', e.target.result);
    showToast('🖼️ Avatar updated!', 'success');
    navigate('profile');
  };
  reader.readAsDataURL(file);
};

window.selectEmoji = function(emoji) {
  state.playerAvatar = emoji;
  localStorage.setItem('bm_player_avatar', emoji);
  showToast(`Avatar set to ${emoji}`, 'success');
  navigate('profile');
};
