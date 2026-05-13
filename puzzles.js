function generatePuzzle(type, difficulty, level) {
  const dbCat = state.currentCategory;
  
  if (PUZZLE_DB[dbCat] && PUZZLE_DB[dbCat][type] && PUZZLE_DB[dbCat][type][difficulty]) {
    const list = PUZZLE_DB[dbCat][type][difficulty];
    if (list.length >= 20) {
      const p = list[(level * 10 + state.questionsAnswered) % list.length];
      return {
        html: `
          <div class="puzzle-question">
            <h2>${(type || '').toUpperCase()}</h2>
            <div class="q-text" style="font-size: 1.5rem; margin: 20px 0;">${p.q}</div>
          </div>
          <div class="options-grid">
            ${p.o.map(opt => `<button class="option-btn" onclick="handleAnswer(${opt === p.a})">${opt}</button>`).join('')}
          </div>
        `,
        hint: p.h
      };
    }
  }

  // Fallback to procedural generation with AGGRESSIVE difficulty scaling
  switch (type) {
    case 'quickmath': return genQuickMath(difficulty, level);
    case 'missingnumber': return genMissingNumber(difficulty, level);
    case 'pattern': return genPattern(difficulty, level);
    case 'oddone': return genOddOne(difficulty, level);
    case 'sequence': return genSequence(difficulty, level);
    case 'cardmatch': return genCardMatch(difficulty, level);

    case 'numberrecall': return genNumberRecall(difficulty, level);
    case 'missingitem': return genMissingItem(difficulty, level);
    case 'speedpairs': return genSpeedPairs(difficulty, level);
    case 'sudoku': return genSudoku(difficulty, level);
    case 'reflextap': return genReflexTap(difficulty, level);
    case 'aimtrainer': return genAimTrainer(difficulty, level);
    case 'dodger': return genDodger(difficulty, level);
    case 'rapidcolor': return genRapidColor(difficulty, level);
    case 'speedtype': return genSpeedType(difficulty, level);
    case 'gktrivia': return genGkTrivia(difficulty, level);
    case 'mathquiz': return genMathQuiz(difficulty, level);
    case 'sciencequiz': return genScienceQuiz(difficulty, level);
    case 'historyquiz': return genHistoryQuiz(difficulty, level);
    case 'techquiz': return genTechQuiz(difficulty, level);
    case 'syllogism': return genSyllogism(difficulty, level);
    case 'wordscramble': return genWordScramble(difficulty, level);
    case 'mathchain': return genMathChain(difficulty, level);
    case 'primehunter': return genPrimeHunter(difficulty, level);
    default: return { html: '<p>Neural module not initialized yet.</p>', hint: 'N/A' };
  }
}

function genQuickMath(diff, lvl) {
  const m = diff === 'easy' ? 0.8 : diff === 'medium' ? 1.5 : diff === 'hard' ? 3 : 6;
  const scaling = 1 + (lvl * 0.15);
  const range = 10 * m * scaling;
  
  let result, display;
  if (diff === 'hard' || diff === 'expert' || lvl > 15) {
    const a = Math.floor(Math.random() * (range/2)) + 2;
    const b = Math.floor(Math.random() * 10) + 2;
    const c = Math.floor(Math.random() * (range/4)) + 1;
    const op1 = rand(['+', '-', '*']);
    const op2 = rand(['+', '-']);
    let temp;
    if (op1 === '+') temp = a + b;
    else if (op1 === '-') temp = a - b;
    else temp = a * b;
    if (op2 === '+') result = temp + c;
    else result = temp - c;
    display = `(${a} ${op1 === '*' ? '×' : op1} ${b}) ${op2} ${c}`;
  } else {
    const op = rand(['+', '-', '*', '/'].slice(0, diff === 'easy' ? (lvl > 10 ? 3 : 2) : 4));
    let a, b;
    if (op === '+') { a = Math.floor(Math.random() * range); b = Math.floor(Math.random() * range); result = a + b; }
    else if (op === '-') { a = Math.floor(Math.random() * range) + 10; b = Math.floor(Math.random() * a); result = a - b; }
    else if (op === '*') { a = Math.floor(Math.random() * (5 + m)); b = Math.floor(Math.random() * (5 + lvl/2)); result = a * b; }
    else { b = Math.floor(Math.random() * 8) + 2; result = Math.floor(Math.random() * 10) + 1; a = result * b; }
    display = `${a} ${op === '*' ? '×' : op === '/' ? '÷' : op} ${b}`;
  }

  const options = new Set([result]);
  while (options.size < 4) options.add(result + (Math.floor(Math.random() * 30) - 15));
  const finalOptions = shuffleArr(Array.from(options));

  return {
    html: `
      <div class="puzzle-question math-puzzle">
        <h2>${diff.toUpperCase()} MATH (Node ${lvl})</h2>
        <div class="equation-display" style="font-size: 3.5rem; margin: 40px 0;">${display} = ?</div>
      </div>
      <div class="options-grid">
        ${finalOptions.map(opt => `<button class="option-btn" onclick="handleAnswer(${opt === result})">${opt}</button>`).join('')}
      </div>
    `,
    hint: `Solve the expression from left to right.`
  };
}

function genMissingNumber(diff, lvl) {
  const m = diff === 'easy' ? 5 : diff === 'medium' ? 12 : diff === 'hard' ? 30 : 60;
  const a = Math.floor(Math.random() * m) + 2;
  const b = Math.floor(Math.random() * (m/2)) + 2;
  const op = rand(['+', '×', '-']);
  let target, display, finalAnswer;
  if (op === '+') {
    target = a + b;
    const pos = rand(['a', 'b', 'r']);
    if (pos === 'a') { display = `? + ${b} = ${target}`; finalAnswer = a; }
    else if (pos === 'b') { display = `${a} + ? = ${target}`; finalAnswer = b; }
    else { display = `${a} + ${b} = ?`; finalAnswer = target; }
  } else if (op === '×') {
    target = a * b;
    const pos = rand(['a', 'b']);
    if (pos === 'a') { display = `? × ${b} = ${target}`; finalAnswer = a; }
    else { display = `${a} × ? = ${target}`; finalAnswer = b; }
  } else {
    const high = a + b;
    display = `${high} - ? = ${a}`;
    finalAnswer = high - a;
  }
  const options = new Set([finalAnswer]);
  while (options.size < 4) options.add(finalAnswer + (Math.floor(Math.random() * 16) - 8));
  return {
    html: `
      <div class="puzzle-question">
        <h2>MISSING NODE</h2>
        <div class="equation-display" style="font-size: 3.5rem; letter-spacing: 4px;">${display}</div>
      </div>
      <div class="options-grid">
        ${shuffleArr(Array.from(options)).map(opt => `<button class="option-btn" onclick="handleAnswer(${opt === finalAnswer})">${opt}</button>`).join('')}
      </div>
    `,
    hint: `Reverse the operation to find ?`
  };
}

function genPattern(diff, lvl) {
  const size = (diff === 'easy' && lvl < 10) ? 2 : (diff === 'expert' || (diff === 'hard' && lvl > 10)) ? 4 : 3;
  const total = size * size;
  const missingIdx = total - 1;
  const logicType = rand(['color', 'shape', 'rotate', 'count', 'gradient']);
  const colors = ['#00FF88', '#FF3CAC', '#FFFFFF', '#00FF88', '#FF3CAC', '#FFFFFF', '#00FF88', '#FF3CAC'];
  const shapes = ['■', '▲', '●', '✦', '❤️', '🍀', '🌀', '💎'];
  const gridData = [];
  const seed = Math.floor(Math.random() * 8);
  for (let i = 0; i < total; i++) {
    let style = '', content = '';
    if (logicType === 'color') {
      const c = colors[(seed + i) % colors.length];
      style = `background: ${c}; box-shadow: 0 0 15px ${c};`;
    } else if (logicType === 'shape') {
      content = shapes[(seed + i) % shapes.length];
      style = `color: ${colors[i % colors.length]}; font-size: 2rem;`;
    } else if (logicType === 'rotate') {
      const r = (seed + i) * (diff === 'easy' ? 90 : 45);
      content = '➞';
      style = `transform: rotate(${r}deg); color: #00FF88; font-size: 2rem; font-weight: bold;`;
    } else if (logicType === 'count') {
      content = (seed + (i * (lvl > 10 ? 2 : 1))).toString();
      style = `background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.2); font-weight: 800;`;
    } else {
      const opac = 0.1 + (i / total) * 0.9;
      style = `background: rgba(0, 255, 136, ${opac}); box-shadow: 0 0 10px rgba(0, 255, 136, ${opac});`;
    }
    gridData.push({ style, content, val: i });
  }
  const correct = gridData[missingIdx];
  const options = [{ ...correct }];
  while (options.length < 4) {
    const fIdx = Math.floor(Math.random() * 20);
    const fNode = { content: logicType === 'count' ? fIdx.toString() : (logicType === 'shape' ? shapes[fIdx % 8] : correct.content), 
                    style: logicType === 'color' ? `background: ${colors[fIdx % 8]}` : (logicType === 'rotate' ? `transform: rotate(${(fIdx * 45)}deg)` : correct.style), 
                    val: -1 };
    if (fNode.content !== correct.content || fNode.style !== correct.style) options.push(fNode);
  }
  return {
    html: `
      <div class="puzzle-question">
        <h2 style="color:var(--accent-purple)">NEURAL PATTERN ${size}x${size}</h2>
        <p class="q-sub">${diff.toUpperCase()} LEVEL ${lvl}</p>
        <div class="pattern-grid grid-${size}x${size}" style="max-width: ${size * 80}px; margin: 30px auto;">
          ${gridData.map((item, i) => i === missingIdx ? `<div class="pattern-item missing">?</div>` : `<div class="pattern-item" style="${item.style}">${item.content}</div>`).join('')}
        </div>
      </div>
      <div class="options-grid pattern-options">
        ${shuffleArr(options).map(opt => `
          <button class="pattern-option" onclick="handlePatternAnswer(this, ${opt.val === correct.val})">
            <div class="p-item-inner" style="${(logicType === 'color' || logicType === 'gradient') ? opt.style : opt.style.replace(/border:[^;]+;/g,'').replace(/box-shadow:[^;]+;/g,'').replace(/background:[^;]+;/g,'')}">${opt.content}</div>
          </button>`).join('')}
      </div>
    `,
    hint: `Identify the logic: ${logicType}.`
  };
}

