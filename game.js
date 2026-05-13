function renderGame() {
  return `
    <div class="game-screen fade-slide-up">
      <div class="game-top-bar">
        <div class="game-info">
          <div class="game-badge" style="background:rgba(124,58,237,0.15); color:var(--accent-purple); border-color:rgba(124,58,237,0.3)">${(state.currentGameType || '').toUpperCase()}</div>
          <div class="game-badge" style="background:rgba(6,182,212,0.15); color:#67e8f9; border-color:rgba(6,182,212,0.3)">NODE ${state.currentLevel}</div>
          <div class="game-badge" style="background:rgba(245,158,11,0.15); color:#fcd34d; border-color:rgba(245,158,11,0.3)">${(state.currentDifficulty || '').toUpperCase()}</div>
        </div>
        <div class="game-controls">

          <button class="hint-btn" id="btn-hint">💡 Hint <span id="hint-count">${state.hintsLeft}</span></button>
          <div id="timer-el" class="timer-display">⏱ --:--</div>
          <button class="btn-icon" id="btn-quit" title="Quit Game">✖</button>
        </div>
      </div>
      
      <div class="level-progress-bar-container">
        <div class="level-progress-bar">
          <div class="level-progress-fill" id="overall-progress-fill" style="width: 0%"></div>
        </div>
        <div class="dynamic-stars-container">
          <div class="d-star-wrap"><span class="d-star-bg">⭐</span><span class="d-star-fill" id="d-star-1">⭐</span></div>
          <div class="d-star-wrap"><span class="d-star-bg">⭐</span><span class="d-star-fill" id="d-star-2">⭐</span></div>
          <div class="d-star-wrap"><span class="d-star-bg">⭐</span><span class="d-star-fill" id="d-star-3">⭐</span></div>
        </div>
      </div>

      <div class="puzzle-container" id="puzzle-container">
        <!-- Puzzle content injected here -->
      </div>
    </div>
  `;
}

function bindGame() {
  document.getElementById('btn-quit').onclick = () => navigate('select');
  document.getElementById('btn-hint').onclick = useHint;
  
  state.questionsAnswered = 0;
  state.questionsPerLevel = getTargetQuestions(state.currentGameType);
  loadPuzzle(true); // First question starts timer
}

function loadPuzzle(isFirst = false) {
  const container = document.getElementById('puzzle-container');
  if (!container) return;

  state.puzzle = generatePuzzle(state.currentGameType, state.currentDifficulty, state.currentLevel);
  
  if (isFirst) {
    const customTime = state.puzzle.timeLimit;
    const baseTime = state.currentDifficulty === 'easy' ? 60 : state.currentDifficulty === 'medium' ? 50 : state.currentDifficulty === 'hard' ? 40 : 35;
    // Steeper reduction: give more time early, but reduce more per level
    const totalTime = customTime || Math.max(8, Math.floor(baseTime - (state.currentLevel - 1) * 2.5));
    startTimer(totalTime);
  }

  // Update Progress UI
  const qEl = document.getElementById('current-q');
  if (qEl) qEl.textContent = state.questionsAnswered + 1;
  const bar = document.getElementById('overall-progress-fill');
  if (bar) bar.style.width = `${(state.questionsAnswered / state.questionsPerLevel) * 100}%`;

  updateStarProgress();

  container.innerHTML = state.puzzle.html;
  
  if (state.puzzle.bindCallback) {
    state.puzzle.bindCallback();
  }
}

function useHint() {
  if (state.hintsLeft > 0) {
    if (state.coins >= 20) {
      state.hintsLeft--;
      state.coins -= 20;
      saveState();
      updateHUD();
      const countEl = document.getElementById('hint-count');
      if (countEl) countEl.textContent = state.hintsLeft;
      
      const container = document.getElementById('puzzle-container');
      const hintEl = document.createElement('div');
      hintEl.className = 'hint-box';
      hintEl.textContent = `Hint: ${state.puzzle.hint}`;
      container.appendChild(hintEl);
    } else {
      showToast("Not enough coins! You need 20 🪙", "error");
    }
  } else {
    showToast("No hints left per game session!", "error");
  }
}

