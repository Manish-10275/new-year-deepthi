(() => {
  const scenes = Array.from(document.querySelectorAll('.scene'));
  const total = scenes.length;
  let current = 0;
  let autoTimer = null;
  let typeTimer = null;
  let countdownTimer = null;
  let soundOn = false;
  let audioCtx = null;
  let harpLoop = null;
  const caught = new Set();

  const introGate = document.getElementById('introGate');
  const startWithSound = document.getElementById('startWithSound');
  const startSilent = document.getElementById('startSilent');
  const soundToggle = document.getElementById('soundToggle');
  const reelBar = document.getElementById('reelBar');
  const stageEl = document.getElementById('stage');
  const frostChat = document.querySelector('.frost-chat');
  const chatTyped = document.getElementById('chatTyped');
  const chatFoot = document.getElementById('chatFoot');
  const fireflyField = document.getElementById('fireflyField');
  const fireflyCount = document.getElementById('fireflyCount');
  const bloomWish = document.getElementById('bloomWish');
  const countdownNum = document.getElementById('countdownNum');
  const flipBlessingBtn = document.getElementById('flipBlessingBtn');
  const blessingText = document.getElementById('blessingText');
  const drawAnotherBtn = document.getElementById('drawAnotherBtn');
  const copyHandleBtn = document.getElementById('copyHandleBtn');
  const copyStatus = document.getElementById('copyStatus');
  const sparkleBtn = document.getElementById('sparkleBtn');
  const replayBtn = document.getElementById('replayBtn');

  const fireflyWishes = [
    { label: 'I', text: 'Every career leap & big idea you dream up landing effortlessly.' },
    { label: 'II', text: 'Deep belly laughs and startup talks that turn into real milestones.' },
    { label: 'III', text: 'Someone who listens to your heart as patiently as you listen to mine.' },
    { label: 'IV', text: 'Quiet confidence for every single chapter you are building.' },
    { label: 'V', text: 'A radiant 2027 that loves you back with just as much warmth.' }
  ];

  const blessings = [
    'Something wonderful is already quietly making its way to you.',
    'One of those big startup & career dreams starts clicking into place this year.',
    'The right doors open gently without you having to force them.',
    'May peace follow you into every room you walk into.',
    'You are stepping into a season where your kindness returns tenfold.',
    'Your calm clarity is going to carry you somewhere truly extraordinary.'
  ];
  let blessingIdx = 0;

  // ---------- Sparkler & Firefly Canvas ----------
  const canvas = document.getElementById('gardenCanvas');
  const ctx = canvas.getContext('2d');
  let W = 0; let H = 0;
  const ambient = [];
  const sparkles = [];

  function resize() {
    W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight;
    ambient.length = 0;
    const n = Math.min(34, Math.floor((W * H) / 28000));
    for (let i = 0; i < n; i++) {
      ambient.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.4 + 1.1, vx: (Math.random() - 0.5) * 0.25, vy: -Math.random() * 0.35 - 0.1, phase: Math.random() * Math.PI * 2 });
    }
  }

  function addSparkles(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      sparkles.push({
        x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 1.4, vy: Math.random() * 0.9 - 0.3,
        size: Math.random() * 2.6 + 1, life: 1, color: i % 2 === 0 ? '#d4a24c' : '#f2c6c2'
      });
    }
  }
  function scatterGold(count = 55) {
    for (let i = 0; i < count; i++) addSparkles(W * (0.15 + Math.random() * 0.7), H * (0.15 + Math.random() * 0.65), 1);
  }

  window.addEventListener('pointermove', (e) => {
    if (Math.random() > 0.35) addSparkles(e.clientX, e.clientY, 2);
    const dx = (e.clientX / window.innerWidth - 0.5) * -8;
    const dy = (e.clientY / window.innerHeight - 0.5) * -6;
    stageEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  });
  window.addEventListener('pointerdown', (e) => addSparkles(e.clientX, e.clientY, 10));

  function loop() {
    ctx.clearRect(0, 0, W, H);
    for (const a of ambient) {
      a.x += a.vx; a.y += a.vy; a.phase += 0.025;
      if (a.y < -12) a.y = H + 12;
      if (a.x < -12) a.x = W + 12;
      if (a.x > W + 12) a.x = -12;
      const alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(a.phase));
      ctx.fillStyle = `rgba(212, 162, 76, ${alpha.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx; s.y += s.vy; s.life -= 0.024;
      if (s.life <= 0) { sparkles.splice(i, 1); continue; }
      ctx.globalAlpha = s.life; ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }
  window.addEventListener('resize', resize);
  resize();
  loop();

  // ---------- D-Lydian Harp Audio ----------
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playHarp(freq, vol = 0.045, dur = 2.1) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(now); osc.stop(now + dur + 0.05);
  }

  const lydian = [293.66, 369.99, 440, 554.37, 587.33, 659.25, 739.99, 659.25, 587.33, 440, 392, 440, 587.33, 739.99, 880, 739.99];
  let noteIdx = 0;

  function startMusic() {
    soundOn = true;
    soundToggle.classList.add('playing');
    soundToggle.setAttribute('aria-pressed', 'true');
    ensureAudio();
    if (harpLoop) clearInterval(harpLoop);
    playHarp(lydian[noteIdx % lydian.length]); noteIdx++;
    harpLoop = setInterval(() => {
      if (!soundOn) return;
      playHarp(lydian[noteIdx % lydian.length], 0.04, 2.2); noteIdx++;
    }, 840);
  }
  function stopMusic() {
    soundOn = false;
    soundToggle.classList.remove('playing');
    soundToggle.setAttribute('aria-pressed', 'false');
    if (harpLoop) { clearInterval(harpLoop); harpLoop = null; }
  }
  soundToggle.addEventListener('click', () => (soundOn ? stopMusic() : startMusic()));

  // ---------- Live Story Reel ----------
  const reelFills = [];
  scenes.forEach(() => {
    const seg = document.createElement('div'); seg.className = 'reel-seg';
    const fill = document.createElement('span'); fill.className = 'reel-fill';
    seg.appendChild(fill); reelBar.appendChild(seg); reelFills.push(fill);
  });

  function updateReel(idx, ms) {
    reelFills.forEach((fill, i) => {
      fill.style.transition = 'none';
      if (i < idx) fill.style.width = '100%';
      else if (i === idx) {
        fill.style.width = '0%'; void fill.offsetWidth;
        if (ms > 0) { fill.style.transition = `width ${ms}ms linear`; fill.style.width = '100%'; }
        else { fill.style.transition = 'width 0.4s ease'; fill.style.width = '100%'; }
      } else fill.style.width = '0%';
    });
  }

  // ---------- Typing Scene ----------
  function runTyping() {
    clearInterval(typeTimer);
    frostChat.classList.remove('paused');
    chatFoot.textContent = 'Watching the cursor hesitate...';
    const msg = 'Happy New Year Deepthi! May this year be...';
    let i = 0; chatTyped.textContent = '';
    typeTimer = setInterval(() => {
      chatTyped.textContent = msg.slice(0, i++);
      if (i > msg.length) {
        clearInterval(typeTimer);
        setTimeout(() => {
          frostChat.classList.add('paused');
          chatFoot.textContent = 'So I made something softer, slower, and just for you.';
          if (soundOn) playHarp(587.33, 0.05, 1.5);
        }, 850);
      }
    }, 68);
  }

  // ---------- Countdown ----------
  function runCountdown() {
    clearInterval(countdownTimer);
    let n = 3;
    countdownNum.textContent = '3';
    countdownNum.classList.add('pop');
    setTimeout(() => countdownNum.classList.remove('pop'), 320);
    if (soundOn) playHarp(440, 0.055, 1.2);
    countdownTimer = setInterval(() => {
      n--;
      if (n <= 0) {
        clearInterval(countdownTimer);
        countdownNum.textContent = '✦';
        scatterGold(55);
        return;
      }
      countdownNum.textContent = String(n);
      countdownNum.classList.add('pop');
      setTimeout(() => countdownNum.classList.remove('pop'), 320);
      if (soundOn) playHarp(n === 2 ? 587.33 : 739.99, 0.06, 1.3);
    }, 2100);
  }

  // ---------- Fireflies ----------
  function buildFireflies() {
    fireflyField.innerHTML = '';
    fireflyWishes.forEach((fw, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'firefly-btn'; btn.textContent = fw.label;
      btn.setAttribute('aria-label', `Catch firefly ${fw.label}`);
      btn.addEventListener('click', () => {
        if (!caught.has(idx)) {
          caught.add(idx); btn.classList.add('caught');
          fireflyCount.textContent = String(caught.size);
          const r = btn.getBoundingClientRect();
          addSparkles(r.left + r.width / 2, r.top + r.height / 2, 24);
        }
        bloomWish.textContent = fw.text;
        if (soundOn) playHarp(523.25 + idx * 70, 0.065, 1.8);
        if (caught.size === fireflyWishes.length) {
          scatterGold(65);
          clearAuto();
          autoTimer = setTimeout(() => goTo(current + 1), 2600);
        }
      });
      fireflyField.appendChild(btn);
    });
  }
  buildFireflies();

  // ---------- 3D Blessing Flip ----------
  function cycleBlessing() { blessingText.textContent = blessings[blessingIdx % blessings.length]; blessingIdx++; }
  cycleBlessing();

  flipBlessingBtn.addEventListener('click', () => {
    flipBlessingBtn.classList.toggle('flipped');
    scatterGold(18);
    if (soundOn) playHarp(739.99, 0.06, 1.4);
  });

  drawAnotherBtn.addEventListener('click', () => {
    flipBlessingBtn.classList.remove('flipped');
    setTimeout(() => {
      cycleBlessing();
      flipBlessingBtn.classList.add('flipped');
      scatterGold(22);
      if (soundOn) playHarp(880, 0.055, 1.4);
    }, 260);
  });

  // ---------- Auto-Play Film Engine ----------
  function clearAuto() { if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; } }
  function schedule(ms) { clearAuto(); autoTimer = setTimeout(() => { if (current < total - 1) goTo(current + 1); }, ms); }

  function goTo(idx) {
    clearAuto(); clearInterval(typeTimer); clearInterval(countdownTimer);
    current = Math.max(0, Math.min(total - 1, idx));
    scenes.forEach((sc, i) => sc.classList.toggle('active', i === current));
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const sc = scenes[current];
    const kind = sc.dataset.scene || '';
    const isInteractive = sc.dataset.interactive === 'true';
    const dur = Number(sc.dataset.duration || 0);

    updateReel(current, isInteractive ? 0 : dur);

    if (kind === 'chat') runTyping();
    if (kind === 'countdown') runCountdown();
    if (kind === 'year') scatterGold(60);
    if (kind === 'wreath') scatterGold(45);
    if (kind === 'finale') scatterGold(60);
    if (current === 9) scatterGold(35);

    if (!isInteractive && dur > 0) schedule(dur);
  }

  copyHandleBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('@i_m_manish_chouhan');
      copyStatus.textContent = 'Copied @i_m_manish_chouhan — ready for your story!';
    } catch {
      copyStatus.textContent = 'Mention @i_m_manish_chouhan in your story!';
    }
    if (soundOn) playHarp(880, 0.055, 1.5);
  });

  sparkleBtn.addEventListener('click', () => {
    scatterGold(75);
    if (soundOn) playHarp(739.99, 0.06, 1.9);
  });

  replayBtn.addEventListener('click', () => {
    caught.clear(); fireflyCount.textContent = '0';
    bloomWish.textContent = 'The letter pauses gently until all five are gathered.';
    flipBlessingBtn.classList.remove('flipped');
    buildFireflies(); goTo(0);
  });

  startWithSound.addEventListener('click', () => { introGate.classList.add('hidden'); startMusic(); goTo(0); });
  startSilent.addEventListener('click', () => { introGate.classList.add('hidden'); goTo(0); });
})();
