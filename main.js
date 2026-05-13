/* ============================================
   BRAIN MASTER — MAIN GAME ENGINE
   ============================================ */

// ─── STATE ────────────────────────────────────
const state = {
  page: 'home',
  coins: parseInt(localStorage.getItem('bm_coins') || '100'),
  xp: parseInt(localStorage.getItem('bm_xp') || '0'),
  streak: Math.min(parseInt(localStorage.getItem('bm_streak') || '1'), 3),
  dailySpins: parseInt(localStorage.getItem('bm_daily_spins') || '3'),
  playerName: localStorage.getItem('bm_player_name') || 'Brain Master Player',
  playerAvatar: localStorage.getItem('bm_player_avatar') || '',
  hintsLeft: 3,
  currentCategory: null,
  currentGameType: null,
  currentDifficulty: 'easy',
  isDifficultySelected: false,
  currentLevel: 1,
  score: 0,
  timer: 0,
  timerInterval: null,
  gamesPlayed: parseInt(localStorage.getItem('bm_games') || '0'),
  totalScore: parseInt(localStorage.getItem('bm_total_score') || '0'),
  lastLogin: localStorage.getItem('bm_last_login') || '',
  puzzle: null,
  selectedSudokuCell: null,
  memoryFlipped: [],
  memoryMatched: [],
  memoryLock: false,
  previousRankName: localStorage.getItem('bm_rank') || 'Beginner',
  combo: 0,
  progress: JSON.parse(localStorage.getItem('bm_progress') || '{}'),
  stars: JSON.parse(localStorage.getItem('bm_stars') || '{}'),
  questionsAnswered: 0,
  questionsPerLevel: 5, 
  globalVideoIdx: 0,
};

const GLOBAL_VIDEOS = ['bg-only.mp4'];

// Check if we need to force reset spins for today (one-time fix)
if (state.lastLogin === new Date().toDateString() && localStorage.getItem('bm_daily_spins') === null) {
  state.dailySpins = 3;
  localStorage.setItem('bm_daily_spins', '3');
}

const RANKS = [
  { name: 'Beginner', minXP: 0, icon: '🌱' },
  { name: 'Smart', minXP: 200, icon: '💡' },
  { name: 'Pro', minXP: 600, icon: '⚡' },
  { name: 'Master', minXP: 1500, icon: '🔥' },
  { name: 'Genius', minXP: 3000, icon: '🧠' },
];

const WIN_MSGS_EARLY = ['Good Job! 👍', 'Nice Work! ✨', 'Great Start! 🚀', 'Keep Going! 🌈'];
const WIN_MSGS_MID = ['Unstoppable! ⚡', 'Brilliant! 🧠', 'Excellent! 🌟', 'On Fire! 🔥'];
const WIN_MSGS_LATE = ['Neural Master! 🏆', 'Godlike Focus! 🌌', 'Ultimate Genius! ✨', 'Absolute Legend! 👑'];
const LOSE_MSGS = ['Try again 😄', 'Almost there!', 'Keep going! 💪', 'So close! 🎯'];

const UNLOCK_THRESHOLDS = {
  // Logic
  'pattern': 0,
  'oddone': 100,
  'sequence': 400,
  'reflextap': 1000,
  'wordscramble': 1800,
  // Memory
  'cardmatch': 0,
  // Number
  'sudoku': 0,
  'quickmath': 200,
  'missingnumber': 600
};

// ─── HELPERS ──────────────────────────────────
function saveState() {
  localStorage.setItem('bm_coins', state.coins);
  localStorage.setItem('bm_xp', state.xp);
  localStorage.setItem('bm_streak', state.streak);
  localStorage.setItem('bm_games', state.gamesPlayed);
  localStorage.setItem('bm_total_score', state.totalScore);
  localStorage.setItem('bm_daily_spins', state.dailySpins);
  localStorage.setItem('bm_progress', JSON.stringify(state.progress));
  localStorage.setItem('bm_stars', JSON.stringify(state.stars));
}

function getWinMessage() {
  const lvl = state.currentLevel;
  if (lvl <= 5) return rand(WIN_MSGS_EARLY);
  if (lvl <= 12) return rand(WIN_MSGS_MID);
  return rand(WIN_MSGS_LATE);
}

function getRank() {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (state.xp >= RANKS[i].minXP) return RANKS[i];
  }
  return RANKS[0];
}

function getNextRank() {
  const r = getRank();
  const idx = RANKS.findIndex(x => x.name === r.name);
  return RANKS[idx + 1] || null;
}

function updateHUD() {
  const currentRank = getRank();
  const nextRank = getNextRank();
  
  if (document.getElementById('rank-display')) document.getElementById('rank-display').textContent = `${currentRank.icon} ${currentRank.name}`;
  if (document.getElementById('xp-display')) document.getElementById('xp-display').textContent = `${state.xp} XP`;
  if (document.getElementById('coin-display')) document.getElementById('coin-display').textContent = state.coins;
  if (document.getElementById('streak-display')) document.getElementById('streak-display').textContent = state.streak;

  const bar = document.getElementById('header-xp-fill');
  if (bar && nextRank) {
    const min = currentRank.minXP;
    const max = nextRank.minXP;
    const progress = Math.min(100, Math.max(0, ((state.xp - min) / (max - min)) * 100));
    bar.style.width = `${progress}%`;
  } else if (bar) {
    bar.style.width = '100%';
  }

  if (currentRank.name !== state.previousRankName) {
    triggerLevelUp(currentRank);
    state.previousRankName = currentRank.name;
    localStorage.setItem('bm_rank', state.previousRankName);
  }

  // Update header profile avatar
  const navProfile = document.getElementById('nav-profile');
  if (navProfile) {
    if (state.playerAvatar && state.playerAvatar.length > 10) {
      navProfile.innerHTML = `<img src="${state.playerAvatar}" style="width:28px; height:28px; border-radius:50%; object-fit:cover; display:block;">`;
    } else {
      navProfile.textContent = state.playerAvatar || '👤';
    }
  }
}