// Ensure handleAnswer is available globally for inline onclick
window.handleAnswer = function(isCorrect) {
  if (isCorrect) {
    state.combo++;
    state.questionsAnswered++;
    updateStarProgress();
    
    showToast(state.combo > 1 ? `Combo x${state.combo}!` : "Correct! 🎉", "success", 800);
    
    // Pulse effect
    const container = document.getElementById('puzzle-container');
    if (container) {
      container.classList.add('level-pulse-anim');
      setTimeout(() => container.classList.remove('level-pulse-anim'), 600);
    }

    if (state.questionsAnswered >= state.questionsPerLevel) {
      clearInterval(state.timerInterval);
      setTimeout(() => {
        showResultScreen(true);
      }, 1000);
    } else {
      setTimeout(() => {
        loadPuzzle(false); // Load next question without resetting timer
      }, 600);
    }
  } else {
    state.combo = 0;
    showToast("Wrong, try again!", "error", 1200);
    state.timer -= 4; // Penalty
    updateTimerDisplay();
    if (state.timer <= 0) {
      handleTimeUp();
    }
  }
};

function showResultScreen(isWin) {
  navigate('result');
  setTimeout(() => renderResultContent(isWin), 50);
}

function renderResult() {
  return `<div id="result-container"></div>`;
}

function renderResultContent(isWin) {
  const container = document.getElementById('result-container');
  
  let scoreGained = 0;
  let xpGained = 0;
  let coinsGained = 0;

  if (isWin) {
    const diffMult = state.currentDifficulty === 'easy' ? 1 : state.currentDifficulty === 'medium' ? 1.5 : state.currentDifficulty === 'hard' ? 2 : 3;
    scoreGained = Math.floor(100 * diffMult * (Math.max(1, state.timer) / 10)); // Time bonus
    xpGained = Math.floor(50 * diffMult);
    coinsGained = Math.floor(10 * diffMult);
    
    state.totalScore += scoreGained;
    state.xp += xpGained;
    state.coins += coinsGained;
    state.gamesPlayed++;
    state.xpGainedPending = true;

    // Save Level Progress
    const gId = state.currentGameType;
    const diff = state.currentDifficulty;
    if (!state.progress[gId]) state.progress[gId] = {};
    if (!state.progress[gId][diff]) state.progress[gId][diff] = [];
    if (!state.progress[gId][diff].includes(state.currentLevel)) {
      state.progress[gId][diff].push(state.currentLevel);
      showToast(`Level ${state.currentLevel} Mastered! Node Unlocked ⚡`, 'gold');
      
      // Trigger Explosion and Brain reaction
      if (typeof triggerUnlockExplosion === 'function') {
        const winX = window.innerWidth / 2;
        const winY = window.innerHeight / 2;
        triggerUnlockExplosion(winX, winY);
      }
    }
    
    // Save Stars based on performance
    const finalStars = state.timer > 30 ? 3 : state.timer > 15 ? 2 : 1;
    const starsKey = `${gId}_${diff}_${state.currentLevel}`;
    if (!state.stars[starsKey] || finalStars > state.stars[starsKey]) {
      state.stars[starsKey] = finalStars;
    }
    
    SoundEngine.playWin();
    launchConfetti();

    // ─── HIGH SCORE CHECK ───
    const hsKey = `hs_${gId}_${diff}_${state.currentLevel}`;
    const prevBest = parseInt(localStorage.getItem(hsKey) || '0');
    if (scoreGained > prevBest) {
      localStorage.setItem(hsKey, scoreGained);
      // Show Victory Unlocked modal after a short delay
      setTimeout(() => showVictoryUnlockedModal(gId, diff, state.currentLevel, scoreGained, prevBest), 600);
    }
  } else {
    SoundEngine.playLose();
  }

  saveState();
  updateHUD();

  // Animate XP bar after render
  setTimeout(() => {
    const bar = document.getElementById('res-xp-fill');
    if (bar) {
      const currentRank = getRank();
      const nextRank = getNextRank();
      if (nextRank) {
        const progress = Math.min(100, Math.max(0, ((state.xp - currentRank.minXP) / (nextRank.minXP - currentRank.minXP)) * 100));
        bar.style.width = `${progress}%`;
      } else {
        bar.style.width = '100%';
      }
    }
  }, 400);

  const stars = isWin ? (state.timer > 30 ? 3 : state.timer > 15 ? 2 : 1) : 0;
  
  // Check if next level exists (limit 20)
  const hasNextLevel = isWin && state.currentLevel < 20;

  container.innerHTML = `
    <div class="result-screen fade-slide-up">
      <div class="result-icon">${isWin ? '🏆' : '💀'}</div>
      <h2 class="result-title neon-glow" style="color:${isWin ? 'var(--accent-cyan)' : '#ef4444'}">
        ${isWin ? getWinMessage() : rand(LOSE_MSGS)}
      </h2>
      
      ${isWin ? `
        <div class="stars-v2">
          <span class="star-v2 ${stars >= 1 ? 'filled' : ''}" style="animation-delay: 0.1s">⭐</span>
          <span class="star-v2 ${stars >= 2 ? 'filled' : ''}" style="animation-delay: 0.3s">⭐</span>
          <span class="star-v2 ${stars >= 3 ? 'filled' : ''}" style="animation-delay: 0.5s">⭐</span>
        </div>
      ` : ''}

      <div class="result-stats">
        <div class="res-stat"><div class="rs-value">+${scoreGained}</div><div class="rs-label">Score</div></div>
        <div class="res-stat"><div class="rs-value" style="color:var(--accent-cyan)">+${xpGained}</div><div class="rs-label">XP</div></div>
        <div class="res-stat"><div class="rs-value" style="color:var(--accent-gold)">+${coinsGained}</div><div class="rs-label">Coins</div></div>
      </div>

      <div class="result-xp-container">
        <p class="rs-label">${getRank().name} Progress</p>
        <div class="result-xp-bar">
          <div class="res-xp-fill" id="res-xp-fill" style="width: 0%"></div>
        </div>
      </div>

      <div class="result-actions" style="margin-top:40px; display:flex; flex-direction:column; gap:12px; width:100%; max-width:300px; margin-left:auto; margin-right:auto;">
        ${hasNextLevel ? `
          <button class="btn btn-primary btn-lg glow-btn" id="btn-next-level">
            <span class="btn-text">⏭ Next Level: ${state.currentLevel + 1}</span>
          </button>
        ` : ''}
        
        ${isWin ? `
          <button class="btn btn-primary btn-lg glow-btn" onclick="navigate('game')">
            <span class="btn-text">🔄 Replay Level ${state.currentLevel}</span>
          </button>
        ` : `
          <button class="btn btn-primary btn-lg glow-btn" onclick="navigate('game')">
            <span class="btn-text">🔄 RETRY LEVEL ${state.currentLevel}</span>
          </button>
        `}
        
        <button class="btn btn-primary glow-btn" onclick="navigate('select')">
          <span class="btn-text">🔙 Back to Levels</span>
        </button>
        
        <button class="btn btn-primary glow-btn" onclick="navigate('home')">
          <span class="btn-text">🏠 Return Home</span>
        </button>
      </div>
    </div>
  `;

  if (hasNextLevel) {
    document.getElementById('btn-next-level').onclick = () => {
      state.currentLevel++;
      navigate('game');
    };
  }
}

