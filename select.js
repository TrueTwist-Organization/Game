function renderSelect() {
  const catNames = { logic: 'Logic Puzzles', memory: 'Memory Games', number: 'Number Puzzles', reflex: 'Reflex Games', quiz: 'Quiz Games' };

  if (!state.currentCategory) state.currentCategory = 'logic';
  const catName = catNames[state.currentCategory] || 'Unknown';

  const games = {
    logic: [
      { id: 'pattern',     name: 'Pattern Match', desc: 'Find logic in sequences' },
      { id: 'oddone',      name: 'Odd One Out',   desc: 'Find the misfit' },
      { id: 'sequence',    name: 'Sequence',      desc: 'Predict the next step' },
      { id: 'syllogism',   name: 'Syllogisms',    desc: 'Logical deductions' },
      { id: 'wordscramble',name: 'Word Scramble', desc: 'Rebuild neural terms' }
    ],
    memory: [
      { id: 'cardmatch',    name: 'Card Match',     desc: 'Memorize and flip pairs' },
      { id: 'numberrecall', name: 'Number Recall',  desc: 'Remember the number order' },
      { id: 'missingitem',  name: 'Missing Item',   desc: 'Find what disappeared' },
      { id: 'speedpairs',   name: 'Speed Pairs',    desc: 'Beat the clock matching pairs' }
    ],
    number: [
      { id: 'sudoku',       name: 'Sudoku',         desc: '4×4 Mini Sudoku' },
      { id: 'quickmath',    name: 'Quick Math',     desc: 'Speed calculation' },
      { id: 'missingnumber',name: 'Missing No.',    desc: 'Complete the math box' },
      { id: 'mathchain',    name: 'Math Chain',     desc: 'Follow the chain of operations' },
      { id: 'primehunter',  name: 'Prime Hunter',   desc: 'Spot the prime numbers fast' }
    ],
    reflex: [
      { id: 'reflextap',    name: 'Reflex Tap',     desc: 'Test node reactions' },
      { id: 'aimtrainer',   name: 'Aim Trainer',    desc: 'Hit the targets fast' },
      { id: 'dodger',       name: 'Dodger',         desc: 'Avoid the incoming objects' },
      { id: 'rapidcolor',   name: 'Rapid Color',    desc: 'Tap matching colors quickly' },
      { id: 'speedtype',    name: 'Speed Type',     desc: 'Type words as they appear' }
    ],
    quiz: [
      { id: 'gktrivia',     name: 'GK',             desc: 'Test your General Knowledge' },
      { id: 'mathquiz',     name: 'Math',           desc: 'Solve mathematical equations' },
      { id: 'sciencequiz',  name: 'Science',        desc: 'Explore the natural world' },
      { id: 'historyquiz',  name: 'History',        desc: 'Travel back in time' },
      { id: 'techquiz',     name: 'Tech',           desc: 'Computers and algorithms' }
    ]
  };

  const currentGames = games[state.currentCategory] || [];

  if (state.lastCategory !== state.currentCategory) {
    state.currentGameType = null;
    state.lastCategory = state.currentCategory;
  }

  const displayedGames = currentGames;

  var typesHtml = displayedGames.map(function(g) {
    var threshold = UNLOCK_THRESHOLDS[g.id] || 0;
    var isLocked = state.xp < threshold;
    var isSelected = state.currentGameType === g.id;
    var selectedStyle = isSelected
      ? 'border-color: var(--accent-purple); background: rgba(124,58,237,0.18); box-shadow: 0 0 24px rgba(124,58,237,0.55), inset 0 0 12px rgba(124,58,237,0.15); transform: translateY(-4px) scale(1.03);'
      : '';
    var lockHtml = isLocked
      ? '<div class="lock-overlay"><span class="lock-icon">🔒</span><span class="lock-xp">' + threshold + ' XP</span></div>'
      : '';
    return '<div class="game-type-card gt-card-' + g.id + ' ' + (isLocked ? 'is-locked' : 'ripple-hover') + (isSelected ? ' selected' : '') + '" '
      + 'data-type="' + g.id + '" data-locked="' + isLocked + '" style="' + selectedStyle + '">'
      + lockHtml
      + '<div class="gt-visual-bg"></div>'
      + '<div class="gt-content">'
      + '<h3>' + g.name + '</h3>'
      + '<p>' + g.desc + '</p>'
      + '</div>'
      + '</div>';
  }).join('');


  var currentType = state.currentGameType;
  var progressObj = currentType ? (state.progress[currentType] || {}) : {};
  var easyCompleted = (progressObj['easy'] || []).length >= 20;
  var medCompleted = (progressObj['medium'] || []).length >= 20;
  var hardCompleted = (progressObj['hard'] || []).length >= 20;

  var isMedLocked = !easyCompleted;
  var isHardLocked = !medCompleted;
  var isExpLocked = !hardCompleted;

  return '<div class="page-back fade-slide-up" onclick="navigate(\'home\')">'
    + '<span>← Back to Home</span>'
    + '</div>'
    + '<div class="game-selection-header fade-slide-up sel-' + state.currentCategory + '">'
    + '<h2>' + catName + '</h2>'
    + '<p>Select a game type and difficulty to start</p>'
    + '</div>'
    + '<div class="game-types-grid fade-slide-up cat-' + state.currentCategory + '" style="animation-delay: 0.1s">'
    + typesHtml
    + '</div>'
    + '<div id="game-options-container" style="display: ' + (state.currentGameType ? 'block' : 'none') + ';">'
    + '<div class="difficulty-selector fade-slide-up" style="animation-delay: 0.2s">'
    + '<h3>Select Difficulty</h3>'
    + '<div class="diff-grid">'
    + '<button class="diff-btn ' + (state.currentDifficulty === 'easy' ? 'active' : '') + '" data-diff="easy"><span class="diff-indicator status-easy"></span><span>Easy</span></button>'
    + '<button class="diff-btn ' + (state.currentDifficulty === 'medium' ? 'active' : '') + ' ' + (isMedLocked ? 'locked-diff' : '') + '" data-diff="medium"><span class="diff-indicator status-medium"></span><span>Medium</span>' + (isMedLocked ? '<i class="lock">🔒</i>' : '') + '</button>'
    + '<button class="diff-btn ' + (state.currentDifficulty === 'hard' ? 'active' : '') + ' ' + (isHardLocked ? 'locked-diff' : '') + '" data-diff="hard"><span class="diff-indicator status-hard"></span><span>Hard</span>' + (isHardLocked ? '<i class="lock">🔒</i>' : '') + '</button>'
    + '<button class="diff-btn ' + (state.currentDifficulty === 'expert' ? 'active' : '') + ' ' + (isExpLocked ? 'locked-diff' : '') + '" data-diff="expert"><span class="diff-indicator status-expert"></span><span>Expert</span>' + (isExpLocked ? '<i class="lock">🔒</i>' : '') + '</button>'
    + '</div>'
    + '</div>'
    + '<div id="level-selection-container" class="level-selection-container fade-slide-up" style="margin-top: 40px;">'
    + '<div class="level-header-row">'
    + '<div class="selection-brain-wrap">'
    + '<div class="selection-brain" id="selection-brain"><img src="brain-core.png" alt="Neural Node Icon" class="node-header-icon"></div>'
    + '<h3>Select Neural Node</h3>'
    + '</div>'
    + '<div class="category-progress-wrap">'
    + '<div class="cp-label" id="cp-label">Neural Mastery: 0%</div>'
    + '<div class="cp-bar"><div class="cp-fill" id="cp-fill"></div></div>'
    + '</div>'
    + '</div>'
    + '<div class="level-grid" id="level-grid"></div>'
    + '</div>'
    + '</div>'
    + '<div id="selection-prompt" style="text-align: center; margin-top: 40px; color: var(--text-secondary); display: ' + (state.currentGameType ? 'none' : 'block') + ';">'
    + '<h3>Please select a game module to continue</h3>'
    + '</div>';
}