function triggerLevelUp(rank) {
  if (typeof SoundEngine !== 'undefined') SoundEngine.playWin();
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay fade-in';
  overlay.style.zIndex = '5000';
  overlay.innerHTML = `
    <div class="modal level-up-modal">
      <div class="level-up-explosion"></div>
      <div class="badge-unlock-anim">${rank.icon}</div>
      <h2 class="neon-glow">RANK UP!</h2>
      <h3 style="color:var(--accent-cyan); margin-bottom:10px;">You are now a ${rank.name}</h3>
      <p style="color:var(--text-secondary); margin-bottom:20px;">Your neural capacity has expanded.</p>
      <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove()">CONTINUE 🚀</button>
    </div>
  `;
  document.body.appendChild(overlay);
  launchConfetti();
  showToast(`Rank Up! You are now a ${rank.name}`, 'gold');
}

function showToast(msg, type = 'info', duration = 2800) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  container.appendChild(t);
  setTimeout(() => { t.classList.add('hide'); setTimeout(() => t.remove(), 400); }, duration);
}

function navigate(page) {
  window.scrollTo(0, 0);
  if (page === 'game') {
    showPortalTransition(() => {
      state.page = page;
      clearInterval(state.timerInterval);
      render();
    });
  } else {
    state.page = page;
    clearInterval(state.timerInterval);
    render();
  }
}

const SoundEngine = {
  ctx: null,
  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
  },
  playHover() {
    this.init(); if (this.ctx.state === 'suspended') this.ctx.resume();
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    
    // Futuristic holographic UI arpeggio
    osc.type = 'square';
    osc.frequency.setValueAtTime(1046.50, now);        // C6
    osc.frequency.setValueAtTime(1318.51, now + 0.03); // E6
    osc.frequency.setValueAtTime(1567.98, now + 0.06); // G6
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(4000, now);
    filter.frequency.exponentialRampToValueAtTime(400, now + 0.12);
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.03, now + 0.01); // Quick attack
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12); // Smooth decay
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.15);
  },
  playWin() {
    this.init(); if (this.ctx.state === 'suspended') this.ctx.resume();
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.1);
      gain.gain.setValueAtTime(0, now + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.1, now + i * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.4);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now + i * 0.1); osc.stop(now + i * 0.1 + 0.5);
    });
  },
  playLose() {
    this.init(); if (this.ctx.state === 'suspended') this.ctx.resume();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.linearRampToValueAtTime(50, now + 0.8);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.8);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(); osc.stop(now + 0.8);
  }
};

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffleArr(arr) { return [...arr].sort(() => Math.random() - 0.5); }

// ─── CONFETTI ─────────────────────────────────
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * -200,
    r: Math.random() * 8 + 4, d: Math.random() * 80 + 40,
    color: ['#00FF88','#FF3CAC','#FFFFFF','#00FF88','#FF3CAC'][Math.floor(Math.random()*5)],
    tilt: Math.random() * 10 - 10, speed: Math.random() * 3 + 1,
  }));
  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.beginPath(); ctx.fillStyle = p.color;
      ctx.ellipse(p.x, p.y, p.r, p.r * 0.4, p.tilt, 0, Math.PI * 2);
      ctx.fill();
      p.y += p.speed; p.x += Math.sin(frame * 0.01 + p.d) * 0.8;
      if (p.y > canvas.height) { p.y = -20; p.x = Math.random() * canvas.width; }
    });
    frame++;
    if (frame < 200) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

// ─── LIVE MULTIPLAYER SIMULATION ──────────────
const BOT_PLAYERS = [
  { name: 'AlphaZero', avatar: '🤖', rank: 'Genius', score: 9820, xp: 4200, status: 'playing' },
  { name: 'BrainStorm', avatar: '⚡', rank: 'Master', score: 7640, xp: 2800, status: 'online' },
  { name: 'PuzzleKing', avatar: '👑', rank: 'Master', score: 6510, xp: 2200, status: 'playing' },
  { name: 'NeuroPro', avatar: '🔥', rank: 'Pro', score: 5430, xp: 1600, status: 'online' },
  { name: 'MindBender', avatar: '🌀', rank: 'Pro', score: 4870, xp: 1200, status: 'playing' },
  { name: 'LogicLord', avatar: '🧩', rank: 'Smart', score: 3990, xp: 850, status: 'online' },
  { name: 'QuickThinker', avatar: '⚡', rank: 'Smart', score: 3210, xp: 600, status: 'playing' },
  { name: 'ZenMaster', avatar: '🧘', rank: 'Pro', score: 4500, xp: 1100, status: 'playing' },
];

function initMultiplayerSimulation() {
  setInterval(() => {
    BOT_PLAYERS.forEach(p => {
      if (p.status === 'playing' && Math.random() > 0.7) {
        p.score += Math.floor(Math.random() * 150) + 50;
        if (state.page === 'leaderboard') {
            const list = document.querySelector('.rank-transition-list');
            if (list) {
              const players = getLeaderboard();
              list.innerHTML = players.map((p, i) => renderLeaderboardRow(p, i)).join('');
            }
        }
      }
    });
  }, 4000);
}

function getLeaderboard() {
  const avatarHtml = state.playerAvatar && state.playerAvatar.length > 10 
    ? `<img src="${state.playerAvatar}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">` 
    : (state.playerAvatar || '👤');
  
  const me = { 
    name: state.playerName, 
    avatar: avatarHtml, 
    rank: getRank().name, 
    score: state.totalScore, 
    xp: state.xp, 
    isMe: true, 
    status: 'online' 
  };
  const all = [...BOT_PLAYERS, me];
  return all.sort((a, b) => b.score - a.score);
}

// ─── DAILY LOGIN REWARD ───────────────────────
function checkDailyReward() {
  const today = new Date().toDateString();
  if (state.lastLogin !== today) {
    state.streak = Math.min(state.streak + 1, 3);
    state.dailySpins = 3; // Fixed at 3 spins per day as requested
    state.lastLogin = today;
    localStorage.setItem('bm_last_login', today);
    saveState();
    // setTimeout(() => showDailyRewardModal(), 800);
  }
}