function updateStarProgress() {
  const total = state.questionsPerLevel || 5;
  const answered = state.questionsAnswered;
  const ratio = answered / total;
  
  for (let i = 1; i <= 3; i++) {
    const starEl = document.getElementById(`d-star-${i}`);
    if (!starEl) continue;
    
    // Each star represents 1/3 of the total progress
    const starProgress = Math.min(100, Math.max(0, (ratio * 3 - (i - 1)) * 100));
    starEl.style.width = `${starProgress}%`;
    if (starProgress >= 100) starEl.classList.add('full');
    else starEl.classList.remove('full');
  }
}

function getTargetQuestions(type) {
  const slowGames = ['sudoku', 'cardmatch', 'speedpairs', 'reflextap', 'aimtrainer', 'dodger', 'numberrecall', 'gktrivia', 'mathquiz', 'sciencequiz', 'historyquiz', 'techquiz'];
  if (slowGames.includes(type)) return 1;
  const mediumGames = ['pattern', 'sequence', 'wordscramble', 'missingitem', 'colorsimon'];
  if (mediumGames.includes(type)) return 3;
  return 5; // default for fast games
}

// ─── VICTORY UNLOCKED MODAL (High Score) ──────────────

// GPay-style coupon pool with real-looking brand offers
const COUPON_POOL = [
  { brand: 'Dominos', icon: '🍕', offer: 'Flat ₹100 OFF', desc: 'On orders above ₹499', code: null, color: '#E31837', bg: 'linear-gradient(135deg, #E31837, #FF6B35)' },
  { brand: 'Swiggy', icon: '🍔', offer: '50% OFF', desc: 'Up to ₹120 on first order', code: null, color: '#FC8019', bg: 'linear-gradient(135deg, #FC8019, #FFB347)' },
  { brand: 'Zomato', icon: '🍽️', offer: 'Flat ₹75 OFF', desc: 'On orders above ₹299', code: null, color: '#E23744', bg: 'linear-gradient(135deg, #E23744, #FF6B81)' },
  { brand: 'Amazon', icon: '📦', offer: '₹200 Cashback', desc: 'On shopping above ₹999', code: null, color: '#FF9900', bg: 'linear-gradient(135deg, #232F3E, #FF9900)' },
  { brand: 'Flipkart', icon: '🛒', offer: '10% OFF', desc: 'Up to ₹150 on electronics', code: null, color: '#2874F0', bg: 'linear-gradient(135deg, #2874F0, #47C5FB)' },
  { brand: 'BookMyShow', icon: '🎬', offer: 'Buy 1 Get 1 FREE', desc: 'On movie tickets', code: null, color: '#C4242B', bg: 'linear-gradient(135deg, #C4242B, #FF4757)' },
  { brand: 'Uber', icon: '🚗', offer: 'Flat ₹50 OFF', desc: 'On next 3 rides', code: null, color: '#000000', bg: 'linear-gradient(135deg, #1A1A2E, #16213E)' },
  { brand: 'PhonePe', icon: '💜', offer: '₹25 Cashback', desc: 'On recharge above ₹199', code: null, color: '#5F259F', bg: 'linear-gradient(135deg, #5F259F, #8B5CF6)' },
  { brand: 'Myntra', icon: '👗', offer: 'Extra 15% OFF', desc: 'On fashion & accessories', code: null, color: '#FF3F6C', bg: 'linear-gradient(135deg, #FF3F6C, #FF85A2)' },
  { brand: 'Pizza Hut', icon: '🍕', offer: '₹150 OFF', desc: 'On medium+ pizza orders', code: null, color: '#EE3A23', bg: 'linear-gradient(135deg, #EE3A23, #FF7043)' },
  { brand: 'Paytm', icon: '💳', offer: '₹30 Cashback', desc: 'On bill payment above ₹300', code: null, color: '#00BAF2', bg: 'linear-gradient(135deg, #002970, #00BAF2)' },
  { brand: 'McDonald\'s', icon: '🍟', offer: 'FREE McFlurry', desc: 'With any meal combo', code: null, color: '#DA291C', bg: 'linear-gradient(135deg, #DA291C, #FFC72C)' },
  { brand: 'Steam', icon: '🎮', offer: '₹500 Wallet', desc: 'Credit on next purchase', code: null, color: '#1B2838', bg: 'linear-gradient(135deg, #1B2838, #2A475E)' },
  { brand: 'Spotify', icon: '🎵', offer: '1 Month FREE', desc: 'Premium subscription', code: null, color: '#1DB954', bg: 'linear-gradient(135deg, #191414, #1DB954)' },
];

