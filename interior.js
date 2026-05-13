/* =========================================================================
   DESIGNAI - AI INTERIOR DESIGNER JS
   ========================================================================= */

// --- DATA ---
const ALL_STYLES = [
  { id: 'modern', name: 'Modern Luxe', type: 'popular', icon: '✨' },
  { id: 'japandi', name: 'Japandi', type: 'minimal', icon: '🌿' },
  { id: 'industrial', name: 'Industrial', type: 'edgy', icon: '🏗️' },
  { id: 'boho', name: 'Bohemian', type: 'warm', icon: '🌵' },
  { id: 'midcentury', name: 'Mid-Century', type: 'retro', icon: '🕰️' },
  { id: 'minimalist', name: 'Minimalist', type: 'minimal', icon: '⚪' },
  { id: 'artdeco', name: 'Art Deco', type: 'luxury', icon: '🥂' },
  { id: 'coastal', name: 'Coastal', type: 'bright', icon: '🌊' },
  { id: 'cyberpunk', name: 'Cyberpunk', type: 'edgy', icon: '🌃' }
];

// Mock Palette Data
const PALETTES = {
  modern: ['#f8fafc', '#94a3b8', '#334155', '#0f172a', '#e2e8f0'],
  japandi: ['#fdfbf7', '#e5dfd3', '#b8a99a', '#5c544c', '#2c2925'],
  industrial: ['#d6d3d1', '#78716c', '#44403c', '#292524', '#8c3a26'],
  boho: ['#fef3c7', '#fde68a', '#f59e0b', '#b45309', '#1e5a42']
};

let uploadedFile = null;
let currentStyle = 'modern';

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    initStylesGrid();
    initRoomTypes();
    initHeroShowcase();
});

// --- NAVIGATION & SCROLLING ---
function scrollToDesigner() {
  document.getElementById('designer').scrollIntoView({ behavior: 'smooth' });
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (window.scrollY > 50) {
    nav.style.background = 'rgba(15, 17, 21, 0.9)';
    nav.style.boxShadow = '0 4px 20px rgba(0,0,0,0.5)';
  } else {
    nav.style.background = 'var(--bg-glass)';
    nav.style.boxShadow = 'none';
  }
});

// --- HERO BEFORE/AFTER SHOWCASE ---
function initHeroShowcase() {
  const divider = document.getElementById('showcaseDivider');
  const afterSide = document.getElementById('showcaseAfter');
  const card = document.getElementById('showcaseCard');
  let isDragging = false;

  const moveDivider = (x) => {
    const rect = card.getBoundingClientRect();
    let pos = ((x - rect.left) / rect.width) * 100;
    if (pos < 0) pos = 0;
    if (pos > 100) pos = 100;
    afterSide.style.width = `${pos}%`;
    divider.style.left = `${pos}%`;
  };

  divider.addEventListener('mousedown', () => isDragging = true);
  window.addEventListener('mouseup', () => isDragging = false);
  window.addEventListener('mousemove', (e) => {
    if (isDragging) moveDivider(e.clientX);
  });

  // Touch support
  divider.addEventListener('touchstart', () => isDragging = true);
  window.addEventListener('touchend', () => isDragging = false);
  window.addEventListener('touchmove', (e) => {
    if (isDragging) moveDivider(e.touches[0].clientX);
  });
}

function switchShowcase(btn, styleId) {
  // Update Pills
  document.querySelectorAll('.showcase-styles-preview .style-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');

  // Find style data
  const styleObj = ALL_STYLES.find(s => s.id === styleId) || ALL_STYLES[0];
  
  // Simulate changing the background (In real app, this would change the image)
  const afterRoom = document.querySelector('.room-after');
  
  // Dummy colors for simulation
  const colors = {
    modern: 'linear-gradient(135deg, #1e1e1e 0%, #3a3a3a 100%)',
    japandi: 'linear-gradient(135deg, #e5dfd3 0%, #b8a99a 100%)',
    industrial: 'linear-gradient(135deg, #78716c 0%, #44403c 100%)',
    boho: 'linear-gradient(135deg, #fde68a 0%, #f59e0b 100%)',
    luxury: 'linear-gradient(135deg, #0f172a 0%, #8b5cf6 100%)'
  };

  afterRoom.style.background = colors[styleId] || colors['modern'];
  // Also add a little emoji placeholder for demo
  afterRoom.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;font-size:4rem;color:rgba(255,255,255,0.5)">${styleObj.icon} ${styleObj.name}</div>`;
}

// --- DESIGNER TOOL UPLOAD ---
function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  uploadedFile = file;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = document.getElementById('uploadedImage');
    const placeholder = document.getElementById('uploadPlaceholder');
    const overlay = document.getElementById('uploadOverlay');
    
    img.src = e.target.result;
    img.style.display = 'block';
    placeholder.style.display = 'none';
    
    // Update button state
    checkCanGenerate();
  };
  reader.readAsDataURL(file);
}

// --- DESIGNER TOOL - ROOM & STYLE SELECTION ---
function initRoomTypes() {
  document.querySelectorAll('.room-type-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.room-type-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
    });
  });
}

function initStylesGrid() {
  renderStyles(ALL_STYLES);
}