window.handlePatternAnswer = function(el, isCorrect) {
  if (isCorrect) {
    el.classList.add('correct-explosion');
    if (typeof SoundEngine !== 'undefined') SoundEngine.playWin();
    setTimeout(() => handleAnswer(true), 800);
  } else {
    el.classList.add('wrong-shake');
    if (typeof SoundEngine !== 'undefined') SoundEngine.playLose();
    setTimeout(() => el.classList.remove('wrong-shake'), 500);
    state.timer -= 5;
    updateTimerDisplay();
  }
};

function genOddOne(diff, lvl) {
  const bankEasy = [
    { items: ['🍎', '🍌', '🍇', '🥦'], ans: '🥦', h: 'Veggie among Fruits' },
    { items: ['🦁', '🐯', '🐺', '🐮'], ans: '🐮', h: 'Prey among Predators' },
    { items: ['🚗', '🚲', '🚚', '✈️'], ans: '✈️', h: 'Air among Ground vehicles' },
    { items: ['🎻', '🎸', '🎹', '🥁'], ans: '🥁', h: 'Percussion among Strings' },
    { items: ['☕', '🍵', '🥤', '🍞'], ans: '🍞', h: 'Solid among Liquids' },
    { items: ['🌕', '🌓', '🌑', '☀️'], ans: '☀️', h: 'Star among Moons' },
    { items: ['Red', 'Blue', 'Green', 'Square'], ans: 'Square', h: 'Shape among Colors' },
    { items: ['🐶', '🐱', '🐰', '🐊'], ans: '🐊', h: 'Reptile among Mammals' },
    { items: ['🍕', '🍔', '🍟', '🍦'], ans: '🍦', h: 'Dessert among Fast Foods' },
    { items: ['🚀', '✈️', '🛸', '🚌'], ans: '🚌', h: 'Ground among Flying' },
    { items: ['🔴', '🔵', '🟢', '🔷'], ans: '🔷', h: 'Diamond shape among Circles' },
    { items: ['Apple', 'Mango', 'Carrot', 'Grape'], ans: 'Carrot', h: 'Vegetable among Fruits' },
    { items: ['Piano', 'Violin', 'Guitar', 'Flute'], ans: 'Flute', h: 'Wind among String instruments' },
    { items: ['2', '4', '6', '9'], ans: '9', h: 'Odd among Even numbers' },
    { items: ['A', 'E', 'I', 'Z'], ans: 'Z', h: 'Consonant among Vowels' },
    { items: ['🌷', '🌸', '🌻', '🍀'], ans: '🍀', h: 'Clover among Flowers' },
    { items: ['🍰', '🎂', '🧁', '🥐'], ans: '🥐', h: 'Savory among Sweets' },
    { items: ['📱', '💻', '🖥️', '📷'], ans: '📷', h: 'Camera among Computers' },
    { items: ['🏊', '🚴', '🏃', '🏋️'], ans: '🏋️', h: 'Strength among Cardio sports' },
    { items: ['Sun', 'Rain', 'Wind', 'Ocean'], ans: 'Ocean', h: 'Water body among Weather' },
  ];

  const bankMedium = [
    { items: ['⚡', '🔥', '💧', '💻'], ans: '💻', h: 'Tech among Natural elements' },
    { items: ['🇯🇵', '🇰🇷', '🇨🇳', '🇫🇷'], ans: '🇫🇷', h: 'European among Asian countries' },
    { items: ['1', '3', '5', '8'], ans: '8', h: 'Even among Odd numbers' },
    { items: ['Mercury', 'Venus', 'Earth', 'Moon'], ans: 'Moon', h: 'Satellite among Planets' },
    { items: ['Python', 'Java', 'HTML', 'C++'], ans: 'HTML', h: 'Markup among Programming languages' },
    { items: ['Shark', 'Whale', 'Dolphin', 'Eagle'], ans: 'Eagle', h: 'Bird among Marine animals' },
    { items: ['Rose', 'Jasmine', 'Tulip', 'Cactus'], ans: 'Cactus', h: 'Succulent among Flowers' },
    { items: ['Newton', 'Einstein', 'Tesla', 'Shakespeare'], ans: 'Shakespeare', h: 'Writer among Scientists' },
    { items: ['Gold', 'Silver', 'Bronze', 'Plastic'], ans: 'Plastic', h: 'Synthetic among Metals' },
    { items: ['Violin', 'Guitar', 'Drum', 'Sitar'], ans: 'Drum', h: 'Percussion among String instruments' },
    { items: ['Paris', 'Berlin', 'Tokyo', 'Rome'], ans: 'Tokyo', h: 'Asian among European capitals' },
    { items: ['Chlorophyll', 'Melanin', 'Hemoglobin', 'Insulin'], ans: 'Insulin', h: 'Hormone among Pigments' },
    { items: ['Kilometer', 'Kilogram', 'Meter', 'Centimeter'], ans: 'Kilogram', h: 'Mass among Length units' },
    { items: ['Oxygen', 'Nitrogen', 'Carbon', 'Iron'], ans: 'Iron', h: 'Metal among Non-metals' },
    { items: ['Square', 'Rectangle', 'Triangle', 'Sphere'], ans: 'Sphere', h: '3D shape among 2D shapes' },
    { items: ['Cricket', 'Basketball', 'Chess', 'Football'], ans: 'Chess', h: 'Mind sport among Physical sports' },
    { items: ['Amazon', 'Nile', 'Mississippi', 'Sahara'], ans: 'Sahara', h: 'Desert among Rivers' },
    { items: ['Lion', 'Tiger', 'Leopard', 'Giraffe'], ans: 'Giraffe', h: 'Herbivore among Carnivores' },
    { items: ['HTML', 'CSS', 'JavaScript', 'Photoshop'], ans: 'Photoshop', h: 'Design tool among Web technologies' },
    { items: ['Kidney', 'Heart', 'Lung', 'Femur'], ans: 'Femur', h: 'Bone among Organs' },
  ];

  const bankHard = [
    { items: ['Mitosis', 'Meiosis', 'Osmosis', 'Photosynthesis'], ans: 'Photosynthesis', h: 'Plant process among Cell division types' },
    { items: ['Proton', 'Electron', 'Neutron', 'Molecule'], ans: 'Molecule', h: 'Compound among Subatomic particles' },
    { items: ['Beethoven', 'Mozart', 'Bach', 'Picasso'], ans: 'Picasso', h: 'Painter among Musicians' },
    { items: ['Quartz', 'Granite', 'Limestone', 'Bronze'], ans: 'Bronze', h: 'Alloy among Rocks/Minerals' },
    { items: ['Trapezoid', 'Rhombus', 'Ellipse', 'Pentagon'], ans: 'Ellipse', h: 'Curved shape among Polygons' },
    { items: ['RAM', 'ROM', 'SSD', 'GPU'], ans: 'GPU', h: 'Processor among Memory/Storage' },
    { items: ['Hypothesis', 'Theory', 'Law', 'Opinion'], ans: 'Opinion', h: 'Subjective among Scientific terms' },
    { items: ['DNA', 'RNA', 'ATP', 'H2O'], ans: 'H2O', h: 'Compound among Biological molecules' },
    { items: ['Tundra', 'Taiga', 'Sahara', 'Amazon'], ans: 'Sahara', h: 'Desert among Forest biomes' },
    { items: ['Antibody', 'Antigen', 'Enzyme', 'Hormone'], ans: 'Antigen', h: 'Foreign substance among Body-made molecules' },
    { items: ['IPv4', 'IPv6', 'HTTP', 'JPEG'], ans: 'JPEG', h: 'Image format among Network protocols' },
    { items: ['Hadron', 'Lepton', 'Boson', 'Photon'], ans: 'Boson', h: 'Force carrier among Matter particles' },
    { items: ['Allegory', 'Metaphor', 'Simile', 'Algorithm'], ans: 'Algorithm', h: 'CS term among Literary devices' },
    { items: ['Osmium', 'Tungsten', 'Titanium', 'Helium'], ans: 'Helium', h: 'Gas among Heavy metals' },
    { items: ['Keynesian', 'Marxist', 'Freudian', 'Darwinian'], ans: 'Freudian', h: 'Psychology among Economic/Scientific theories' },
    { items: ['Fibonacci', 'Pascal', 'Pythagoras', 'Shakespeare'], ans: 'Shakespeare', h: 'Poet among Mathematicians' },
    { items: ['Syntax', 'Semantics', 'Pragmatics', 'Valence'], ans: 'Valence', h: 'Chemistry among Linguistic concepts' },
    { items: ['Byte', 'Kilobyte', 'Megabyte', 'Decibel'], ans: 'Decibel', h: 'Sound unit among Data units' },
    { items: ['Covalent', 'Ionic', 'Metallic', 'Hydraulic'], ans: 'Hydraulic', h: 'Fluid term among Chemical bonds' },
    { items: ['Inertia', 'Entropy', 'Momentum', 'Photosynthesis'], ans: 'Photosynthesis', h: 'Biology among Physics terms' },
  ];

  const bankExpert = [
    { items: ['Eigenvalue', 'Eigenvector', 'Gradient', 'Mitochondria'], ans: 'Mitochondria', h: 'Biology among Linear Algebra' },
    { items: ['Quark', 'Gluon', 'Muon', 'Allele'], ans: 'Allele', h: 'Genetics among Particle Physics' },
    { items: ['Hamiltonian', 'Lagrangian', 'Lorentzian', 'Shakespearean'], ans: 'Shakespearean', h: 'Literary among Physics/Math terms' },
    { items: ['LSTM', 'CNN', 'RNN', 'DNA'], ans: 'DNA', h: 'Biology among Neural Network types' },
    { items: ['Phenotype', 'Genotype', 'Karyotype', 'Stereotype'], ans: 'Stereotype', h: 'Social concept among Genetics terms' },
    { items: ['Serotonin', 'Dopamine', 'Cortisol', 'Chlorophyll'], ans: 'Chlorophyll', h: 'Plant pigment among Neurotransmitters' },
    { items: ['Geodesic', 'Isomorphism', 'Homeomorphism', 'Peristalsis'], ans: 'Peristalsis', h: 'Biology among Topology terms' },
    { items: ['P-value', 'Z-score', 'T-test', 'Placebo'], ans: 'Placebo', h: 'Medical term among Statistical tools' },
    { items: ['Syntax Tree', 'Heap', 'Stack', 'Nucleosome'], ans: 'Nucleosome', h: 'Biology among Data Structures' },
    { items: ['Markov Chain', 'Bayesian', 'Stochastic', 'Symbiotic'], ans: 'Symbiotic', h: 'Ecology among Probabilistic terms' },
    { items: ['CRISPR', 'PCR', 'ELISA', 'SQL'], ans: 'SQL', h: 'Database language among Biology lab techniques' },
    { items: ['Planck', 'Bohr', 'Heisenberg', 'Hemingway'], ans: 'Hemingway', h: 'Author among Quantum Physicists' },
    { items: ['Transcription', 'Translation', 'Replication', 'Compilation'], ans: 'Compilation', h: 'CS process among Molecular Biology' },
    { items: ['Ribosome', 'Centrosome', 'Lysosome', 'Palindrome'], ans: 'Palindrome', h: 'Word pattern among Cell organelles' },
    { items: ['Divergence', 'Curl', 'Gradient', 'Mitosis'], ans: 'Mitosis', h: 'Biology among Vector Calculus operations' },
    { items: ['Lithosphere', 'Hydrosphere', 'Atmosphere', 'Exosphere'], ans: 'Exosphere', h: 'Outermost layer among Earth surface layers' },
    { items: ['Thermodynamics', 'Quantum Mechanics', 'Relativity', 'Psychoanalysis'], ans: 'Psychoanalysis', h: 'Psychology among Physics theories' },
    { items: ['Entanglement', 'Superposition', 'Decoherence', 'Photosynthesis'], ans: 'Photosynthesis', h: 'Biology among Quantum phenomena' },
    { items: ['Kant', 'Nietzsche', 'Turing', 'Hegel'], ans: 'Turing', h: 'Computer Scientist among Philosophers' },
    { items: ['Fermat', 'Euler', 'Gauss', 'Darwin'], ans: 'Darwin', h: 'Biologist among Mathematicians' },
  ];

  const bankMap = { easy: bankEasy, medium: bankMedium, hard: bankHard, expert: bankExpert };
  const bank = bankMap[diff] || bankEasy;

  // Use a combination of level and questionsAnswered to pick a unique question each time
  const offset = (lvl - 1) * 7 + (state.questionsAnswered || 0);
  const s = bank[offset % bank.length];
  const items = shuffleArr([...s.items]);

  return {
    html: `
      <div class="puzzle-question">
        <h2>ODD ENTITY</h2>
        <p class="q-sub">Find the misfit in this set</p>
      </div>
      <div class="options-grid" style="grid-template-columns: repeat(2, 1fr); gap: 20px;">
        ${items.map(opt => `<button class="option-btn" style="font-size: 2.2rem; min-height: 110px;" onclick="handleAnswer(${opt === s.ans})">${opt}</button>`).join('')}
      </div>
    `,
    hint: s.h
  };
}