// ─── SPIN WHEEL ───────────────────────────────
const WHEEL_SEGMENTS = [
  { label: '50 XP',      badge: 'reward-xp',     color: '#00f5ff', textColor: '#000000', type: 'xp',     value: 50  },
  { label: '30 Coins',   badge: 'reward-coins',  color: '#a855f7', textColor: '#FFFFFF', type: 'coins',  value: 30  },
  { label: '100 XP',     badge: 'reward-xp',     color: '#ff2e92', textColor: '#FFFFFF', type: 'xp',     value: 100 },
  { label: 'BONUS GAME', badge: 'reward-game',   color: '#ffb800', textColor: '#000000', type: 'game',   value: 0   },
  { label: '75 Coins',   badge: 'reward-coins',  color: '#00f5ff', textColor: '#000000', type: 'coins',  value: 75  },
  { label: '2× Streak',  badge: 'reward-streak', color: '#a855f7', textColor: '#FFFFFF', type: 'streak', value: 2   },
  { label: '150 XP',     badge: 'reward-xp',     color: '#ff2e92', textColor: '#FFFFFF', type: 'xp',     value: 150 },
  { label: '50 Coins',   badge: 'reward-coins',  color: '#ffb800', textColor: '#000000', type: 'coins',  value: 50  },
];