function renderStyles(styles) {
  const grid = document.getElementById('stylesGrid');
  grid.innerHTML = '';
  
  styles.forEach(s => {
    const div = document.createElement('div');
    div.className = `style-item ${currentStyle === s.id ? 'active' : ''}`;
    div.onclick = () => selectStyle(s.id);
    
    // In a real app, you'd use thumbnail images. We use a colored block + emoji.
    div.innerHTML = `
      <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:2rem;background:#2a2a2a">${s.icon}</div>
      <div class="style-name">${s.name}</div>
    `;
    grid.appendChild(div);
  });
}

function selectStyle(id) {
  currentStyle = id;
  // Re-render to update active class
  const searchVal = document.getElementById('styleSearch').value;
  filterStyles(searchVal);
}

function filterStyles(query) {
  query = query.toLowerCase();
  const filtered = ALL_STYLES.filter(s => s.name.toLowerCase().includes(query) || s.type.includes(query));
  renderStyles(filtered);
}

function checkCanGenerate() {
  const btn = document.getElementById('generateBtn');
  if (uploadedFile) {
    btn.disabled = false;
  }
}

// --- GENERATION PIPELINE ---
function generateDesign() {
  if (!uploadedFile) {
    alert("Please upload a room photo first!");
    return;
  }

  // 1. Hide Idle/Result, Show Loading
  document.getElementById('outputIdle').style.display = 'none';
  document.getElementById('outputResult').style.display = 'none';
  const loadingBlock = document.getElementById('outputLoading');
  loadingBlock.style.display = 'block';
  
  const bar = document.getElementById('progressBar');
  const msg = document.getElementById('loadingMsg');
  const btn = document.getElementById('generateBtn');
  const originalBtnText = document.getElementById('genBtnText').innerText;
  
  btn.disabled = true;
  document.getElementById('genBtnText').innerText = "Generating...";

  // 2. Simulate AI Processing Steps
  bar.style.width = '0%';
  
  setTimeout(() => { msg.innerText = "Analyzing room depth and architecture..."; bar.style.width = '20%'; }, 500);
  setTimeout(() => { msg.innerText = "Applying " + (ALL_STYLES.find(s=>s.id===currentStyle)?.name||'') + " style conditioning..."; bar.style.width = '50%'; }, 1500);
  setTimeout(() => { msg.innerText = "Refining textures and lighting..."; bar.style.width = '80%'; }, 2500);
  setTimeout(() => { msg.innerText = "Upscaling result..."; bar.style.width = '95%'; }, 3500);
  
  setTimeout(() => {
    // 3. Show Result
    loadingBlock.style.display = 'none';
    showResult();
    
    btn.disabled = false;
    document.getElementById('genBtnText').innerText = originalBtnText;
  }, 4000);
}

function showResult() {
  const resultBlock = document.getElementById('outputResult');
  resultBlock.style.display = 'flex';
  
  const styleObj = ALL_STYLES.find(s => s.id === currentStyle);
  
  // Setup "After" View
  document.getElementById('resultStyleEmoji').innerText = styleObj.icon;
  document.getElementById('resultStyleLabel').innerText = styleObj.name + ' Design';
  
  // Setup variations
  const varStrip = document.getElementById('variationsStrip');
  varStrip.innerHTML = '';
  for(let i=0; i<3; i++) {
    varStrip.innerHTML += `<div class="var-thumb" style="display:flex;align-items:center;justify-content:center;background:#111">${i===0?'★':''}</div>`;
  }
  
  // Setup Compare View
  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById('compareImgBefore').style.backgroundImage = `url(${e.target.result})`;
    document.getElementById('compareImgBefore').style.backgroundSize = 'cover';
    document.getElementById('compareImgBefore').innerHTML = ''; // clear placeholder text
  };
  reader.readAsDataURL(uploadedFile);
  
  document.getElementById('compareStyleEmoji').innerText = styleObj.icon;

  // Setup Palette View
  setupPaletteView(styleObj.id);
  
  // Default to first tab
  document.querySelector('.res-tab').click();
}

// --- RESULT TABS ---
function switchResultTab(btn, viewId) {
  document.querySelectorAll('.res-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  
  document.getElementById('viewAfter').style.display = 'none';
  document.getElementById('viewCompare').style.display = 'none';
  document.getElementById('viewPalette').style.display = 'none';
  
  if (viewId === 'after') document.getElementById('viewAfter').style.display = 'block';
  if (viewId === 'compare') document.getElementById('viewCompare').style.display = 'block';
  if (viewId === 'palette') document.getElementById('viewPalette').style.display = 'block';
}

function setupPaletteView(styleId) {
  const colors = PALETTES[styleId] || PALETTES['modern'];
  
  const swatches = document.getElementById('paletteSwatches');
  swatches.innerHTML = colors.map(c => `<div class="swatch" style="background:${c}" title="${c}"></div>`).join('');
  
  const paints = document.getElementById('paintSuggestions');
  paints.innerHTML = `<div style="font-size:0.875rem;color:#94a3b8">1. Pure White (Sherwin Williams)<br>2. Iron Ore (Sherwin Williams)</div>`;
  
  const materials = document.getElementById('materialsGrid');
  materials.innerHTML = `
    <div class="material-card"><div class="mat-icon">🪵</div><div>Light Oak</div></div>
    <div class="material-card"><div class="mat-icon">🪨</div><div>Matte Concrete</div></div>
  `;
}

// --- ACTIONS ---
function downloadDesign() {
  alert("Downloading High-Res Image... (Simulation)");
}

function shareDesign() {
  alert("Link copied to clipboard! (Simulation)");
}

function shopLook() {
  alert("Scanning image for furniture matches... (Requires API connection)");
}