function genSequence(diff, lvl) {
  const m = diff === 'easy' ? 2 : diff === 'medium' ? 5 : diff === 'hard' ? 10 : 20;
  const type = rand(['arithmetic', 'geometric', 'double', 'fibonacci'].slice(0, diff === 'easy' ? 1 : diff === 'medium' ? 3 : 4));
  let seq = [], ans, h;
  const start = Math.floor(Math.random() * 10) + 1;
  if (type === 'arithmetic') {
    const step = Math.floor(Math.random() * m) + 2;
    seq = [start, start+step, start+step*2, start+step*3];
    ans = start + step*4; h = `Adding ${step}`;
  } else if (type === 'geometric') {
    seq = [1, 2, 4, 8]; ans = 16; h = "Doubling numbers";
  } else if (type === 'fibonacci') {
    seq = [1, 1, 2, 3, 5]; ans = 8; h = "Sum of previous two";
  } else {
    seq = [1, 3, 7, 15]; ans = 31; h = "Multiply by 2 then add 1";
  }
  const options = new Set([ans]);
  while (options.size < 4) options.add(ans + (Math.floor(Math.random() * 20) - 10));
  return {
    html: `
      <div class="puzzle-question">
        <h2>SEQUENCE LOGIC</h2>
        <div class="pattern-display" style="gap: 15px; margin: 40px 0;">
          ${seq.map(n => `<div class="pattern-item" style="width: 70px; height: 70px; font-size: 1.5rem;">${n}</div>`).join('')}
          <div class="pattern-item blank pulse-cyan" style="width: 70px; height: 70px; color:var(--accent-cyan)">?</div>
        </div>
      </div>
      <div class="options-grid">
        ${shuffleArr(Array.from(options)).map(opt => `<button class="option-btn" onclick="handleAnswer(${opt === ans})">${opt}</button>`).join('')}
      </div>
    `,
    hint: h
  };
}

function genCardMatch(diff, lvl) {
  const base = diff === 'easy' ? 4 : diff === 'medium' ? 8 : diff === 'hard' ? 12 : 16;
  const gridSize = Math.min(30, base + Math.floor(lvl / 2) * 2);
  const icons = shuffleArr(['🧠','💡','⚡','🔥','✨','🧩','🃏','🔢','🚀','⭐','💎','🎨','🌀','🎯','🌈','🛸','🔋','📡','⚙️','🔬','🧪','🔭','🌍','☄️','🐲','❄️','🪐']).slice(0, gridSize / 2);
  const cards = shuffleArr([...icons, ...icons]);
  state.memoryMatched = [];
  state.memoryFlipped = [];
  const cols = gridSize <= 4 ? 2 : gridSize <= 12 ? 4 : gridSize <= 20 ? 5 : 6;
  return {
    html: `
      <div class="puzzle-question">
        <h2>MEMORY MATRIX ${gridSize} NODES</h2>
        <p class="q-sub">${diff.toUpperCase()} LEVEL ${lvl}</p>
      </div>
      <div class="memory-grid" id="memory-grid" style="grid-template-columns: repeat(${cols}, 1fr); gap: 10px; max-width: 550px; margin: 0 auto;">
        ${cards.map((icon, idx) => `
          <div class="memory-card" data-icon="${icon}" data-id="${idx}" onclick="handleFlip(this)">
            <div class="card-face card-back">?</div>
            <div class="card-face card-front" style="font-size: 1.8rem">${icon}</div>
          </div>
        `).join('')}
      </div>
    `,
    hint: `Concentrate on the icons near the center first.`
  };
}

