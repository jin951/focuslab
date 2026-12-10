// FocusLab - Attention Gym: 6 Neurocognitive Vigilance & Endurance Activities

const AttentionGym = {
  // ==================== 1. MACKWORTH CLOCK VIGILANCE TEST ====================
  mackworth: {
    running: false,
    timer: null,
    pointerStep: 0,
    totalSteps: 60,
    lastJumpWasDouble: false,
    doubleJumpWindow: false,
    doubleJumpTimeout: null,
    hits: 0,
    misses: 0,
    falseAlarms: 0,
    nextJumpIn: 15,
    secondsElapsed: 0,

    start() {
      if (this.running) return;
      this.running = true;
      this.hits = 0;
      this.misses = 0;
      this.falseAlarms = 0;
      this.secondsElapsed = 0;
      this.pointerStep = 0;
      this.scheduleNextDouble();
      this.updateUI();

      this.timer = setInterval(() => {
        this.tick();
      }, 1000);
      window.soundEngine?.playTone(220, 0.05);
    },

    scheduleNextDouble() {
      // Double jump occurs randomly every 15-35 seconds
      this.nextJumpIn = Math.floor(Math.random() * 20) + 15;
    },

    tick() {
      this.secondsElapsed++;
      this.nextJumpIn--;

      let stepAdvance = 1;
      if (this.nextJumpIn <= 0) {
        stepAdvance = 2; // Double jump!
        this.scheduleNextDouble();
        this.doubleJumpWindow = true;
        clearTimeout(this.doubleJumpTimeout);
        this.doubleJumpTimeout = setTimeout(() => {
          if (this.doubleJumpWindow) {
            this.misses++;
            this.doubleJumpWindow = false;
            this.updateUI();
          }
        }, 2500);
      }

      this.pointerStep = (this.pointerStep + stepAdvance) % this.totalSteps;
      const angle = (this.pointerStep / this.totalSteps) * 360;

      const pointer = document.getElementById('mackworth-pointer');
      if (pointer) {
        pointer.style.transform = `translateX(-50%) rotate(${angle}deg)`;
      }

      // Subtle ticking audio
      window.soundEngine?.playTone(stepAdvance === 2 ? 300 : 200, 0.02);
      this.updateUI();
    },

    logJump() {
      if (!this.running) return;

      if (this.doubleJumpWindow) {
        this.hits++;
        this.doubleJumpWindow = false;
        clearTimeout(this.doubleJumpTimeout);
        window.soundEngine?.playTone(520, 0.1);
      } else {
        this.falseAlarms++;
        window.soundEngine?.playTone(180, 0.15);
      }
      this.updateUI();
    },

    stop() {
      this.running = false;
      clearInterval(this.timer);
      clearTimeout(this.doubleJumpTimeout);
      this.doubleJumpWindow = false;
    },

    updateUI() {
      const hitsEl = document.getElementById('mack-hits');
      const missesEl = document.getElementById('mack-misses');
      const falseEl = document.getElementById('mack-false');
      const timeEl = document.getElementById('mack-time');
      if (hitsEl) hitsEl.textContent = this.hits;
      if (missesEl) missesEl.textContent = this.misses;
      if (falseEl) falseEl.textContent = this.falseAlarms;
      if (timeEl) {
        const m = Math.floor(this.secondsElapsed / 60);
        const s = this.secondsElapsed % 60;
        timeEl.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      }
    }
  },

  // ==================== 2. SLOW MONOTONOUS NUMBER STREAM ====================
  numbers: {
    running: false,
    interval: null,
    currentNum: null,
    prevNum: null,
    hits: 0,
    misses: 0,
    falseAlarms: 0,
    matchActive: false,
    matchTimeout: null,

    start() {
      if (this.running) return;
      this.running = true;
      this.hits = 0;
      this.misses = 0;
      this.falseAlarms = 0;
      this.currentNum = null;
      this.prevNum = null;
      this.nextDigit();
      this.interval = setInterval(() => {
        this.nextDigit();
      }, 3000);
      this.updateUI();
    },

    nextDigit() {
      if (this.matchActive) {
        this.misses++;
        this.matchActive = false;
      }

      this.prevNum = this.currentNum;
      // 20% chance to repeat previous number
      if (this.prevNum !== null && Math.random() < 0.25) {
        this.currentNum = this.prevNum;
        this.matchActive = true;
        clearTimeout(this.matchTimeout);
        this.matchTimeout = setTimeout(() => {
          if (this.matchActive) {
            this.misses++;
            this.matchActive = false;
            this.updateUI();
          }
        }, 2600);
      } else {
        let n = Math.floor(Math.random() * 9) + 1;
        while (n === this.prevNum) {
          n = Math.floor(Math.random() * 9) + 1;
        }
        this.currentNum = n;
        this.matchActive = false;
      }

      const display = document.getElementById('number-stream-display');
      if (display) {
        display.textContent = this.currentNum;
        display.classList.remove('scale-105');
        void display.offsetWidth;
        display.classList.add('scale-105');
      }
      this.updateUI();
    },

    recordMatch() {
      if (!this.running) return;
      if (this.matchActive) {
        this.hits++;
        this.matchActive = false;
        clearTimeout(this.matchTimeout);
        window.soundEngine?.playTone(480, 0.08);
      } else {
        this.falseAlarms++;
        window.soundEngine?.playTone(160, 0.1);
      }
      this.updateUI();
    },

    stop() {
      this.running = false;
      clearInterval(this.interval);
      clearTimeout(this.matchTimeout);
      this.matchActive = false;
    },

    updateUI() {
      const hEl = document.getElementById('num-hits');
      const mEl = document.getElementById('num-misses');
      const fEl = document.getElementById('num-false');
      if (hEl) hEl.textContent = this.hits;
      if (mEl) mEl.textContent = this.misses;
      if (fEl) fEl.textContent = this.falseAlarms;
    }
  },

  // ==================== 3. ZEN BREATH COUNTING PACER ====================
  zenBreath: {
    running: false,
    cycleCount: 0,
    targetCount: 10,
    startTime: null,
    interval: null,
    phase: 'inhale', // 5s inhale, 5s exhale

    start() {
      if (this.running) return;
      this.running = true;
      this.cycleCount = 0;
      this.phase = 'inhale';
      const countEl = document.getElementById('zen-current-count');
      const statusEl = document.getElementById('zen-status');
      if (countEl) countEl.textContent = 'Counting internally...';
      if (statusEl) statusEl.textContent = 'Breath cycle in motion. Count silently to 10.';

      this.interval = setInterval(() => {
        this.cycleCount++;
      }, 10000); // 10s per full breath cycle
    },

    submitCompletion() {
      if (!this.running) return;
      const statusEl = document.getElementById('zen-status');
      // If cycle count is ~10 (9 to 11 full 10s cycles)
      if (this.cycleCount >= 9 && this.cycleCount <= 11) {
        if (statusEl) statusEl.textContent = 'Completed: You finished 10 deliberate breaths without losing count.';
        window.soundEngine?.playTone(528, 0.4);
      } else {
        if (statusEl) statusEl.textContent = `Actual elapsed breaths: ${this.cycleCount}. Take your time and restart count.`;
        window.soundEngine?.playTone(220, 0.2);
      }
      this.cycleCount = 0;
    },

    resetWander() {
      this.cycleCount = 0;
      const statusEl = document.getElementById('zen-status');
      if (statusEl) statusEl.textContent = 'Count reset. Inhale calmly and begin counting at 1 again.';
    },

    stop() {
      this.running = false;
      clearInterval(this.interval);
    }
  },

  // ==================== 4. SLOW PURSUIT DOT TRACKER ====================
  pursuit: {
    running: false,
    canvas: null,
    ctx: null,
    dotX: 150,
    dotY: 100,
    targetX: 150,
    targetY: 100,
    dotRadius: 16,
    hovering: false,
    continuousSeconds: 0,
    animFrame: null,
    timer: null,

    start() {
      if (this.running) return;
      this.canvas = document.getElementById('pursuit-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.running = true;
      this.continuousSeconds = 0;

      this.canvas.onmousemove = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const dist = Math.hypot(mouseX - this.dotX, mouseY - this.dotY);
        this.hovering = dist <= this.dotRadius + 8;
      };

      this.timer = setInterval(() => {
        if (this.hovering) {
          this.continuousSeconds++;
          const scoreEl = document.getElementById('pursuit-score');
          if (scoreEl) scoreEl.textContent = `${this.continuousSeconds}s`;
        }
      }, 1000);

      this.loop();
    },

    loop() {
      if (!this.running) return;

      // Slowly wander target
      if (Math.hypot(this.targetX - this.dotX, this.targetY - this.dotY) < 15) {
        this.targetX = Math.random() * (this.canvas.width - 60) + 30;
        this.targetY = Math.random() * (this.canvas.height - 60) + 30;
      }

      // Smooth slow interpolation
      this.dotX += (this.targetX - this.dotX) * 0.015;
      this.dotY += (this.targetY - this.dotY) * 0.015;

      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      // Draw subtle background grid
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      for (let x = 0; x < this.canvas.width; x += 30) {
        this.ctx.beginPath();
        this.ctx.moveTo(x, 0);
        this.ctx.lineTo(x, this.canvas.height);
        this.ctx.stroke();
      }
      for (let y = 0; y < this.canvas.height; y += 30) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, y);
        this.ctx.lineTo(this.canvas.width, y);
        this.ctx.stroke();
      }

      // Draw Target Dot
      this.ctx.beginPath();
      this.ctx.arc(this.dotX, this.dotY, this.dotRadius, 0, Math.PI * 2);
      this.ctx.fillStyle = this.hovering ? 'rgba(99, 102, 241, 0.7)' : 'rgba(148, 163, 184, 0.35)';
      this.ctx.fill();
      this.ctx.strokeStyle = this.hovering ? '#6366f1' : '#64748b';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      this.animFrame = requestAnimationFrame(() => this.loop());
    },

    stop() {
      this.running = false;
      cancelAnimationFrame(this.animFrame);
      clearInterval(this.timer);
    }
  },

  // ==================== 5. SLOW SYMBOL SORTER ====================
  sorter: {
    symbols: ['● Circle', '■ Square', '▲ Triangle', '◆ Diamond'],
    currentSymbol: null,
    score: 0,
    canSort: true,

    start() {
      this.score = 0;
      this.canSort = true;
      this.next();
      this.updateUI();
    },

    next() {
      this.currentSymbol = this.symbols[Math.floor(Math.random() * this.symbols.length)];
      const el = document.getElementById('sorter-active-symbol');
      if (el) el.textContent = this.currentSymbol;
      this.canSort = true;
    },

    sortTo(chosen) {
      if (!this.canSort) return;

      if (this.currentSymbol && this.currentSymbol.includes(chosen)) {
        this.score++;
        window.soundEngine?.playTone(440, 0.05);
      } else {
        window.soundEngine?.playTone(180, 0.1);
      }

      this.canSort = false;
      const el = document.getElementById('sorter-active-symbol');
      if (el) el.textContent = '... pacing ...';

      // 1.5 second deliberate unhurried delay
      setTimeout(() => {
        this.next();
        this.updateUI();
      }, 1500);
    },

    updateUI() {
      const sEl = document.getElementById('sorter-score');
      if (sEl) sEl.textContent = this.score;
    }
  },

  // ==================== 6. DUAL-PITCH TONE COUNTER ====================
  toneCounter: {
    running: false,
    interval: null,
    actualHighCount: 0,
    sessionSeconds: 180,
    elapsed: 0,

    start() {
      if (this.running) return;
      this.running = true;
      this.actualHighCount = 0;
      this.elapsed = 0;

      const statEl = document.getElementById('tone-session-status');
      if (statEl) statEl.textContent = 'Session active (3 mins). Listen and count high-pitch tones in your mind.';

      this.interval = setInterval(() => {
        this.elapsed += 3.5;
        // 15% probability of high tone
        const isHigh = Math.random() < 0.18;
        if (isHigh) {
          this.actualHighCount++;
          window.soundEngine?.playTone(550, 0.15); // High tone
        } else {
          window.soundEngine?.playTone(330, 0.15); // Standard tone
        }

        if (this.elapsed >= this.sessionSeconds) {
          this.finish();
        }
      }, 3500);
    },

    finish() {
      this.running = false;
      clearInterval(this.interval);
      const statEl = document.getElementById('tone-session-status');
      if (statEl) statEl.textContent = `Session finished! Enter your count below to check accuracy.`;
    },

    verifyCount(userCount) {
      const resEl = document.getElementById('tone-result');
      if (!resEl) return;
      const diff = Math.abs(parseInt(userCount) - this.actualHighCount);
      if (diff === 0) {
        resEl.textContent = `Correct: Exact match (${this.actualHighCount} high tones). High auditory sustained attention.`;
        resEl.className = 'text-xs text-emerald-400 font-bold mt-2';
      } else {
        resEl.textContent = `Actual high tones played: ${this.actualHighCount}. You were off by ${diff}. Regular practice sharpens auditory vigilance.`;
        resEl.className = 'text-xs text-indigo-300 font-medium mt-2';
      }
    },

    stop() {
      this.running = false;
      clearInterval(this.interval);
    }
  }
};

window.AttentionGym = AttentionGym;
