// FocusLab - Guided Breathing & Focus Reset Engine

const BreathingEngine = {
  currentPattern: 'box', // 'box' (4-4-4-4) or 'relax' (4-7-8)
  patterns: {
    box: {
      name: 'Box Breathing (4-4-4-4)',
      steps: [
        { label: 'Inhale deeply', duration: 4, scale: 1.5 },
        { label: 'Hold breath', duration: 4, scale: 1.5 },
        { label: 'Exhale slowly', duration: 4, scale: 1.0 },
        { label: 'Hold empty', duration: 4, scale: 1.0 }
      ]
    },
    relax: {
      name: '4-7-8 Deep Calm',
      steps: [
        { label: 'Inhale gently', duration: 4, scale: 1.5 },
        { label: 'Hold breath', duration: 7, scale: 1.5 },
        { label: 'Exhale completely', duration: 8, scale: 1.0 }
      ]
    }
  },
  isRunning: false,
  stepIdx: 0,
  secondsLeftInStep: 0,
  intervalId: null,

  start(patternKey = 'box') {
    this.currentPattern = patternKey;
    this.isRunning = true;
    this.stepIdx = 0;
    this.runStep();
  },

  runStep() {
    if (!this.isRunning) return;

    const pattern = this.patterns[this.currentPattern];
    const currentStep = pattern.steps[this.stepIdx];
    this.secondsLeftInStep = currentStep.duration;

    const circle = document.getElementById('breathe-circle');
    const label = document.getElementById('breathe-instruction');
    const timer = document.getElementById('breathe-step-timer');

    if (label) label.textContent = currentStep.label;
    if (timer) timer.textContent = `${this.secondsLeftInStep}s`;

    if (circle) {
      circle.style.transition = `transform ${currentStep.duration}s cubic-bezier(0.4, 0, 0.2, 1)`;
      circle.style.transform = `scale(${currentStep.scale})`;
    }

    clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      this.secondsLeftInStep--;
      if (timer) timer.textContent = `${this.secondsLeftInStep}s`;

      if (this.secondsLeftInStep <= 0) {
        clearInterval(this.intervalId);
        this.stepIdx = (this.stepIdx + 1) % pattern.steps.length;
        this.runStep();
      }
    }, 1000);
  },

  stop() {
    this.isRunning = false;
    clearInterval(this.intervalId);
    const circle = document.getElementById('breathe-circle');
    const label = document.getElementById('breathe-instruction');
    const timer = document.getElementById('breathe-step-timer');

    if (circle) {
      circle.style.transition = 'transform 0.5s ease';
      circle.style.transform = 'scale(1.0)';
    }
    if (label) label.textContent = 'Ready to begin';
    if (timer) timer.textContent = '4s';
  },

  toggle(patternKey) {
    if (this.isRunning) {
      this.stop();
      const btn = document.getElementById('breathe-toggle-btn');
      if (btn) btn.textContent = 'Start Guided Breathing';
    } else {
      this.start(patternKey || this.currentPattern);
      const btn = document.getElementById('breathe-toggle-btn');
      if (btn) btn.textContent = 'Pause Exercise';
    }
  }
};

// 20-20-20 Eye Rest Routine
const EyeRest = {
  seconds: 20,
  interval: null,
  active: false,

  start() {
    this.seconds = 20;
    this.active = true;
    clearInterval(this.interval);
    
    const display = document.getElementById('eye-timer-text');
    const guide = document.getElementById('eye-guide-text');
    if (display) display.textContent = '20s';
    if (guide) guide.textContent = 'Look out a window or at an object at least 20 feet (6m) away. Relax your blink rate.';

    window.soundEngine?.playChime('start');

    this.interval = setInterval(() => {
      this.seconds--;
      if (display) display.textContent = `${this.seconds}s`;

      if (this.seconds <= 0) {
        clearInterval(this.interval);
        this.active = false;
        if (guide) guide.textContent = 'Great job! Your ciliary eye muscles have relaxed.';
        window.soundEngine?.playChime('bell');
        AppStats.recordReset('eye_rest');
      }
    }, 1000);
  }
};

window.BreathingEngine = BreathingEngine;
window.EyeRest = EyeRest;