window.handleFlip = function(card) {
  if (state.memoryLock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
  card.classList.add('flipped');
  state.memoryFlipped.push(card);
  if (state.memoryFlipped.length === 2) {
    state.memoryLock = true;
    const [c1, c2] = state.memoryFlipped;
    if (c1.dataset.icon === c2.dataset.icon) {
      setTimeout(() => {
        c1.classList.add('matched', 'card-match-burst');
        c2.classList.add('matched', 'card-match-burst');
        state.memoryMatched.push(c1.dataset.icon);
        state.memoryFlipped = [];
        state.memoryLock = false;
        if (typeof SoundEngine !== 'undefined') SoundEngine.playWin();
        const totalPairs = document.querySelectorAll('.memory-card').length / 2;
        if (state.memoryMatched.length === totalPairs) {
          setTimeout(() => handleAnswer(true), 600);
        }
      }, 600);
    } else {
      setTimeout(() => {
        c1.classList.remove('flipped');
        c2.classList.remove('flipped');
        state.memoryFlipped = [];
        state.memoryLock = false;
      }, 1000);
    }
  }
};

function genSudoku(diff, lvl) {
  const board = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 3, 4, 1], [4, 1, 2, 3]];
  const b = JSON.parse(JSON.stringify(board));
  if (Math.random() > 0.5) [b[0], b[1]] = [b[1], b[0]];
  const final = shuffleArr(b);
  const puzzle = final.map(row => [...row]);
  const clues = diff === 'easy' ? 10 : diff === 'medium' ? 7 : diff === 'hard' ? 5 : 4;
  const hideCount = Math.max(12, 16 - clues - Math.floor(lvl / 4));
  let h = 0;
  while (h < hideCount) {
    const r = Math.floor(Math.random() * 4), c = Math.floor(Math.random() * 4);
    if (puzzle[r][c] !== 0) { puzzle[r][c] = 0; h++; }
  }
  return {
    html: `
      <div class="puzzle-question">
        <h2>MINI SUDOKU</h2>
        <p class="q-sub">${diff.toUpperCase()} MODE - NODE ${lvl}</p>
      </div>
      <div class="sudoku-grid" style="grid-template-columns: repeat(4, 1fr); max-width: 340px; gap: 8px; margin: 0 auto 30px;">
        ${puzzle.map((row, r) => row.map((val, c) => `
          <div class="soduku-cell ${val !== 0 ? 'given' : ''}" 
               style="height: 80px; font-size: 2rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); cursor: pointer;"
               onclick="selectSudokuCell(this, ${r}, ${c}, ${final[r][c]})">
            ${val !== 0 ? val : ''}
          </div>`).join('')).join('')}
      </div>
      <div class="number-pad" style="display: flex; gap: 15px; justify-content: center;">
        ${[1,2,3,4].map(n => `<button class="num-btn" style="width: 70px; height: 70px; font-size: 1.6rem; border-radius: 15px;" onclick="inputSudokuNumber(${n})">${n}</button>`).join('')}
      </div>
    `,
    hint: `Check every row and 2x2 quadrant.`
  };
}

window.selectSudokuCell = function(el, r, c, correctVal) {
  if (el.classList.contains('given')) return;
  document.querySelectorAll('.soduku-cell').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  el.style.borderColor = '#00FF88';
  el.style.background = 'rgba(0, 255, 136, 0.1)';
  state.selectedSudokuCell = { el, r, c, correctVal };
};

window.inputSudokuNumber = function(n) {
  if (!state.selectedSudokuCell) return;
  const { el, correctVal } = state.selectedSudokuCell;
  el.textContent = n;
  if (n === correctVal) {
    el.classList.remove('error');
    el.classList.add('solved');
    el.style.color = 'var(--accent-cyan)';
    el.style.textShadow = '0 0 10px var(--accent-cyan)';
    const allCells = document.querySelectorAll('.soduku-cell');
    let complete = true;
    allCells.forEach((cell) => {
        if (cell.textContent.trim() === '') complete = false;
    });
    if (complete) handleAnswer(true);
  } else {
    el.classList.add('error');
    if (typeof showToast !== 'undefined') showToast("Incorrect number!", "error", 800);
    state.timer -= 2;
    updateTimerDisplay();
  }
};

function genReflexTap(diff, lvl) {
  const m = diff === 'easy' ? 1 : diff === 'medium' ? 1.5 : diff === 'hard' ? 2 : 3;
  state.tapsLeft = Math.floor((8 + lvl * 1.5) * m);
  state.tapMax = state.tapsLeft;
  return {
    html: `
      <div class="puzzle-question">
        <h2>REFLEX SPEED TEST</h2>
        <div class="tap-progress">Targets Remaining: <span id="nodes-count" style="color:var(--accent-gold); font-size: 2rem;">${state.tapsLeft}</span></div>
      </div>
      <div class="reflex-field-container" style="height: 450px; background: radial-gradient(circle at center, rgba(30,27,75,0.5) 0%, transparent 100%);">
        <div class="reflex-field" id="reflex-field" style="width: 100%; height: 100%;">
          <div class="field-scanner"></div>
        </div>
      </div>
    `,
    hint: `Focus on the center. Don't blink!`,
    bindCallback: () => startReflexEngine(diff, lvl)
  };
}

function genWordScramble(diff, lvl) {
  const words = {
    easy: ['MIND', 'GAME', 'FAST', 'CODE', 'NODE', 'GRID', 'CORE', 'DATA', 'FLOW', 'CHIP'],
    medium: ['NEURAL', 'PUZZLE', 'MASTER', 'MEMORY', 'MATRIX', 'VECTOR', 'SIGNAL', 'BINARY', 'SYNAPS', 'LOGIC'],
    hard: ['COGNITIVE', 'ALGORITHM', 'SYNERGY', 'DYNAMIC', 'PROTOCOL', 'TERMINAL', 'CIRCUIT', 'QUANTUM', 'NETWORK', 'FIBER'],
    expert: ['NEUROSURGEON', 'CRYPTOGRAPHY', 'EQUILIBRIUM', 'AUTONOMOUS', 'INTELLIGENCE', 'ARCHITECTURE', 'BLOCKCHAIN', 'NANOTECH']
  };
  const pool = words[diff] || words.easy;
  const word = pool[(lvl - 1) % pool.length].toUpperCase();
  let shuffled = word;
  while (shuffled === word) shuffled = shuffleArr(word.split('')).join('');
  
  return {
    html: `
      <div class="puzzle-question">
        <h2>UNSCRAMBLE</h2>
        <p class="q-sub">${diff.toUpperCase()} LEVEL - NODE ${lvl}</p>
      </div>
      <div class="word-arena">
        <div class="letter-slots" id="letter-slots" style="display: flex; gap: 12px; justify-content: center; margin: 40px 0; min-height: 70px;">
          ${word.split('').map((_, i) => `<div class="letter-slot" data-index="${i}" style="width: 65px; height: 75px; border-bottom: 5px solid rgba(0, 255, 136, 0.5); background: rgba(255,255,255,0.03); border-radius: 10px 10px 0 0; display: flex; align-items: center; justify-content: center; font-size: 2.2rem; font-weight: 900; transition: all 0.3s;"></div>`).join('')}
        </div>
        <div class="letters-pool" id="letters-pool" style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap; padding: 20px; background: rgba(0,0,0,0.2); border-radius: 20px; border: 1px solid rgba(255,255,255,0.05);">
          ${shuffled.split('').map((char, i) => `
            <div class="draggable-letter" id="pool-char-${i}" data-char="${char}" 
                 style="width: 65px; height: 65px; background: rgba(30,27,75,0.9); border: 2px solid var(--accent-purple); font-size: 2rem; border-radius: 15px; box-shadow: 0 8px 20px rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
              ${char}
            </div>`).join('')}
        </div>
      </div>
    `,
    hint: `The word is related to technology. Starts with ${word[0]}.`,
    bindCallback: () => initWordDrag(word)
  };
}


function genNumberRecall(diff, lvl) {
  // Faster digit scaling: starts at 4, increment every 2 levels
  const digits = Math.min(15, 4 + Math.floor((lvl - 1) / 2));
  const number = Array.from({length: digits}, () => Math.floor(Math.random() * 10)).join('');
  
  return {
    html: `
      <div class="puzzle-question">
        <h2>NUMBER RECALL</h2>
        <div id="recall-display" style="font-size: 3.5rem; letter-spacing: 8px; font-weight: 800; color: var(--accent-cyan); margin: 40px 0;">${number}</div>
        <div id="recall-input-area" style="display: none;">
          <input type="number" id="recall-input" class="glass-input" placeholder="Enter the number" style="font-size: 2rem; text-align: center; width: 100%; margin-bottom: 20px;">
          <button class="btn btn-primary" onclick="checkRecallAnswer('${number}')">Verify</button>
        </div>
      </div>
    `,
    hint: `Group the numbers in your mind, like 12-34-56.`,
    bindCallback: () => {
      const memorizationTime = Math.max(1000, (digits * 600) - (lvl * 100));
      setTimeout(() => {
        const display = document.getElementById('recall-display');
        const inputArea = document.getElementById('recall-input-area');
        if (display && inputArea) {
          display.style.display = 'none';
          inputArea.style.display = 'block';
          document.getElementById('recall-input').focus();
        }
      }, memorizationTime);
    }
  };
}