function showDailyRewardModal() {
  const overlay = document.createElement('div');
  overlay.id = 'wheel-overlay';
  overlay.className = 'modal-overlay wheel-overlay';
  
  const canSpin = state.dailySpins > 0;
  
  overlay.innerHTML = `
    <div class="wheel-modal">
      <button class="modal-close" id="wheel-close-btn">&times;</button>
      <div class="wheel-header">
        <div class="wheel-title-badge">🎁 Daily Rewards</div>
        <h2 class="wheel-title">Wheel of Fortune</h2>
        <p class="wheel-sub" id="wheel-spins-left">🔥 Spins Remaining: <span style="color:var(--accent-cyan); font-weight:800;">${state.dailySpins}</span></p>
      </div>
      <div class="wheel-scene">
        <div class="wheel-glow-ring"></div>
        <canvas id="wheel-canvas" width="320" height="320"></canvas>
        <div class="wheel-pointer">▼</div>
      </div>
      <div id="wheel-reward-display" class="wheel-reward-display" style="display:none"></div>
      <button class="btn btn-primary btn-lg glow-btn wheel-spin-btn ${!canSpin ? 'locked-diff' : ''}" id="wheel-spin-btn" ${!canSpin ? 'disabled' : ''}>
        <span class="btn-text">${canSpin ? '🎰 Spin Now!' : '⌛ Next Spin Tomorrow'}</span>
      </button>
    </div>
    <div id="light-burst" class="light-burst" style="display:none"></div>`;
  document.body.appendChild(overlay);
  setTimeout(() => overlay.classList.add('active'), 50);

  const canvas = document.getElementById('wheel-canvas');
  const ctx = canvas.getContext('2d');
  const SEG = WHEEL_SEGMENTS;
  const ARC = (Math.PI * 2) / SEG.length;
  let currentAngle = 0;
  let spinning = false;

  function drawWheel(angle) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2, cy = canvas.height / 2, r = 148;

    SEG.forEach((seg, i) => {
      const start = angle + i * ARC;
      const end   = start + ARC;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, start, end); ctx.closePath();
      ctx.fillStyle = seg.color; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; ctx.stroke();
      const grad = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
      grad.addColorStop(0, 'rgba(255,255,255,0.15)'); grad.addColorStop(1, 'rgba(0,0,0,0.2)');
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, start, end); ctx.closePath();
      ctx.fillStyle = grad; ctx.fill();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(start + ARC / 2); ctx.textAlign = 'right';
      ctx.fillStyle = seg.textColor; ctx.font = 'bold 13px Cinzel, serif';
      ctx.fillText(seg.label, r - 10, 4); ctx.restore();
    });

    const hubGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 28);
    hubGrad.addColorStop(0, '#1e1b4b'); hubGrad.addColorStop(1, '#0f0f2e');
    ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.fillStyle = hubGrad; ctx.fill();
    ctx.strokeStyle = 'rgba(124,58,237,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Cinzel, serif'; ctx.textAlign = 'center';
    ctx.textBaseline = 'middle'; ctx.fillText('NODE', cx, cy);
  }

  drawWheel(currentAngle);

  const spinBtn = document.getElementById('wheel-spin-btn');
  spinBtn.onclick = () => {
    if (spinning || state.dailySpins <= 0) return;
    state.dailySpins--;
    saveState();
    const spinsEl = document.getElementById('wheel-spins-left');
    if (spinsEl) spinsEl.innerHTML = `🔥 Spins Remaining: <span style="color:var(--accent-cyan); font-weight:800;">${state.dailySpins}</span>`;
    spinning = true;
    spinBtn.disabled = true;
    spinBtn.querySelector('.btn-text').textContent = '⏳ Spinning…';

    const winIndex = Math.floor(Math.random() * SEG.length);
    // No random offset — land exactly on the chosen segment's centre
    const targetAngle = Math.PI * 1.5 - (winIndex * ARC + ARC / 2);
    const normalizedCurrent = ((currentAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const angleDiff = ((targetAngle - normalizedCurrent) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const totalSpin = Math.PI * 2 * (5 + Math.floor(Math.random() * 3)) + angleDiff;
    const duration    = 4500;
    const startAngle  = currentAngle;
    const startTime   = performance.now();

    function easeOut(t) { return 1 - Math.pow(1 - t, 4); }
    function animate(now) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      currentAngle = startAngle + totalSpin * easeOut(t);
      drawWheel(currentAngle);
      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        spinning = false;
        currentAngle = currentAngle % (Math.PI * 2);
        // Derive actual winning index from the final angle so display always matches visual
        const POINTER_ANGLE = Math.PI * 1.5; // pointer is at top (270°)
        const normalised = ((POINTER_ANGLE - currentAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const actualIndex = Math.floor(normalised / ARC) % SEG.length;
        applyWheelReward(actualIndex, overlay);
      }
    }
    requestAnimationFrame(animate);
  };

  document.getElementById('wheel-close-btn').onclick = () => overlay.remove();
}

function applyWheelReward(index, overlay) {
  const seg = WHEEL_SEGMENTS[index];
  if      (seg.type === 'xp')     { state.xp     += seg.value; }
  else if (seg.type === 'coins')  { state.coins  += seg.value; }
  else if (seg.type === 'streak') { 
    state.streak = Math.min(state.streak + 1, 3); 
    state.dailySpins = 3;
  } else if (seg.type === 'game') {
    // BONUS GAME: award XP + coins and unlock a free game session
    state.xp     += 200;
    state.coins  += 100;
    state.bonusGameReady = true;
  }
  saveState(); updateHUD();
  if (typeof triggerBrainBoost === 'function') triggerBrainBoost();

  const burst = document.getElementById('light-burst');
  burst.style.display = 'block';
  burst.style.background = `radial-gradient(circle, ${seg.color}99 0%, transparent 70%)`;
  setTimeout(() => { burst.style.display = 'none'; }, 800);
  launchConfetti();

  const display = document.getElementById('wheel-reward-display');
  display.style.display = 'flex';

  if (seg.type === 'game') {
    display.innerHTML = `
      <div class="wrd-icon"><div class="reward-badge reward-game" style="width:64px; height:64px;"></div></div>
      <div class="wrd-text">
        <div class="wrd-label" style="color:var(--accent-gold); font-weight:900;">🏆 JACKPOT!</div>
        <div class="wrd-value" style="color:${seg.color}">BONUS GAME UNLOCKED</div>
        <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:4px;">+200 XP &amp; +100 Coins awarded!</div>
      </div>`;
  } else {
    display.innerHTML = `
      <div class="wrd-icon"><div class="reward-badge ${seg.badge}" style="width:64px; height:64px;"></div></div>
      <div class="wrd-text">
        <div class="wrd-label">🎉 You Won!</div>
        <div class="wrd-value" style="color:${seg.color}">${seg.label}</div>
      </div>`;
  }
  display.classList.add('wrd-pop');

  const btn = document.getElementById('wheel-spin-btn');
  btn.disabled = false;

  if (seg.type === 'game') {
    btn.querySelector('.btn-text').textContent = '🎮 Play Bonus Game!';
    btn.style.background = 'linear-gradient(135deg, var(--color-a1), var(--color-a2))';
    btn.onclick = () => {
      overlay.remove();
      showToast('🎮 Bonus Game Unlocked! +200 XP +100 Coins!', 'gold');
      // Navigate to game selection for a free bonus session
      navigate('select');
    };
  } else {
    btn.querySelector('.btn-text').textContent = '✨ Claim & Continue';
    btn.onclick = () => { overlay.remove(); showToast(`You won ${seg.label}!`, 'gold'); };
  }
}

// ─── TIMER ────────────────────────────────────
function startTimer(seconds) {
  state.timer = seconds;
  clearInterval(state.timerInterval);
  updateTimerDisplay();
  state.timerInterval = setInterval(() => {
    state.timer--;
    updateTimerDisplay();
    if (state.timer <= 0) { clearInterval(state.timerInterval); handleTimeUp(); }
  }, 1000);
}

function updateTimerDisplay() {
  const el = document.getElementById('timer-el');
  if (!el) return;
  const m = Math.floor(state.timer / 60).toString().padStart(2, '0');
  const s = (state.timer % 60).toString().padStart(2, '0');
  el.textContent = `⏱ ${m}:${s}`;
  el.classList.remove('timer-urgent', 'warning');
  if (state.timer <= 10) el.classList.add('timer-urgent');
  else if (state.timer <= 20) el.classList.add('warning');
}

function handleTimeUp() {
  showToast("⏰ Time's up!", 'error');
  setTimeout(() => showResultScreen(false), 800);
}

function updateHUD() {
  const rank = getRank();
  const rankDisplay = document.getElementById('rank-display');
  const xpDisplay = document.getElementById('xp-display');
  const coinDisplay = document.getElementById('coin-display');
  const streakDisplay = document.getElementById('streak-display');
  const xpFill = document.getElementById('header-xp-fill');

  if (rankDisplay) rankDisplay.textContent = rank.name;
  if (xpDisplay) xpDisplay.textContent = `${state.xp} XP`;
  if (coinDisplay) coinDisplay.textContent = state.coins;
  if (streakDisplay) streakDisplay.textContent = state.streak;
  
  if (xpFill) {
    const nextXp = rank.next || 10000;
    const progress = Math.min((state.xp / nextXp) * 100, 100);
    xpFill.style.width = `${progress}%`;
  }
}

function updateBackgroundVideo() {
  const video = document.getElementById('bg-video');
  if (!video) return;
  const source = video.querySelector('source');
  if (!source) return;

  let targetSrc = GLOBAL_VIDEOS[0];

  // Switch based on category
  if (state.page === 'select' || state.page === 'game') {
    if (state.currentCategory === 'logic') targetSrc = 'logic-bg.mp4';
    else if (state.currentCategory === 'reflex') targetSrc = 'reflex-bg.mp4';
    else if (state.currentCategory === 'number') targetSrc = 'number-bg.mp4';
    else if (state.currentCategory === 'memory') targetSrc = 'memory-bg.mp4';
    else if (state.currentCategory === 'quiz') targetSrc = 'quiz-bg.mp4';
  }
  
  video.loop = true;

  const currentSrc = source.getAttribute('src');
  if (currentSrc !== targetSrc) {
    source.setAttribute('src', targetSrc);
    video.load();
    video.play().catch(e => console.log("Video play interrupted"));
  }
}

// ─── RENDER ROUTER ────────────────────────────
function render() {
  const main = document.getElementById('main-content');
  if (!main) return;
  main.className = 'page-enter';
  updateHUD();
  updateBackgroundVideo();
  
  const header = document.querySelector('.glass-header');
  if (header) {
    header.style.display = state.page === 'game' ? 'none' : 'flex';
  }

  // Ensure floating phrases are only visible on home
  const floatingLayer = document.getElementById('floating-phrases-layer');
  if (state.page !== 'home') {
    clearInterval(window._floatingPhraseInterval);
    if (floatingLayer) {
      floatingLayer.innerHTML = '';
      floatingLayer.style.display = 'none';
    }
  } else {
    if (floatingLayer) floatingLayer.style.display = 'block';
  }

  switch (state.page) {
    case 'home': main.innerHTML = renderHome(); bindHome(); break;
    case 'select': main.innerHTML = renderSelect(); bindSelect(); break;
    case 'game': main.innerHTML = renderGame(); bindGame(); break;
    case 'result': main.innerHTML = renderResult(); break;
    case 'leaderboard': main.innerHTML = renderLeaderboard(); bindLeaderboard(); break;
    case 'profile': main.innerHTML = renderProfile(); break;
  }
}

// ─── HOME PAGE ────────────────────────────────
function renderHome() {
  const categories = [
    { id: 'logic',   icon: 'assets/icons/logic.png',  title: 'Logic Puzzles',  desc: 'Master patterns, crack sequences, and outsmart brain teasers.', class: 'cat-logic',   shadow: 'card-shadow-logic' },
    { id: 'memory',  icon: 'assets/icons/memory.png', title: 'Memory Games',   desc: 'Flip, match, and remember. Beat the clock!',            class: 'cat-memory',  shadow: 'card-shadow-memory' },
    { id: 'number',  icon: 'assets/icons/number.png', title: 'Number Puzzles', desc: 'Sudoku, missing numbers, and quick math.',             class: 'cat-number',  shadow: 'card-shadow-number' },
    { id: 'reflex',  icon: 'assets/icons/reflex.png', title: 'Reflex Games',   desc: 'Test your reaction time and coordination.',             class: 'cat-reflex',  shadow: 'card-shadow-reflex' },
    { id: 'quiz',    icon: 'assets/icons/quiz.png',   title: 'Quiz Games',     desc: 'Test your knowledge on math, science, and GK.',         class: 'cat-quiz',    shadow: 'card-shadow-quiz' }
  ];

  const displayedCats = categories;

  let categoriesHtml = displayedCats.map((c, i) => `
    <div class="card-3d-wrapper float-anim-${(i % 3) + 1}" data-cat="${c.id}">
      <div class="card-shadow-plane ${c.shadow}"></div>
      <div class="category-card ${c.class} card-3d ripple-hover">
        <div class="card-shimmer"></div>
        <div class="card-particles"><span class="cp cp1"></span><span class="cp cp2"></span><span class="cp cp3"></span></div>
        <div class="card-visual-bg" style="background-image: url('${c.icon}')"></div>
        <div class="card-inner">
          <div class="cat-title">${c.title}</div>
          <div class="cat-desc">${c.desc}</div>
          <div class="card-action-hint">Initialize Neural Link <span class="arrow">→</span></div>
        </div>
      </div>
    </div>
  `).join('');

  return `
  <div class="futuristic-hero fade-slide-up">
    <div id="toast-container" class="toast-container"></div>
    <div class="particles-bg"></div>
    <div class="gradient-waves"></div>
    <div class="hero-content">
      <h1 class="hero-title-float"><span class="neon-glow">Brain Master</span></h1>
      <div class="brain-container" id="interactive-brain">
        <div class="brain-pulse"></div>
        <div class="spark-container" id="brain-sparks"></div>
        <div class="neural-connections"></div>
        <div class="neural-node-wrapper">
          <div class="neural-node nn-1"></div>
          <div class="neural-node nn-2"></div>
          <div class="neural-node nn-3"></div>
        </div>
        <!-- Floating Math & GK Symbols -->
        <div class="brain-symbol math" style="--rotation: 0deg; --radius: 110px; --duration: 8s;">+</div>
        <div class="brain-symbol math" style="--rotation: 72deg; --radius: 110px; --duration: 12s;">%</div>
        <div class="brain-symbol math" style="--rotation: 144deg; --radius: 110px; --duration: 10s;">=</div>
        <div class="brain-symbol gk" style="--rotation: 216deg; --radius: 110px; --duration: 9s;">🌍</div>
        <div class="brain-symbol gk" style="--rotation: 288deg; --radius: 110px; --duration: 11s;">💡</div>
        <div class="brain-symbol math" style="--rotation: 36deg; --radius: 130px; --duration: 15s; font-size: 1.2rem;">✖️</div>
        <div class="brain-symbol gk" style="--rotation: 180deg; --radius: 130px; --duration: 14s; font-size: 1.2rem;">🧪</div>
        
        <div class="brain-icon" id="brain-slideshow">
          <!-- Slide 1: Brain -->
          <div class="brain-slide active" data-index="0">
            <img src="brain-core.png" alt="Brain Master" class="main-brain-img">
          </div>
          <!-- Slide 2: Maths -->
          <div class="brain-slide" data-index="1">
            <img src="einstein.jpg" alt="Maths Genius" class="main-brain-img">
          </div>
          <!-- Slide 3: GK -->
          <div class="brain-slide" data-index="2">
            <img src="acharya chanakya.png" onerror="this.src='https://upload.wikimedia.org/wikipedia/commons/e/e6/Chanakya_artistic_depiction.jpg'" alt="GK Genius" class="main-brain-img">
          </div>
        </div>
      </div>
      <div class="hero-actions" style="margin-top: 1.5rem;">
        <button class="btn btn-primary btn-lg glow-btn" id="btn-play-now">
          <span class="btn-text" style="display:inline-flex;align-items:center;gap:6px;overflow:hidden;height:1.3em;">
            🚀 <span id="play-btn-cycle" class="cycle-text-wrapper"><span class="cycle-text-item active">Train Your Mind</span></span>
          </span>
        </button>
 
        <button class="btn btn-primary btn-lg glow-btn" id="btn-daily-challenge">
          <span class="btn-text" style="display:inline-flex;align-items:center;gap:6px;overflow:hidden;height:1.3em;">
            ⚡ <span id="challenge-btn-cycle" class="cycle-text-wrapper"><span class="cycle-text-item active">Challenge Yourself</span></span>
          </span>
        </button>
      </div>
    </div>
  </div>
 
  <div class="stats-row">
    <div class="stat-card"><span class="s-icon">🎮</span><div class="s-value">${state.gamesPlayed}</div><div class="s-label">Games Played</div></div>
    <div class="stat-card"><span class="s-icon">🏆</span><div class="s-value">${state.totalScore}</div><div class="s-label">Total Score</div></div>
    <div class="stat-card"><span class="s-icon">🔥</span><div class="s-value">${state.streak}</div><div class="s-label">Day Streak</div></div>
    <div class="stat-card"><span class="s-icon">✨</span><div class="s-value">${state.xp}</div><div class="s-label">Total XP</div></div>
  </div>
 
  <div class="section-heading" id="categories-section" style="cursor:pointer"><span>🎮 Game Categories</span><span class="sh-line"></span></div>
  <div class="categories-grid">
    ${categoriesHtml}
  </div>

  <div class="section-heading"><span>🏆 Top Players</span><span class="sh-line"></span></div>
  <div class="leaderboard-list">
    ${getLeaderboard().slice(0,3).map((p,i) => {
      const rankClass = i === 0 ? 'top-player' : i === 1 ? 'second-player' : i === 2 ? 'third-player' : 'other-player';
      return `
      <div class="lb-row futuristic-card ${rankClass} ${p.isMe ? 'current-user-card' : ''}" style="animation-delay: ${i * 0.1}s">
        ${i === 0 ? '<div class="fire-aura"></div>' : ''}
        <div class="lb-rank-badge ${i === 0 ? 'gold-glow' : i === 1 ? 'silver-glow' : i === 2 ? 'bronze-glow' : ''}">
          ${i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}
        </div>
        <div class="lb-avatar">${p.avatar}</div>
        <div class="lb-info">
          <div class="lb-name">
            ${p.name} ${p.isMe ? '<span class="you-tag">YOU</span>' : ''}
          </div>
          <div class="lb-meta">${p.rank} • ${p.xp} XP</div>
        </div>
        <div class="lb-score">
          <span class="score-val">${p.score.toLocaleString()}</span>
          <div class="lb-sub-score">pts</div>
        </div>
      </div>`;
    }).join('')}
    <button class="btn btn-secondary" id="btn-full-lb" style="margin-top:8px;width:100%">View Full Leaderboard →</button>
  </div>`;
}

function bindHome() {
  document.getElementById('btn-play-now').onclick = () => {
    document.getElementById('categories-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  document.getElementById('btn-daily-challenge').onclick = startDailyChallenge;
  document.getElementById('btn-full-lb').onclick = () => navigate('leaderboard');

  // ─── Cycling motivational text on Start Playing button ───
  const CYCLE_PHRASES = [
    'Train Your Mind',
    'Sharpen Your Skills',
    'Practice & Play',
    'Learn While Playing',
    'Begin & Improve',
    'Play. Learn. Win.',
    'Unlock Your Skills'
  ];
  let cycleIdx = 0;
  const cycleEl = document.getElementById('play-btn-cycle');
  if (cycleEl) {
    clearInterval(window._playBtnCycleInterval);
    window._playBtnCycleInterval = setInterval(() => {
      const current = cycleEl.querySelector('.cycle-text-item');
      if (current) current.classList.add('cycle-out');
      setTimeout(() => {
        cycleIdx = (cycleIdx + 1) % CYCLE_PHRASES.length;
        cycleEl.innerHTML = `<span class="cycle-text-item cycle-in">${CYCLE_PHRASES[cycleIdx]}</span>`;
        requestAnimationFrame(() => {
          const el = cycleEl.querySelector('.cycle-text-item');
          if (el) { el.classList.remove('cycle-in'); el.classList.add('active'); }
        });
      }, 400);
    }, 2500);
  }

  // ─── Cycling motivational text on Daily Challenge button ───
  const CHALLENGE_PHRASES = [
    'Challenge Yourself',
    'Test Your Skills',
    'Prove Yourself',
    'Can You Beat This?',
    'Ultimate Challenge',
    'Challenge Mode',
    'Mission Mode',
    'Test Your Limits',
    'Take the Challenge',
    'Ready for the Challenge?',
    'Show Your Power'
  ];
  let challengeIdx = 0;
  const challengeEl = document.getElementById('challenge-btn-cycle');
  if (challengeEl) {
    clearInterval(window._challengeBtnCycleInterval);
    window._challengeBtnCycleInterval = setInterval(() => {
      const current = challengeEl.querySelector('.cycle-text-item');
      if (current) current.classList.add('cycle-out');
      setTimeout(() => {
        challengeIdx = (challengeIdx + 1) % CHALLENGE_PHRASES.length;
        challengeEl.innerHTML = `<span class="cycle-text-item cycle-in">${CHALLENGE_PHRASES[challengeIdx]}</span>`;
        requestAnimationFrame(() => {
          const el = challengeEl.querySelector('.cycle-text-item');
          if (el) { el.classList.remove('cycle-in'); el.classList.add('active'); }
        });
      }, 400);
    }, 2500);
  }

  // ─── Floating motivational text across the screen ───
  const HERO_SUB_PHRASES = [
    'Sharpen Your Brain Daily',
    'Train Your Brain While Playing',
    'Boost Your Brain Power',
    'Play Smart, Think Sharp',
    'Learn & Play Every Day',
    'Start Learning While Playing',
    'Play, Learn & Improve',
    'Make Your Mind Stronger',
    'Learn Something New Every Day',
    'Train Your Brain',
    'Boost Your Mind Power',
    'Train Your Brain Daily',
    'Play, Learn & Get Smarter',
    'Think Sharp'
  ];
  const SUB_COLORS = ['#ff3131', '#ff4d4d', '#ffb800', '#8b0000', '#ffffff', '#ff7e7e'];
  const BACKGROUND_SYMBOLS = ['🧠', '💡', '⚡', '🌀', '➕', '➖', '✖️', '➗', '🧮', '🌍', '📚', '🔭', '🧪', '🧩', '🚀', '🎯'];
  
  if (!document.getElementById('floating-phrases-layer')) {
    const layer = document.createElement('div');
    layer.id = 'floating-phrases-layer';
    layer.style.position = 'fixed';
    layer.style.inset = '0';
    layer.style.pointerEvents = 'none';
    layer.style.zIndex = '0';
    layer.style.overflow = 'hidden';
    document.body.appendChild(layer);
  }
  
  clearInterval(window._floatingPhraseInterval);
  window._floatingPhraseInterval = setInterval(() => {
    const layer = document.getElementById('floating-phrases-layer');
    if (!layer) return;
    
    // Limit the number of floating items so it doesn't clutter
    if (layer.childNodes.length > 15) return;
    
    const isText = Math.random() > 0.45; // 55% chance for text, 45% for symbol
    const el = document.createElement('div');
    el.className = 'floating-roam-phrase';
    
    if (isText) {
      const phrase = HERO_SUB_PHRASES[Math.floor(Math.random() * HERO_SUB_PHRASES.length)];
      const color = SUB_COLORS[Math.floor(Math.random() * SUB_COLORS.length)];
      el.textContent = phrase;
      el.style.color = color;
    } else {
      const symbol = BACKGROUND_SYMBOLS[Math.floor(Math.random() * BACKGROUND_SYMBOLS.length)];
      el.textContent = symbol;
      el.style.fontSize = `clamp(2rem, 5vw, 4rem)`;
      el.style.textShadow = '0 0 20px rgba(255,255,255,0.4)';
    }
    
    const isLeftToRight = Math.random() > 0.5;
    
    let startX, moveX;
    if (isLeftToRight) {
      startX = -10 + Math.random() * 15; // Spawn on left
      moveX = 70 + Math.random() * 50;   // Move right
    } else {
      startX = 95 + Math.random() * 15;  // Spawn on right
      moveX = -(70 + Math.random() * 50); // Move left
    }
    
    const startY = 10 + Math.random() * 80; 
    const moveY = (Math.random() - 0.5) * 40; // slight vertical drift
    
    const scale = 0.6 + Math.random() * 0.8;
    const duration = 15000 + Math.random() * 10000;
    
    el.style.left = `${startX}vw`;
    el.style.top = `${startY}vh`;
    el.style.setProperty('--moveX', `${moveX}vw`);
    el.style.setProperty('--moveY', `${moveY}vh`);
    el.style.setProperty('--scale', scale);
    el.style.animationDuration = `${duration}ms`;
    
    layer.appendChild(el);
    
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, duration);
  }, 1200);

  const catCards = document.querySelectorAll('.card-3d-wrapper');
  catCards.forEach(wrapper => {
    const card = wrapper.querySelector('.category-card');
    wrapper.onclick = () => {
      const cat = wrapper.dataset.cat;
      state.currentCategory = cat;
      state.currentGameType = null;
      state.isDifficultySelected = false;
      
      if (card) card.classList.add('card-zoom-out');
      render(); // Show filter effect on Home
      
      setTimeout(() => {
        navigate('select');
      }, 500); 
    };

    // Keep the 3D hover effect
    wrapper.addEventListener('mousemove', e => {
      const rect = wrapper.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      if (card) card.style.transform = `rotateY(${dx * 14}deg) rotateX(${-dy * 10}deg) translateZ(30px)`;
    });
    wrapper.addEventListener('mouseleave', () => { if (card) card.style.transform = ''; });
  });


  const brainContainer = document.getElementById('interactive-brain');
  if (brainContainer) {
    brainContainer.addEventListener('click', () => triggerBrainBoost());
  }

  // ─── Brain / Maths / GK Cycling Slideshow ───
  let currentSlide = 0;
  const slides = document.querySelectorAll('.brain-slide');
  if (slides.length > 0) {
    clearInterval(window._brainSlideInterval);
    window._brainSlideInterval = setInterval(() => {
      slides[currentSlide].classList.remove('active');
      currentSlide = (currentSlide + 1) % slides.length;
      slides[currentSlide].classList.add('active');
    }, 3000);
  }

  checkDailyReward();
}

function triggerBrainBoost() {
  const brain = document.getElementById('interactive-brain');
  if (!brain) return;
  brain.classList.add('xp-gain');
  setTimeout(() => brain.classList.remove('xp-gain'), 1500);
}

function startDailyChallenge() {
  state.currentCategory = rand(['logic','memory','number']);
  state.currentDifficulty = 'hard'; state.currentLevel = 5;
  state.currentGameType = getDailyGameType(state.currentCategory);
  navigate('game');
}

function getDailyGameType(cat) {
  const types = { logic: ['pattern','oddone','sequence'], memory: ['cardmatch'], number: ['missingnumber','quickmath'] };
  return rand(types[cat]);
}

window.onload = () => {
  // initNeuralBackground(); // Removed to show video background clearly
  // initCustomCursor(); // Removed as requested
  initMagneticEffects();
  initMultiplayerSimulation();
  
  // Navigation listeners
  const logo = document.querySelector('.logo');
  if (logo) logo.onclick = () => navigate('home');
  const navProfile = document.getElementById('nav-profile');
  if (navProfile) navProfile.onclick = () => navigate('profile');

  
  const bgVideo = document.getElementById('bg-video');
  if (bgVideo) {
    bgVideo.loop = true;
  }

  document.body.addEventListener('mouseover', (e) => {
    const target = e.target.closest('.btn, .category-card, .game-type-card, .diff-btn, .btn-icon, .lb-row');
    if (target) SoundEngine.playHover();
  });

  setTimeout(() => {
    if (document.getElementById('splash-screen')) document.getElementById('splash-screen').classList.add('hidden');
    render();
  }, 1800);
};

function initCustomCursor() {
  const cursor = document.getElementById('custom-cursor');
  const aura = document.getElementById('cursor-aura');
  if (!cursor || !aura) return;

  window.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    
    // Aura follows with a slight delay
    setTimeout(() => {
      aura.style.left = e.clientX + 'px';
      aura.style.top = e.clientY + 'px';
    }, 50);
  });

  document.addEventListener('mousedown', () => {
    cursor.style.transform = 'scale(0.8)';
    aura.style.transform = 'translate(-50%, -50%) scale(1.5)';
  });

  document.addEventListener('mouseup', () => {
    cursor.style.transform = 'scale(1)';
    aura.style.transform = 'translate(-50%, -50%) scale(1)';
  });
}

function initMagneticEffects() {
  // Magnetic logic
  const magnets = document.querySelectorAll('.btn, .category-card');
  magnets.forEach(m => {
    m.addEventListener('mousemove', (e) => {
      const rect = m.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      m.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });
    m.addEventListener('mouseleave', () => {
      m.style.transform = '';
    });
  });
}

function initNeuralBackground() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  window.addEventListener('resize', resize); resize();
  class Particle {
    constructor() { this.init(); }
    init() { this.x = Math.random() * canvas.width; this.y = Math.random() * canvas.height; this.vx = (Math.random() - 0.5) * 0.5; this.vy = (Math.random() - 0.5) * 0.5; this.size = Math.random() * 2 + 1; }
    update() { this.x += this.vx; this.y += this.vy; if (this.x < 0 || this.x > canvas.width) this.vx *= -1; if (this.y < 0 || this.y > canvas.height) this.vy *= -1; }
    draw() { ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fillStyle = 'rgba(6, 182, 212, 0.5)'; ctx.fill(); }
  }
  for (let i = 0; i < 80; i++) particles.push(new Particle());
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();
}