function generateCouponCode(brand) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = brand.substring(0, 3).toUpperCase();
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function showVictoryUnlockedModal(gameType, difficulty, level, newScore, oldScore) {
  const catColors = {
    logic: '#00E5FF', memory: '#A855F7', number: '#FF2E92',
    reflex: '#F59E0B', quiz: '#10B981'
  };
  const accentColor = catColors[state.currentCategory] || '#A855F7';
  const gameName = (gameType || '').replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());

  // ─── Random Reward Pool ───
  const REWARD_POOL = [
    { icon: '🪙', label: 'Play Coins', value: '+50 Coins', type: 'coins', amount: 50, color: '#F59E0B' },
    { icon: '🪙', label: 'Play Coins', value: '+75 Coins', type: 'coins', amount: 75, color: '#F59E0B' },
    { icon: '🪙', label: 'Mega Coins', value: '+120 Coins', type: 'coins', amount: 120, color: '#FFD700' },
    { icon: '⏱️', label: 'Bonus Time', value: '+15s Extra', type: 'time', amount: 15, color: '#06b6d4' },
    { icon: '⏱️', label: 'Time Boost', value: '+25s Extra', type: 'time', amount: 25, color: '#00E5FF' },
    { icon: '⚡', label: 'XP Boost', value: '+100 XP', type: 'xp', amount: 100, color: '#A855F7' },
    { icon: '⚡', label: 'XP Surge', value: '+200 XP', type: 'xp', amount: 200, color: '#8B5CF6' },
    { icon: '💎', label: 'Rare Gem', value: '+30 Coins +50 XP', type: 'combo', amount: 0, color: '#10B981' },
    { icon: '🔥', label: 'Streak Shield', value: 'Protect Streak', type: 'streak', amount: 1, color: '#EF4444' },
    { icon: '🎮', label: 'Free Hint', value: '+1 Hint', type: 'hint', amount: 1, color: '#7C3AED' },
  ];

  // Pick 1-2 game rewards
  const shuffledRewards = [...REWARD_POOL].sort(() => Math.random() - 0.5);
  const pickedRewards = shuffledRewards.slice(0, 2);

  // Pick 1 random coupon (GPay style)
  const shuffledCoupons = [...COUPON_POOL].sort(() => Math.random() - 0.5);
  const pickedCoupon = shuffledCoupons[0];
  pickedCoupon.code = generateCouponCode(pickedCoupon.brand);

  // Expiry: 24 hours from now
  const expiryTime = Date.now() + 24 * 60 * 60 * 1000;
  const couponId = `coupon_${Date.now()}`;

  const rewardsHTML = pickedRewards.map((r, i) => `
    <div class="victory-reward-card" style="--accent:${r.color}; animation-delay:${0.2 + i * 0.15}s">
      <div class="vrc-icon">${r.icon}</div>
      <div class="vrc-info">
        <div class="vrc-label">${r.label}</div>
        <div class="vrc-value" style="color:${r.color}">${r.value}</div>
      </div>
    </div>
  `).join('');

  const couponHTML = `
    <div class="gpay-coupon-card" style="--coupon-bg:${pickedCoupon.bg}; animation-delay:0.5s">
      <div class="coupon-bg-pattern"></div>
      <div class="coupon-top-row">
        <div class="coupon-brand-icon">${pickedCoupon.icon}</div>
        <div class="coupon-brand-info">
          <div class="coupon-brand-name">${pickedCoupon.brand}</div>
          <div class="coupon-offer">${pickedCoupon.offer}</div>
        </div>
        <div class="coupon-limited-tag">⏰ LIMITED</div>
      </div>
      <div class="coupon-desc">${pickedCoupon.desc}</div>
      <div class="coupon-code-row">
        <div class="coupon-code-box">
          <span class="coupon-code-label">PROMO CODE</span>
          <span class="coupon-code-text" id="coupon-code-${couponId}">${pickedCoupon.code}</span>
        </div>
        <button class="coupon-copy-btn" id="coupon-copy-${couponId}" title="Copy Code">📋</button>
      </div>
      <div class="coupon-timer-row">
        <span class="coupon-timer-icon">⏳</span>
        <span class="coupon-timer-text">Expires in: </span>
        <span class="coupon-timer-countdown" id="coupon-timer-${couponId}">23:59:59</span>
      </div>
    </div>
  `;

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay victory-overlay fade-in';
  overlay.style.zIndex = '6000';
  overlay.innerHTML = `
    <div class="victory-modal">
      <div class="victory-glow" style="background: radial-gradient(circle, ${accentColor}44 0%, transparent 70%);"></div>
      <div class="victory-trophy-wrap">
        <div class="victory-trophy-pulse" style="box-shadow: 0 0 60px ${accentColor}88;"></div>
        <div class="victory-trophy">🏆</div>
      </div>
      <h2 class="victory-title">Victory Unlocked! 🏆</h2>
      <p class="victory-message">Amazing play! You earned a special reward.</p>
      <div class="victory-game-info">
        <span class="victory-game-badge" style="border-color:${accentColor}; color:${accentColor}">${gameName}</span>
        <span class="victory-game-badge">Level ${level}</span>
        <span class="victory-game-badge" style="border-color:#FFB800; color:#FFB800">${difficulty.toUpperCase()}</span>
      </div>
      <div class="victory-score-compare">
        <div class="victory-old-score">
          <div class="vsc-label">Previous Best</div>
          <div class="vsc-value">${oldScore > 0 ? oldScore : '—'}</div>
        </div>
        <div class="victory-arrow">➜</div>
        <div class="victory-new-score">
          <div class="vsc-label">New High Score!</div>
          <div class="vsc-value" style="color:${accentColor}">${newScore}</div>
        </div>
      </div>
      <div class="victory-reward-line">
        <span class="victory-gift-icon">🎁</span>
        Surprise gift waiting for you 🎁
      </div>
      <div class="victory-rewards-grid">
        ${rewardsHTML}
      </div>
      <div class="victory-coupon-section">
        <div class="coupon-section-title">🎟️ Bonus Coupon Unlocked!</div>
        ${couponHTML}
      </div>
      <button class="btn btn-primary btn-lg glow-btn victory-collect-btn" id="victory-collect-btn">
        <span class="btn-text">🎁 Collect All Rewards</span>
      </button>
    </div>
  `;
  document.body.appendChild(overlay);

  launchConfetti();
  SoundEngine.playWin();

  // Copy coupon code
  const copyBtn = document.getElementById(`coupon-copy-${couponId}`);
  if (copyBtn) {
    copyBtn.onclick = (e) => {
      e.stopPropagation();
      navigator.clipboard.writeText(pickedCoupon.code).then(() => {
        copyBtn.textContent = '✅';
        showToast(`Code "${pickedCoupon.code}" copied!`, 'gold', 2000);
        setTimeout(() => { copyBtn.textContent = '📋'; }, 2000);
      });
    };
  }

  // Live countdown timer
  const timerEl = document.getElementById(`coupon-timer-${couponId}`);
  if (timerEl) {
    const timerInterval = setInterval(() => {
      const remaining = expiryTime - Date.now();
      if (remaining <= 0) {
        timerEl.textContent = 'EXPIRED';
        timerEl.style.color = '#EF4444';
        clearInterval(timerInterval);
        return;
      }
      const h = Math.floor(remaining / 3600000);
      const m = Math.floor((remaining % 3600000) / 60000);
      const s = Math.floor((remaining % 60000) / 1000);
      timerEl.textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    }, 1000);
    // Clear timer when overlay is removed
    const obs = new MutationObserver(() => {
      if (!document.body.contains(overlay)) { clearInterval(timerInterval); obs.disconnect(); }
    });
    obs.observe(document.body, { childList: true });
  }

  // Save coupon to localStorage
  const savedCoupons = JSON.parse(localStorage.getItem('bm_coupons') || '[]');
  savedCoupons.push({
    brand: pickedCoupon.brand,
    icon: pickedCoupon.icon,
    offer: pickedCoupon.offer,
    desc: pickedCoupon.desc,
    code: pickedCoupon.code,
    color: pickedCoupon.color,
    expiry: expiryTime
  });
  localStorage.setItem('bm_coupons', JSON.stringify(savedCoupons));

  document.getElementById('victory-collect-btn').onclick = () => {
    // Apply game rewards
    let toastParts = [];
    pickedRewards.forEach(r => {
      if (r.type === 'coins') {
        state.coins += r.amount;
        toastParts.push(`+${r.amount} 🪙`);
      } else if (r.type === 'xp') {
        state.xp += r.amount;
        toastParts.push(`+${r.amount} XP ⚡`);
      } else if (r.type === 'time') {
        state.bonusTime = (state.bonusTime || 0) + r.amount;
        toastParts.push(`+${r.amount}s ⏱️`);
      } else if (r.type === 'combo') {
        state.coins += 30;
        state.xp += 50;
        toastParts.push('+30 🪙 +50 XP');
      } else if (r.type === 'streak') {
        state.streakShield = true;
        toastParts.push('Streak Protected 🔥');
      } else if (r.type === 'hint') {
        state.hintsLeft = Math.min(state.hintsLeft + 1, 5);
        toastParts.push('+1 Hint 🎮');
      }
    });
    toastParts.push(`${pickedCoupon.brand} Coupon 🎟️`);
    saveState();
    updateHUD();
    overlay.classList.add('fade-out');
    setTimeout(() => overlay.remove(), 400);
    showToast(`🎁 Rewards: ${toastParts.join(' • ')}`, 'gold', 4000);
  };
}