function genMissingItem(diff, lvl) {
  const count = diff === 'easy' ? 4 + Math.floor(lvl / 5) : diff === 'medium' ? 6 + Math.floor(lvl / 4) : 8 + Math.floor(lvl / 3);
  const items = ['🍎','🍌','🍉','🍇','🍓','🍔','🍕','🍦','🍩','🍪','🚗','✈️','🚀','🎸','📱','💻','⌚','⚽','🏀','🎾'];
  const selection = shuffleArr(items).slice(0, count);
  const missingIndex = Math.floor(Math.random() * count);
  const missingItem = selection[missingIndex];
  
  // Create the shown array (all items)
  const showItems = [...selection];
  
  // Create the test array (without the missing item)
  const testItems = [...selection];
  testItems.splice(missingIndex, 1);
  shuffleArr(testItems); // shuffle so position doesn't give it away
  
  // Generate options (the correct missing item + 3 distractors)
  const pool = items.filter(x => !testItems.includes(x) && x !== missingItem);
  const distractors = shuffleArr(pool).slice(0, 3);
  const options = shuffleArr([missingItem, ...distractors]);
  
  return {
    html: `
      <div class="puzzle-question">
        <h2>MISSING ITEM</h2>
        <p class="q-sub" id="missing-status">Memorize these items!</p>
        <div id="missing-show-phase" style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin: 30px auto; font-size: 3rem;">
          ${showItems.map(item => `<span>${item}</span>`).join('')}
        </div>
        <div id="missing-test-phase" style="display: none;">
          <div style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin: 20px auto; font-size: 2.5rem; filter: grayscale(0.2);">
            ${testItems.map(item => `<span>${item}</span>`).join('')}
          </div>
          <div class="options-grid" style="margin-top: 20px;">
            ${options.map(opt => `<button class="option-btn" onclick="handleAnswer('${opt}' === '${missingItem}')">${opt}</button>`).join('')}
          </div>
        </div>
      </div>
    `,
    hint: "Try making a short story using the items to remember them.",
    bindCallback: () => {
      // Hide the initial array and show the test array after a delay
      setTimeout(() => {
        const showDiv = document.getElementById('missing-show-phase');
        const testDiv = document.getElementById('missing-test-phase');
        const statusEl = document.getElementById('missing-status');
        if (showDiv && testDiv && statusEl) {
          showDiv.style.display = 'none';
          testDiv.style.display = 'block';
          statusEl.textContent = "Which item is missing?";
        }
      }, 3000 + (count * 500)); // Dynamic wait time based on item count
    }
  };
}

function genSpeedPairs(diff, lvl) {
  const p = genCardMatch(diff, lvl);
  p.html = p.html.replace('MEMORY MATRIX', '⚡ SPEED PAIRS');
  state.timer = Math.max(10, 30 - (lvl * 1)); // Aggressive timer
  return p;
}

function genMathChain(diff, lvl) {
  const steps = Math.min(6, 3 + Math.floor(lvl / 5));
  let current = Math.floor(Math.random() * 10) + 1;
  const chain = [{val: current, op: 'Start'}];
  
  for(let i=0; i<steps; i++) {
    const op = rand(['+', '-', '*'].slice(0, lvl > 10 ? 3 : 2));
    let val = Math.floor(Math.random() * 5) + 1;
    if (op === '+') current += val;
    else if (op === '-') current -= val;
    else { val = Math.floor(Math.random() * 3) + 2; current *= val; }
    chain.push({op, val});
  }
  
  const options = new Set([current]);
  while (options.size < 4) options.add(current + (Math.floor(Math.random() * 20) - 10));
  
  return {
    html: `
      <div class="puzzle-question">
        <h2>MATH CHAIN</h2>
        <div class="chain-wrap" style="display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 15px; margin: 30px 0;">
          ${chain.map((item, i) => `
            <div class="chain-item" style="padding: 12px 20px; background: rgba(0, 255, 136, 0.07); border: 1px solid rgba(0, 255, 136, 0.35); border-radius: 12px;">
              ${i === 0 ? `<span style="font-size: 1.5rem; font-weight: 800;">${item.val}</span>` : `<span style="color:#FF3CAC; margin-right: 5px;">${item.op === '*' ? '×' : item.op}</span> <span style="font-size: 1.2rem; font-weight: 700;">${item.val}</span>`}
            </div>
            ${i < chain.length - 1 ? `<div style="color: var(--text-secondary);">➔</div>` : ''}
          `).join('')}
          <div style="font-size: 1.5rem; font-weight: 800; color: var(--accent-pink);">?</div>
        </div>
      </div>
      <div class="options-grid">
        ${shuffleArr(Array.from(options)).map(opt => `<button class="option-btn" onclick="handleAnswer(${opt === current})">${opt}</button>`).join('')}
      </div>
    `,
    hint: `Calculate step by step in the order of the arrows.`
  };
}

function genPrimeHunter(diff, lvl) {
  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  const count = 12;
  const targetCount = 3 + Math.floor(lvl / 6);
  const selectedPrimes = shuffleArr(primes).slice(0, targetCount);
  const pool = Array.from({length: 30}, (_, i) => i + 2).filter(n => !primes.includes(n));
  const selectedNons = shuffleArr(pool).slice(0, count - targetCount);
  const grid = shuffleArr([...selectedPrimes, ...selectedNons]);
  
  return {
    html: `
      <div class="puzzle-question">
        <h2>PRIME HUNTER</h2>
        <p class="q-sub">Find all ${targetCount} prime numbers</p>
        <div class="options-grid" style="grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 25px;">
          ${grid.map(n => `<button class="option-btn prime-btn" style="padding: 15px; font-size: 1.2rem;" onclick="checkPrime(this, ${primes.includes(n)})">${n}</button>`).join('')}
        </div>
      </div>
    `,
    hint: `Prime numbers only have two factors: 1 and themselves.`,
    bindCallback: () => {
      state.primesFound = 0;
      state.totalPrimes = targetCount;
    }
  };
}

// Global game callbacks


window.checkRecallAnswer = function(correct) {
  const input = document.getElementById('recall-input').value;
  handleAnswer(input === correct);
};



window.checkPrime = function(el, isPrime) {
  if (el.disabled) return;
  el.disabled = true;
  if (isPrime) {
    el.style.background = 'var(--accent-green)';
    state.primesFound++;
    if (state.primesFound === state.totalPrimes) {
      handleAnswer(true);
    }
  } else {
    el.style.background = 'var(--accent-pink)';
    handleAnswer(false);
  }
};

function genAimTrainer(diff, lvl) {
  const p = genReflexTap(diff, lvl);
  p.html = p.html.replace('REFLEX SPEED TEST', '🎯 AIM TRAINER');
  return p;
}

function genDodger(diff, lvl) {
  const m = diff === 'easy' ? 0.8 : diff === 'medium' ? 1.2 : diff === 'hard' ? 1.5 : 2;
  const timeLimit = Math.floor(8 + lvl * m);
  
  return {
    html: `
      <div class="puzzle-question" style="margin-bottom: 10px;">
        <h2>☄️ DODGER</h2>
        <div class="tap-progress">Survive: <span id="dodger-time" style="color:var(--accent-cyan); font-size: 2rem; font-weight:900;">${timeLimit}</span>s</div>
      </div>
      <div id="dodger-container" style="height: 380px; position:relative; overflow:hidden; border-radius:20px; background: rgba(4,8,15,0.9); border: 2px solid rgba(0,255,136,0.4); box-shadow: inset 0 0 30px rgba(0,0,0,0.9), 0 0 20px rgba(255,60,172,0.1);">
        <div id="dodger-player" style="position:absolute; width:45px; height:45px; background:#00FF88; border-radius:50%; box-shadow:0 0 25px rgba(0,255,136,0.9); left:50%; bottom:15px; transform:translateX(-50%); transition: left 0.1s ease-out; z-index: 10;"></div>
      </div>
      <div style="display:flex; justify-content:center; gap:20px; margin-top:20px;">
        <button class="btn btn-secondary glass-input" id="btn-dodge-left" style="width:100px; font-size:2rem; padding: 10px;">⬅️</button>
        <button class="btn btn-secondary glass-input" id="btn-dodge-right" style="width:100px; font-size:2rem; padding: 10px;">➡️</button>
      </div>
    `,
    hint: `Tap the arrows or use Left/Right keyboard keys to dodge the red objects!`,
    bindCallback: () => {
      let timeleft = timeLimit;
      let playerX = 50; 
      let isGameOver = false;
      const player = document.getElementById('dodger-player');
      const container = document.getElementById('dodger-container');
      
      const moveLeft = () => { if(isGameOver) return; playerX = Math.max(5, playerX - 12); player.style.left = playerX + '%'; };
      const moveRight = () => { if(isGameOver) return; playerX = Math.min(95, playerX + 12); player.style.left = playerX + '%'; };
      
      const keyHandler = (e) => {
        if(e.key === 'ArrowLeft') moveLeft();
        if(e.key === 'ArrowRight') moveRight();
      };
      
      document.getElementById('btn-dodge-left').onclick = moveLeft;
      document.getElementById('btn-dodge-right').onclick = moveRight;
      window.addEventListener('keydown', keyHandler);
      
      const spawnRate = diff === 'easy' ? 800 : diff === 'medium' ? 600 : diff === 'hard' ? 450 : 300;
      
      const tInt = setInterval(() => {
        if(isGameOver || state.page !== 'game') return cleanup();
        timeleft--;
        const timeEl = document.getElementById('dodger-time');
        if(timeEl) timeEl.textContent = timeleft;
        if(timeleft <= 0) endGame(true);
      }, 1000);
      
      const sInt = setInterval(() => {
        if(isGameOver || state.page !== 'game') return cleanup();
        
        const obj = document.createElement('div');
        const size = Math.random() * 20 + 20; // 20px to 40px
        obj.style.position = 'absolute';
        obj.style.width = size + 'px';
        obj.style.height = size + 'px';
        obj.style.background = 'var(--accent-pink)';
        obj.style.borderRadius = Math.random() > 0.5 ? '5px' : '50%';
        obj.style.boxShadow = '0 0 15px var(--accent-pink)';
        obj.style.left = Math.random() * 90 + 5 + '%';
        obj.style.top = '-50px';
        
        // Calculate fall duration based on difficulty
        const fallSpeed = diff === 'easy' ? 1.8 : diff === 'medium' ? 1.4 : diff === 'hard' ? 1.0 : 0.7;
        obj.style.transition = 'top ' + fallSpeed + 's linear';
        container.appendChild(obj);
        
        setTimeout(() => { if(!isGameOver) obj.style.top = '120%'; }, 50);
        
        const cInt = setInterval(() => {
           if(isGameOver) { clearInterval(cInt); return; }
           if(!player || !obj.parentNode) { clearInterval(cInt); return; }
           
           const pRect = player.getBoundingClientRect();
           const oRect = obj.getBoundingClientRect();
           
           // Simple collision detection
           if (!(pRect.right - 5 < oRect.left || 
                 pRect.left + 5 > oRect.right || 
                 pRect.bottom - 5 < oRect.top || 
                 pRect.top + 5 > oRect.bottom)) {
                 endGame(false);
           }
           
           if(oRect.top > window.innerHeight) {
              clearInterval(cInt);
              obj.remove();
           }
        }, 50);
      }, spawnRate);
      
      function cleanup() {
         clearInterval(tInt);
         clearInterval(sInt);
         window.removeEventListener('keydown', keyHandler);
      }
      
      function endGame(win) {
         if(isGameOver) return;
         isGameOver = true;
         cleanup();
         handleAnswer(win);
      }
    }
  };
}