function bindSelect() {
  var typeCards = document.querySelectorAll('.game-type-card');
  var levelContainer = document.getElementById('level-selection-container');
  var levelGrid = document.getElementById('level-grid');

  function updateLevels(scrollToLevels) {
    if (!state.currentGameType) return;
    levelContainer.style.display = 'block';
    levelContainer.classList.remove('levels-reveal');
    void levelContainer.offsetWidth; // force reflow
    levelContainer.classList.add('levels-reveal');
    renderLevels(state.currentGameType, state.currentDifficulty, levelGrid);
    if (scrollToLevels) {
      setTimeout(function() {
        levelContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }


  typeCards.forEach(function(card) {
    if (card.dataset.locked === 'true') return;
    card.onclick = function() {
      state.currentGameType = card.dataset.type;
      if (!state.currentDifficulty) state.currentDifficulty = 'easy';
      
      // Update UI classes manually for instant feedback
      typeCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      
      const optionsContainer = document.getElementById('game-options-container');
      const selectionPrompt = document.getElementById('selection-prompt');
      
      if (optionsContainer) optionsContainer.style.display = 'block';
      if (selectionPrompt) selectionPrompt.style.display = 'none';
      
      updateLevels(true);
      if (typeof SoundEngine !== 'undefined') SoundEngine.playHover();
    };
  });

  var diffBtns = document.querySelectorAll('.diff-btn');
  diffBtns.forEach(function(btn) {
    btn.onclick = function() {
      if (btn.classList.contains('locked-diff')) {
        showToast('Complete all previous levels first!', 'error');
        return;
      }
      diffBtns.forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      state.currentDifficulty = btn.dataset.diff;
      updateLevels(false);
      if (typeof SoundEngine !== 'undefined') SoundEngine.playHover();
    };
  });
}

function renderLevels(gameId, diff, container) {
  var totalLevels = 20;
  var html = '';

  var completed   = (state.progress[gameId] && state.progress[gameId][diff]) || [];
  var percent     = Math.floor((completed.length / totalLevels) * 100);
  var xpPerLevel  = diff === 'easy' ? 20 : diff === 'medium' ? 50 : diff === 'hard' ? 100 : 200;

  var brain = document.getElementById('selection-brain');
  if (brain) {
    brain.style.transform = 'scale(' + (1 + percent / 200) + ')';
    if (percent > 80)     brain.classList.add('brain-master');
    else if (percent > 0) brain.classList.add('brain-active');
  }

  var cpLabel = document.getElementById('cp-label');
  var cpFill  = document.getElementById('cp-fill');
  if (cpLabel) cpLabel.textContent = 'Neural Mastery: ' + percent + '%';
  if (cpFill)  cpFill.style.width  = percent + '%';

  const LEVEL_BADGES = [
    'badge-brain', 'badge-light', 'badge-bolt', 'badge-fire', 'badge-rocket',
    'badge-target', 'badge-test', 'badge-telescope', 'badge-temple', 'badge-shield',
    'badge-dna', 'badge-atom', 'badge-galaxy', 'badge-meteor', 'badge-ufo',
    'badge-diamond', 'badge-trophy', 'badge-crown', 'badge-star', 'badge-sparkles'
  ];

  for (var i = 1; i <= totalLevels; i++) {
    var isCompleted  = completed.includes(i);
    var isUnlocked   = i === 1 || completed.includes(i - 1);
    var isLocked     = !isUnlocked;
    var delay        = i * 0.02;
    var badgeClass = LEVEL_BADGES[i - 1] || 'badge-star';

    var starsKey  = gameId + '_' + diff + '_' + i;
    var starCount = state.stars[starsKey] || 0;
    
    var nodeClass = 'level-node ' + (isLocked ? 'node-locked' : 'node-unlocked') + (isCompleted ? ' node-completed' : '');
    var titleAttr = isLocked ? 'Requires completing node ' + (i - 1) : '';
    var clickAttr = isLocked ? '' : 'startLevel(' + i + ')';
    
    var contentHtml = isLocked ? '<span class="node-lock">🔒</span>' : '<div class="node-val"><div class="achievement-badge ' + badgeClass + '"></div></div><div class="node-num">' + i + '</div>';
    var checkSpan = isCompleted ? '<span class="node-check">✓</span>'  : '';
    var auraDiv   = (!isLocked && !isCompleted) ? '<div class="node-aura"></div>' : '';

    var starsHtml = isLocked ? '' : '<div class="node-stars">'
      + '<span class="mini-star ' + (starCount >= 1 ? 'filled' : '') + '">⭐</span>'
      + '<span class="mini-star ' + (starCount >= 2 ? 'filled' : '') + '">⭐</span>'
      + '<span class="mini-star ' + (starCount >= 3 ? 'filled' : '') + '">⭐</span>'
      + '</div>';

    html += '<div class="' + nodeClass + '" '
      + 'style="animation-delay:' + delay + 's" '
      + 'title="' + titleAttr + '" '
      + 'onclick="' + clickAttr + '">'
      + contentHtml
      + starsHtml
      + checkSpan
      + '<div class="node-shine"></div>'
      + auraDiv
      + '</div>';
  }

  container.innerHTML = html;
}

window.startLevel = function(lvl) {
  state.currentLevel = lvl;
  state.combo = 0;
  if (typeof SoundEngine !== 'undefined') SoundEngine.playHover();
  navigate('game');
};

window.triggerUnlockExplosion = function(x, y) {
  var container = document.body;
  var explosion = document.createElement('div');
  explosion.className = 'unlock-explosion';
  explosion.style.left = x + 'px';
  explosion.style.top  = y + 'px';

  for (var i = 0; i < 15; i++) {
    var p = document.createElement('div');
    p.className = 'expo-particle';
    var angle = (i / 15) * Math.PI * 2;
    var dist  = 50 + Math.random() * 50;
    p.style.setProperty('--tx', (Math.cos(angle) * dist) + 'px');
    p.style.setProperty('--ty', (Math.sin(angle) * dist) + 'px');
    explosion.appendChild(p);
  }

  container.appendChild(explosion);
  setTimeout(function() { explosion.remove(); }, 1000);

  var brain = document.getElementById('selection-brain');
  if (brain) {
    brain.style.transform = 'scale(1.5) rotate(360deg)';
    setTimeout(function() { brain.style.transform = ''; }, 600);
  }
};
