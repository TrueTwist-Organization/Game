import os
import re

path = r'd:\NWORKS\Website and work\PG\main.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Cap streak at 3 in checkDailyReward and elsewhere
content = content.replace("state.streak = Math.min(state.streak + 1, 3);", "state.streak = Math.min(state.streak + 1, 3); state.dailySpins = state.streak;")

# 2. Update showDailyRewardModal function
reward_func = """function showDailyRewardModal() {
  const overlay = document.createElement('div');
  overlay.id = 'wheel-overlay';
  overlay.className = 'modal-overlay wheel-overlay';
  
  const canSpin = state.dailySpins > 0;
  
  overlay.innerHTML = `
    <div class='wheel-modal'>
      <button class='modal-close' id='wheel-close-btn'>✕</button>
      <div class='wheel-header'>
        <div class='wheel-title-badge'>🎁 Daily Rewards</div>
        <h2 class='wheel-title'>Wheel of Fortune</h2>
        <p class='wheel-sub' id='wheel-spins-left'>🔥 Spins Remaining: <span style='color:var(--accent-cyan); font-weight:800;'>${state.dailySpins}</span></p>
      </div>
      <div class='wheel-scene'>
        <div class='wheel-glow-ring'></div>
        <canvas id='wheel-canvas' width='320' height='320'></canvas>
        <div class='wheel-pointer'>▼</div>
      </div>
      <div id='wheel-reward-display' class='wheel-reward-display' style='display:none'></div>
      <button class='btn btn-primary btn-lg glow-btn wheel-spin-btn ${!canSpin ? 'locked-diff' : ''}' id='wheel-spin-btn' ${!canSpin ? 'disabled' : ''}>
        <span class='btn-text'>${canSpin ? '🎰 Spin Now!' : '⌛ Next Spin Tomorrow'}</span>
      </button>
    </div>
    <div id='light-burst' class='light-burst' style='display:none'></div>`;
  document.body.appendChild(overlay);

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
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();
      const grad = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
      grad.addColorStop(0, 'rgba(255,255,255,0.15)');
      grad.addColorStop(1, 'rgba(0,0,0,0.2)');
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + ARC / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = seg.textColor;
      ctx.font = 'bold 11px Outfit, sans-serif';
      ctx.fillText(seg.emoji + ' ' + seg.label, r - 10, 4);
      ctx.restore();
    });

    const hubGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 28);
    hubGrad.addColorStop(0, '#1e1b4b');
    hubGrad.addColorStop(1, '#0f0f2e');
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fillStyle = hubGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(124,58,237,0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎰', cx, cy);
  }

  drawWheel(currentAngle);

  const spinBtn = document.getElementById('wheel-spin-btn');
  spinBtn.onclick = () => {
    if (spinning || state.dailySpins <= 0) return;
    
    state.dailySpins--;
    saveState();
    const spinsEl = document.getElementById('wheel-spins-left');
    if (spinsEl) spinsEl.innerHTML = `🔥 Spins Remaining: <span style='color:var(--accent-cyan); font-weight:800;'>${state.dailySpins}</span>`;
    
    spinning = true;
    spinBtn.disabled = true;
    spinBtn.querySelector('.btn-text').textContent = '⏳ Spinning…';

    const winIndex = Math.floor(Math.random() * SEG.length);
    const targetAngle = Math.PI * 1.5 - (winIndex * ARC + ARC / 2);
    const totalSpin   = Math.PI * 2 * (5 + Math.random() * 5) + ((targetAngle - currentAngle + Math.PI * 2 * 10) % (Math.PI * 2));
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
        applyWheelReward(winIndex, overlay);
      }
    }
    requestAnimationFrame(animate);
  };

  document.getElementById('wheel-close-btn').onclick = () => overlay.remove();
}"""

# Find function boundaries
start_marker = "function showDailyRewardModal()"
end_marker = "document.getElementById('wheel-close-btn').onclick = () => overlay.remove();"

start_idx = content.find(start_marker)
end_idx = content.find(end_marker, start_idx)

if start_idx != -1 and end_idx != -1:
    # Find the closing brace after the end_marker
    closing_brace_idx = content.find("}", end_idx) + 1
    content = content[:start_idx] + reward_func + content[closing_brace_idx:]

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