function genRapidColor(diff, lvl) {
  const targetColor = rand(['GREEN', 'MAGENTA', 'WHITE', 'BLACK']);
  const colorMap = { 'GREEN': '#00FF88', 'MAGENTA': '#FF3CAC', 'WHITE': '#FFFFFF', 'BLACK': '#04080F' };
  const options = shuffleArr(['GREEN', 'MAGENTA', 'WHITE', 'BLACK']);

  return {
    html: `
      <div class="puzzle-question">
        <h2>RAPID COLOR</h2>
        <div class="color-prompt" style="font-size: 3rem; font-weight: 900; color: ${colorMap[targetColor]}; margin: 40px 0; text-shadow: 0 0 20px ${colorMap[targetColor]}">${targetColor}</div>
        <p class="q-sub">Tap the button that matches the NAME of the color above!</p>
      </div>
      <div class="options-grid">
        ${options.map(opt => `<button class="option-btn" onclick="handleAnswer(${opt === targetColor})">${opt}</button>`).join('')}
      </div>
    `,
    hint: `Ignore the text color, focus on the word itself!`
  };
}

function genSpeedType(diff, lvl) {
  const wordsByDiff = {
    easy:   ['NODE', 'FLOW', 'CODE', 'DATA', 'MIND', 'FAST', 'GRID', 'CORE', 'LINK', 'SCAN'],
    medium: ['NEURAL', 'MATRIX', 'BINARY', 'SIGNAL', 'VECTOR', 'SYNAPSE', 'MEMORY', 'SYSTEM', 'FILTER', 'STREAM'],
    hard:   ['COGNITIVE', 'DYNAMIC', 'QUANTUM', 'PROTOCOL', 'TERMINAL', 'CIRCUIT', 'NETWORK', 'ALGORITHM', 'COMPILER', 'DATABASE'],
    expert: ['CRYPTOGRAPHY', 'NANOTECH', 'NEUROSURGEON', 'BLOCKCHAIN', 'AUTONOMOUS', 'ARCHITECTURE', 'INTELLIGENCE', 'EQUILIBRIUM', 'INFRASTRUCTURE', 'CYBERNETIC']
  };
  const pool = wordsByDiff[diff] || wordsByDiff.medium;

  // Pick a different word each question using questionsAnswered as offset
  const offset = (state.questionsAnswered || 0) + (lvl - 1) * 3;
  // Shuffle deterministically based on lvl, then pick by questionsAnswered position
  const shuffled = [...pool].sort((a, b) => {
    const hashA = (a.charCodeAt(0) * 31 + lvl * 7) % pool.length;
    const hashB = (b.charCodeAt(0) * 31 + lvl * 7) % pool.length;
    return hashA - hashB;
  });
  const target = shuffled[offset % pool.length];

  // Set an aggressive time limit based on word length and difficulty
  const baseTime = Math.ceil(target.length * 0.8) + 3;
  const diffPenalty = diff === 'easy' ? 4 : diff === 'medium' ? 2 : diff === 'hard' ? -1 : -3;
  state.timer = Math.max(4, baseTime + diffPenalty - Math.floor(lvl / 5));

  return {
    html: `
      <div class="puzzle-question">
        <h2>SPEED TYPE</h2>
        <div class="type-display" style="font-size: 3.5rem; letter-spacing: 5px; color: var(--accent-cyan); margin: 40px 0; text-shadow: 0 0 20px var(--accent-cyan);">${target}</div>
        <input type="text" id="speed-type-input" class="glass-input" placeholder="Type here..."
               style="font-size: 1.5rem; text-align: center; width: 100%;"
               oninput="if(this.value.toUpperCase() === '${target}') handleAnswer(true)">
      </div>
    `,
    hint: `Type exactly what you see as fast as possible. ${target.length} characters.`,
    bindCallback: () => setTimeout(() => document.getElementById('speed-type-input')?.focus(), 100)
  };
}