function showPortalTransition(callback) {
  // Portal transition disabled as requested
  callback();
}

function startReflexEngine(diff, lvl) {
  const container = document.getElementById('reflex-field');
  if (!container) return;
  const spawnRate = diff === 'easy' ? 1800 : diff === 'medium' ? 1300 : diff === 'hard' ? 900 : 600;
  const reflexInterval = setInterval(() => {
    if (state.tapsLeft <= 0 || state.page !== 'game') { clearInterval(reflexInterval); return; }
    const node = document.createElement('div');
    node.className = 'reflex-node pulse-aura';
    node.style.left = Math.random() * 85 + '%'; node.style.top = Math.random() * 85 + '%';
    node.onclick = () => {
      state.tapsLeft--; const countEl = document.getElementById('nodes-count');
      if (countEl) countEl.textContent = state.tapsLeft; node.remove();
      if (state.tapsLeft <= 0) { clearInterval(reflexInterval); handleAnswer(true); }
    };
    container.appendChild(node);
    setTimeout(() => { if (node.parentNode) node.remove(); }, 2000);
  }, spawnRate);
}

function initWordDrag(correctWord) {
  const letters = document.querySelectorAll('.draggable-letter');
  const slots = document.querySelectorAll('.letter-slot');
  let currentAttempt = new Array(correctWord.length).fill(null);
  
  letters.forEach(letter => {
    letter.onclick = () => {
      if (letter.classList.contains('placed')) return;
      
      // Find first empty slot
      const emptySlotIdx = currentAttempt.findIndex(char => char === null);
      if (emptySlotIdx === -1) return;
      
      // Place in slot
      const slot = slots[emptySlotIdx];
      letter.classList.add('placed');
      letter.style.opacity = '0.3';
      letter.style.pointerEvents = 'none';
      letter.style.transform = 'scale(0.8)';
      
      slot.textContent = letter.dataset.char;
      slot.classList.add('filled');
      slot.dataset.sourceId = letter.id; // Store to return later
      currentAttempt[emptySlotIdx] = letter.dataset.char;
      
      if (typeof SoundEngine !== 'undefined') SoundEngine.playHover();
      
      // Check if full
      if (currentAttempt.every(char => char !== null)) {
        const assembled = currentAttempt.join('');
        if (assembled === correctWord) {
          slots.forEach(s => s.style.color = 'var(--accent-green)');
          setTimeout(() => handleAnswer(true), 600);
        } else {
          // Wrong Answer
          slots.forEach(s => s.classList.add('wrong-scramble'));
          if (typeof SoundEngine !== 'undefined') SoundEngine.playLose();
          
          setTimeout(() => {
            // Reset slots and letters with animation
            slots.forEach(s => {
              s.classList.remove('wrong-scramble');
              s.textContent = '';
              s.classList.remove('filled');
            });
            letters.forEach(l => {
              l.classList.remove('placed');
              l.style.opacity = '1';
              l.style.pointerEvents = 'auto';
              l.style.transform = '';
            });
            currentAttempt.fill(null);
            handleAnswer(false); // Decrements time and shows "Wrong" toast
          }, 800);
        }
      }
    };
  });
  
  // Allow clicking slots to remove a letter
  slots.forEach((slot, idx) => {
    slot.onclick = () => {
      if (!slot.classList.contains('filled')) return;
      
      const sourceId = slot.dataset.sourceId;
      const letter = document.getElementById(sourceId);
      if (letter) {
        letter.classList.remove('placed');
        letter.style.opacity = '1';
        letter.style.pointerEvents = 'auto';
        letter.style.transform = '';
      }
      
      slot.textContent = '';
      slot.classList.remove('filled');
      currentAttempt[idx] = null;
    };
  });
}