const QUIZ_DATA = {
  gktrivia: [
    { q: "What is the capital of France?", o: ["London", "Berlin", "Paris", "Madrid"], a: "Paris" },
    { q: "Which planet is known as the Red Planet?", o: ["Venus", "Mars", "Jupiter", "Saturn"], a: "Mars" },
    { q: "Who painted the Mona Lisa?", o: ["Van Gogh", "Picasso", "Da Vinci", "Dalí"], a: "Da Vinci", h: "He was a famous Italian polymath of the Renaissance." },
    { q: "What is the largest ocean on Earth?", o: ["Atlantic", "Indian", "Arctic", "Pacific"], a: "Pacific", h: "It covers more than 30% of the Earth's surface." },
    { q: "Which currency is used in Japan?", o: ["Yuan", "Yen", "Won", "Baht"], a: "Yen" },
    { q: "In which year did the Berlin Wall fall?", o: ["1987", "1989", "1991", "1993"], a: "1989" },
    { q: "What is the longest river in the world?", o: ["Amazon", "Nile", "Yangtze", "Mississippi"], a: "Nile" },
    { q: "Which continent is the Sahara Desert in?", o: ["Asia", "South America", "Africa", "Australia"], a: "Africa" },
    { q: "What is the smallest country in the world?", o: ["Monaco", "Nauru", "Vatican City", "San Marino"], a: "Vatican City" },
    { q: "Who wrote 'Romeo and Juliet'?", o: ["Marlowe", "Shakespeare", "Milton", "Chaucer"], a: "Shakespeare" },
    { q: "What is the hardest natural substance?", o: ["Gold", "Iron", "Diamond", "Platinum"], a: "Diamond" },
    { q: "Which country gifted the Statue of Liberty?", o: ["UK", "France", "Germany", "Italy"], a: "France" },
    { q: "What gas do humans need to breathe?", o: ["Nitrogen", "Carbon Dioxide", "Hydrogen", "Oxygen"], a: "Oxygen" },
    { q: "Who was the first man to walk on the moon?", o: ["Buzz Aldrin", "Yuri Gagarin", "Neil Armstrong", "John Glenn"], a: "Neil Armstrong" },
    { q: "What is the main ingredient in hummus?", o: ["Lentils", "Chickpeas", "Soybeans", "Peas"], a: "Chickpeas" },
    { q: "What is the most spoken language?", o: ["Spanish", "English", "Mandarin", "Hindi"], a: "Mandarin" },
    { q: "Which element has the symbol 'O'?", o: ["Osmium", "Oxygen", "Oganesson", "Ouro"], a: "Oxygen" },
    { q: "Mount Everest is in which range?", o: ["Andes", "Rockies", "Alps", "Himalayas"], a: "Himalayas" },
    { q: "How many bones in an adult human body?", o: ["196", "206", "216", "226"], a: "206" },
    { q: "Which animal is the 'King of the Jungle'?", o: ["Tiger", "Leopard", "Lion", "Gorilla"], a: "Lion" },
    { q: "Capital of Japan?", o: ["Kyoto", "Osaka", "Tokyo", "Seoul"], a: "Tokyo" },
    { q: "Tallest building in the world?", o: ["Eiffel", "Burj Khalifa", "Empire State", "Shanghai"], a: "Burj Khalifa" },
    { q: "Largest desert in the world?", o: ["Sahara", "Gobi", "Antarctic", "Kalahari"], a: "Antarctic" },
    { q: "Which country has most population?", o: ["China", "India", "USA", "Russia"], a: "India" },
    { q: "Currency of USA?", o: ["Euro", "Pound", "Dollar", "Rupee"], a: "Dollar" },
    { q: "Longest river in India?", o: ["Yamuna", "Ganga", "Godavari", "Narmada"], a: "Ganga" },
    { q: "National animal of India?", o: ["Lion", "Tiger", "Elephant", "Leopard"], a: "Tiger" },
    { q: "How many colors in a rainbow?", o: ["5", "6", "7", "8"], a: "7" },
    { q: "Seeds on the outside fruit?", o: ["Apple", "Mango", "Strawberry", "Grape"], a: "Strawberry" },
    { q: "The capital of Italy?", o: ["Milan", "Venice", "Rome", "Naples"], a: "Rome" }
  ],
  mathquiz: [
    { q: "What is 12 x 12?", o: ["124", "144", "164", "142"], a: "144" },
    { q: "Square root of 81?", o: ["7", "8", "9", "10"], a: "9" },
    { q: "What is 15% of 200?", o: ["20", "25", "30", "35"], a: "30" },
    { q: "Solve: 5 + 3 x 2", o: ["16", "11", "13", "10"], a: "11" },
    { q: "What is 2 to the power of 5?", o: ["16", "32", "64", "12"], a: "32" },
    { q: "What is 144 / 12?", o: ["10", "11", "12", "14"], a: "12" },
    { q: "Sum of angles in a triangle?", o: ["90°", "180°", "270°", "360°"], a: "180°" },
    { q: "What is 7 multiplied by 8?", o: ["48", "54", "56", "64"], a: "56" },
    { q: "What is 1000 - 375?", o: ["615", "625", "635", "645"], a: "625" },
    { q: "Next prime after 7?", o: ["9", "11", "13", "10"], a: "11" },
    { q: "Square of 15?", o: ["125", "225", "255", "325"], a: "225" },
    { q: "How many sides in a hexagon?", o: ["5", "6", "7", "8"], a: "6" },
    { q: "Solve: (10 + 5) * 2", o: ["20", "25", "30", "35"], a: "30" },
    { q: "What is 1/4 of 100?", o: ["20", "25", "40", "50"], a: "25" },
    { q: "Which is a prime number?", o: ["9", "15", "21", "23"], a: "23" },
    { q: "0.5 as a fraction?", o: ["1/2", "1/4", "1/5", "2/5"], a: "1/2" },
    { q: "How many seconds in 5 minutes?", o: ["200", "250", "300", "350"], a: "300" },
    { q: "What is 9 x 9?", o: ["72", "81", "90", "99"], a: "81" },
    { q: "Value of Pi (approx)?", o: ["3.12", "3.14", "3.16", "3.18"], a: "3.14" },
    { q: "10 * 10 * 10 is?", o: ["100", "1000", "10000", "1"], a: "1000" },
    { q: "What is 25 x 4?", o: ["75", "100", "125", "150"], a: "100" },
    { q: "Square root of 169?", o: ["11", "12", "13", "14"], a: "13" },
    { q: "What is 1/3 of 90?", o: ["20", "30", "40", "45"], a: "30" },
    { q: "Solve: 20 - 5 x 3", o: ["45", "5", "15", "10"], a: "5" },
    { q: "Degrees in a circle?", o: ["90", "180", "270", "360"], a: "360" },
    { q: "What is 11 squared?", o: ["111", "121", "131", "141"], a: "121" },
    { q: "10% of 500?", o: ["5", "50", "100", "500"], a: "50" },
    { q: "Cube of 3?", o: ["9", "18", "27", "33"], a: "27" },
    { q: "Sides in an octagon?", o: ["6", "7", "8", "10"], a: "8" },
    { q: "What is 50 + 25 + 10?", o: ["75", "85", "95", "100"], a: "85" }
  ],
  sciencequiz: [
    { q: "What is the chemical symbol for Gold?", o: ["Gd", "Ag", "Au", "Pb"], a: "Au" },
    { q: "What gas do plants absorb?", o: ["Oxygen", "Nitrogen", "CO2", "Helium"], a: "CO2" },
    { q: "The boiling point of water is?", o: ["90°C", "100°C", "110°C", "120°C"], a: "100°C" },
    { q: "Largest bone in the human body?", o: ["Rib", "Skull", "Femur", "Spine"], a: "Femur" },
    { q: "Which organ produces insulin?", o: ["Liver", "Kidney", "Heart", "Pancreas"], a: "Pancreas", h: "It's located behind the stomach." },
    { q: "What is the power house of the cell?", o: ["Nucleus", "Ribosome", "Mitochondria", "Vacuole"], a: "Mitochondria", h: "The name starts with 'Mato...'." },
    { q: "Atomic number of Hydrogen?", o: ["1", "2", "3", "0"], a: "1" },
    { q: "Who proposed E=mc²?", o: ["Newton", "Einstein", "Tesla", "Bohr"], a: "Einstein" },
    { q: "Speed of light is approx?", o: ["300k km/s", "150k km/s", "500k km/s", "1M km/s"], a: "300k km/s" },
    { q: "Which planet is largest?", o: ["Venus", "Jupiter", "Saturn", "Neptune"], a: "Jupiter" },
    { q: "Metal that is liquid at room temp?", o: ["Iron", "Lead", "Mercury", "Tin"], a: "Mercury" },
    { q: "Which vitamin is from sunlight?", o: ["A", "B", "C", "D"], a: "D" },
    { q: "What part of the brain controls balance?", o: ["Cerebrum", "Cerebellum", "Brainstem", "Thalamus"], a: "Cerebellum" },
    { q: "Normal human body temp in Celsius?", o: ["35°", "36°", "37°", "38°"], a: "37°" },
    { q: "Main gas in Earth's atmosphere?", o: ["Oxygen", "CO2", "Nitrogen", "Argon"], a: "Nitrogen" },
    { q: "What do calluses protect?", o: ["Muscle", "Bone", "Skin", "Nerve"], a: "Skin" },
    { q: "Chemical symbol for Water?", o: ["CO2", "H2O", "O2", "NaCl"], a: "H2O" },
    { q: "How many planets in our solar system?", o: ["7", "8", "9", "10"], a: "8" },
    { q: "Which galaxy is Earth in?", o: ["Andromeda", "Milky Way", "Sombrero", "Cartwheel"], a: "Milky Way" },
    { q: "Unit to measure electrical current?", o: ["Volt", "Watt", "Ampere", "Ohm"], a: "Ampere" },
    { q: "Planet closest to the Sun?", o: ["Venus", "Mars", "Mercury", "Earth"], a: "Mercury" },
    { q: "Red liquid in thermometers?", o: ["Water", "Oil", "Mercury", "Alcohol"], a: "Mercury" },
    { q: "Force that pulls to Earth?", o: ["Magnetism", "Gravity", "Friction", "Inertia"], a: "Gravity" },
    { q: "Which planet has rings?", o: ["Earth", "Mars", "Saturn", "Jupiter"], a: "Saturn" },
    { q: "Gas we breathe out?", o: ["Oxygen", "CO2", "Nitrogen", "Methane"], a: "CO2" },
    { q: "Study of plants?", o: ["Zoology", "Botany", "Biology", "Geology"], a: "Botany" },
    { q: "Earth's natural satellite?", o: ["Sun", "Moon", "Star", "ISS"], a: "Moon" },
    { q: "Largest organ?", o: ["Liver", "Brain", "Skin", "Heart"], a: "Skin" },
    { q: "Sound travels fastest in?", o: ["Vacuum", "Gas", "Liquid", "Solid"], a: "Solid" },
    { q: "Color of chlorophyll?", o: ["Red", "Blue", "Green", "Yellow"], a: "Green" }
  ],
  historyquiz: [
    { q: "Who was the first President of the US?", o: ["Lincoln", "Jefferson", "Washington", "Adams"], a: "Washington" },
    { q: "In which year did Titanic sink?", o: ["1910", "1912", "1914", "1916"], a: "1912" },
    { q: "Who discovered America in 1492?", o: ["Magellan", "Columbus", "Vespucci", "Cook"], a: "Columbus", h: "He was an Italian explorer sailing for Spain." },
    { q: "Ancient pyramids are in which country?", o: ["Greece", "Mexico", "Egypt", "Italy"], a: "Egypt", h: "Think of the Nile River and Pharaohs." },
    { q: "The French Revolution began in?", o: ["1779", "1789", "1799", "1809"], a: "1789" },
    { q: "World War II ended in which year?", o: ["1943", "1944", "1945", "1946"], a: "1945" },
    { q: "Who was known as the Maid of Orleans?", o: ["Joan of Arc", "Marie Antoinette", "Cleopatra", "Boudica"], a: "Joan of Arc" },
    { q: "The Great Wall is in which country?", o: ["India", "Japan", "China", "Russia"], a: "China" },
    { q: "Who wrote the 'Declaration of Independence'?", o: ["Adams", "Hamilton", "Jefferson", "Madison"], a: "Jefferson" },
    { q: "First man in space?", o: ["Armstrong", "Gagarin", "Glenn", "Aldrin"], a: "Yuri Gagarin" },
    { q: "The Renaissance began in which country?", o: ["France", "Germany", "England", "Italy"], a: "Italy" },
    { q: "Who was the first female PM of UK?", o: ["May", "Thatcher", "Truss", "Queen"], a: "Margaret Thatcher" },
    { q: "Empire ruled by Julius Caesar?", o: ["Greek", "Roman", "Persian", "Mongol"], a: "Roman" },
    { q: "Magna Carta was signed in?", o: ["1215", "1315", "1415", "1515"], a: "1215" },
    { q: "The industrial revolution started in?", o: ["USA", "France", "Britain", "Germany"], a: "Britain" },
    { q: "Who was the leader of Nazi Germany?", o: ["Mussolini", "Hitler", "Stalin", "Churchill"], a: "Adolf Hitler" },
    { q: "Capital of the Byzantine Empire?", o: ["Rome", "Athens", "Constantinople", "Cairo"], a: "Constantinople" },
    { q: "Apartheid ended in which country?", o: ["USA", "India", "South Africa", "Kenya"], a: "South Africa" },
    { q: "The Cold War was between USA and?", o: ["China", "Japan", "USSR", "Germany"], a: "USSR" },
    { q: "First dynasty of China?", o: ["Han", "Tang", "Xia", "Qin"], a: "Xia" },
    { q: "Who built the Taj Mahal?", o: ["Akbar", "Shah Jahan", "Babur", "Humayun"], a: "Shah Jahan" },
    { q: "Independence year of India?", o: ["1942", "1945", "1947", "1950"], a: "1947" },
    { q: "Ancient Greek city for war?", o: ["Athens", "Sparta", "Corinth", "Thebes"], a: "Sparta" },
    { q: "First female pilot solo Atlantic?", o: ["Earhart", "Johnson", "Coleman", "Smith"], a: "Earhart" },
    { q: "Where was Napoleon born?", o: ["Paris", "Corsica", "Lyon", "Marseille"], a: "Corsica" },
    { q: "Inventor of the lightbulb?", o: ["Tesla", "Edison", "Bell", "Newton"], a: "Edison" },
    { q: "Country of Samurai?", o: ["China", "Korea", "Japan", "Vietnam"], a: "Japan" },
    { q: "Who discovered Penicillin?", o: ["Fleming", "Pasteur", "Curie", "Lister"], a: "Fleming" },
    { q: "The first man in space?", o: ["Armstrong", "Gagarin", "Glenn", "Aldrin"], a: "Gagarin" },
    { q: "Which year did WW1 start?", o: ["1912", "1914", "1916", "1918"], a: "1914" }
  ],
  techquiz: [
    { q: "Who co-founded Microsoft?", o: ["Steve Jobs", "Elon Musk", "Bill Gates", "Mark Zuckerberg"], a: "Bill Gates" },
    { q: "What does CPU stand for?", o: ["Power Unit", "Processing Unit", "Program Unit", "Peripheral Unit"], a: "Central Processing Unit" },
    { q: "Which is a programming language?", o: ["HTML", "Python", "HTTP", "FTP"], a: "Python" },
    { q: "Inventor of the World Wide Web?", o: ["Tim Berners-Lee", "Alan Turing", "John von Neumann", "Ada Lovelace"], a: "Tim Berners-Lee" },
    { q: "First computer mouse was made of?", o: ["Plastic", "Metal", "Wood", "Glass"], a: "Wood" },
    { q: "What does RAM stand for?", o: ["Random Access Memory", "Read Access Memory", "Run Access Memory", "Real Access Memory"], a: "Random Access Memory" },
    { q: "Social network founded by Zuckerberg?", o: ["Twitter", "Instagram", "Facebook", "TikTok"], a: "Facebook" },
    { q: "The first iPhone was released in?", o: ["2005", "2006", "2007", "2008"], a: "2007" },
    { q: "What does HTTP stand for?", o: ["Hypertext Transport Protocol", "Hypertext Transfer Protocol", "Hyperlink Text Protocol", "None"], a: "Hypertext Transfer Protocol" },
    { q: "Who is the 'Father of Computers'?", o: ["Gates", "Jobs", "Babbage", "Turing"], a: "Charles Babbage" },
    { q: "Which company created Java?", o: ["Microsoft", "Oracle", "Sun Microsystems", "Google"], a: "Sun Microsystems" },
    { q: "What animal is the Linux mascot?", o: ["Cat", "Dog", "Penguin", "Elephant"], a: "Penguin" },
    { q: "Bit stands for?", o: ["Binary Task", "Binary Digit", "Basic Input", "None"], a: "Binary Digit" },
    { q: "World's most used search engine?", o: ["Bing", "Yahoo", "Google", "Baidu"], a: "Google" },
    { q: "Bluetooth was named after a king of?", o: ["Norway", "Denmark", "Sweden", "Iceland"], a: "Denmark" },
    { q: "A kilobyte is how many bytes?", o: ["1000", "1024", "1048", "999"], a: "1024" },
    { q: "OS created by Google?", o: ["Windows", "iOS", "Android", "Linux"], a: "Android" },
    { q: "First domain name registered?", o: ["google.com", "symbolics.com", "apple.com", "msn.com"], a: "symbolics.com" },
    { q: "Primary function of a firewall?", o: ["Storage", "Security", "Display", "Printing"], a: "Security" },
    { q: "A 'bug' in software is a?", o: ["Virus", "Error", "Hardware", "Feature"], a: "Error" }
  ]
};

function genQuiz(cat, diff, lvl) {
  const pool = QUIZ_DATA[cat] || QUIZ_DATA.gktrivia;
  
  // Calculate proportional run length based on default time for difficulty
  let timeLimit = 60;
  if(diff === 'easy') timeLimit = 120;
  else if(diff === 'medium') timeLimit = 90;
  else if(diff === 'hard') timeLimit = 60;
  else if(diff === 'expert') timeLimit = 45;
  
  const runLength = 10; // Fixed at 10 for better pacing
  
  // Implement strict non-repeating shuffle for the run length
  const runQuestions = [];
  let shuffledPool = shuffleArr([...pool]);
  
  for(let i=0; i<runLength; i++) {
     if (shuffledPool.length > 0) runQuestions.push(shuffledPool.pop());
  }

  return {
    timeLimit: timeLimit,
    html: `
      <div class="puzzle-question">
        <div class="quiz-progress" style="font-size: 1rem; color: var(--accent-cyan); margin-bottom: 10px; font-weight: bold;">Question <span id="quiz-current-q">1</span> of ${runLength}</div>
        <div class="q-text" id="quiz-q-text" style="font-size: 1.6rem; margin: 15px 0; font-weight: 700; min-height: 50px;">...</div>
      </div>
      <div class="options-grid" id="quiz-options">
      </div>
    `,
    hint: `Click the Hint button if you get stuck!`,
    bindCallback: () => {
      let qIdx = 0;
      let isQuizOver = false;
      
      const renderNext = () => {
         if(isQuizOver || state.page !== 'game') return;
         if(qIdx >= runLength) {
            isQuizOver = true;
            handleAnswer(true);
            return;
         }
         
         const item = runQuestions[qIdx];
         // Update the puzzle hint dynamically for each question
         state.puzzle.hint = item.h || `Think carefully! The answer starts with the letter "${item.a[0]}".`;

         const progressEl = document.getElementById('quiz-current-q');
         const qTextEl = document.getElementById('quiz-q-text');
         const optionsEl = document.getElementById('quiz-options');
         
         if(!progressEl || !qTextEl || !optionsEl) return;
         
         progressEl.textContent = qIdx + 1;
         qTextEl.textContent = item.q;
         
         const optsHtml = shuffleArr(item.o).map(opt => `<button class="option-btn quiz-btn" data-ans="${opt === item.a}">${opt}</button>`).join('');
         optionsEl.innerHTML = optsHtml;
         
         document.querySelectorAll('.quiz-btn').forEach(btn => {
            btn.onclick = () => {
               if(btn.disabled) return;
               document.querySelectorAll('.quiz-btn').forEach(b => b.disabled = true);
               
               const isCorrect = btn.dataset.ans === 'true';
               if(isCorrect) {
                  btn.style.background = 'var(--accent-green)';
                  btn.style.borderColor = 'var(--accent-green)';
                  if(typeof SoundEngine !== 'undefined') SoundEngine.playWin();
                  setTimeout(() => { qIdx++; renderNext(); }, 300);
               } else {
                  btn.style.background = 'var(--accent-pink)';
                  btn.style.borderColor = 'var(--accent-pink)';
                  // Highlight the correct answer
                  document.querySelectorAll('.quiz-btn').forEach(b => {
                     if(b.dataset.ans === 'true') {
                        b.style.background = 'var(--accent-green)';
                     }
                  });
                  if(typeof SoundEngine !== 'undefined') SoundEngine.playLose();
                  setTimeout(() => { qIdx++; renderNext(); }, 1200);
               }
            };
         });
      };
      
      renderNext();
    }
  };
}

function genGkTrivia(diff, lvl) { return genQuiz('gktrivia', diff, lvl); }
function genMathQuiz(diff, lvl) { return genQuiz('mathquiz', diff, lvl); }
function genScienceQuiz(diff, lvl) { return genQuiz('sciencequiz', diff, lvl); }
function genHistoryQuiz(diff, lvl) { return genQuiz('historyquiz', diff, lvl); }
function genTechQuiz(diff, lvl) { return genQuiz('techquiz', diff, lvl); }

function genSyllogism(diff, lvl) {
  const syllogisms = [
    { q: "All A are B. All B are C. Therefore...", o: ["No A are C", "All A are C", "Some A are not C"], a: "All A are C" },
    { q: "No X are Y. Some Y are Z. Therefore...", o: ["Some Z are not X", "All Z are X", "No Z are X"], a: "Some Z are not X" },
    { q: "All cats are pets. Some pets are small. Therefore...", o: ["All cats are small", "Some cats are small", "None of these"], a: "None of these" }
  ];
  const item = syllogisms[(lvl - 1) % syllogisms.length];
  return {
    html: `
      <div class="puzzle-question">
        <h2>LOGICAL DEDUCTION</h2>
        <div class="q-text" style="font-size: 1.6rem; margin: 30px 0;">${item.q}</div>
      </div>
      <div class="options-grid">
        ${shuffleArr(item.o).map(opt => `<button class="option-btn" onclick="handleAnswer(${opt === item.a})">${opt}</button>`).join('')}
      </div>
    `,
    hint: `Draw a Venn diagram in your head.`
  };
}
