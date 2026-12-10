// FocusLab - Study / Work Timer Engine (Online vs Offline with Anti-Distraction Triggers)

class StudyTimer {
  constructor() {
    this.mode = 'offline'; // 'offline' or 'online'
    this.hours = 0;
    this.minutes = 25;
    this.seconds = 0;
    this.totalDuration = 25 * 60;
    this.timeLeft = 25 * 60;
    this.isRunning = false;
    this.intervalId = null;
    this.bgNoiseEnabled = false;
    this.selectedNoise = 'brown';
    this.sessionCompleted = false;

    this.isLeftSitePopupOpen = false;
    this.onlineTrustPopupOpen = false;
  }

  init() {
    this.setupEventListeners();
    this.updateDisplay();
    this.checkExtensionTampering();
  }

  setMode(mode) {
    if (this.isRunning) {
      window.AppModal.confirm(
        'Switch Study Mode',
        'A timer session is in progress. Switch mode and reset the current session?',
        () => {
          this.pause();
          this.mode = mode;
          this.updateModePills();
          this.reset();
        }
      );
      return;
    }
    this.mode = mode;
    this.updateModePills();
  }

  setTime(h, m, s) {
    h = Math.min(Math.max(parseInt(h) || 0, 0), 23);
    m = Math.min(Math.max(parseInt(m) || 0, 0), 59);
    s = Math.min(Math.max(parseInt(s) || 0, 0), 59);

    this.hours = h;
    this.minutes = m;
    this.seconds = s;
    this.totalDuration = h * 3600 + m * 60 + s;
    this.timeLeft = this.totalDuration;
    this.updateDisplay();
  }

  startSessionInitiation() {
    if (this.totalDuration <= 0) {
      window.AppModal.alert('Invalid Duration', 'Please set a timer duration greater than 0 seconds.');
      return;
    }

    if (this.mode === 'online') {
      this.showOnlineTrustPopup();
    } else {
      this.start();
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.sessionCompleted = false;
    this.updatePlayBtn(true);

    // If background noise enabled or previously paused, resume audio
    if (this.bgNoiseEnabled && window.soundEngine) {
      if (window.soundEngine.lastActiveTracks?.length > 0) {
        window.soundEngine.resumeWithTimer();
      } else {
        window.soundEngine.setTrackVolume(this.selectedNoise, 0.4);
      }
    }

    this.intervalId = setInterval(() => {
      this.tick();
    }, 1000);
  }

  pause() {
    this.isRunning = false;
    clearInterval(this.intervalId);
    this.updatePlayBtn(false);

    // When the timer pauses, so does the audio
    window.soundEngine?.pauseWithTimer();
  }

  reset() {
    this.pause();
    this.timeLeft = this.totalDuration;
    this.updateDisplay();
  }

  tick() {
    if (this.timeLeft > 0) {
      this.timeLeft--;
      this.updateDisplay();
    } else {
      this.handleSessionEnded();
    }
  }

  handleSessionEnded() {
    this.pause();
    this.sessionCompleted = true;
    window.soundEngine?.playTimerEndedChime();
    
    // Stop background noise
    if (this.bgNoiseEnabled && window.soundEngine) {
      window.soundEngine.stopTrack(this.selectedNoise);
    }

    // Inbuilt celebration popup
    const modal = document.getElementById('session-ended-modal');
    if (modal) {
      modal.classList.remove('hidden');
    }
  }

  // Offline Mode: Tab blur / visibility detection
  setupEventListeners() {
    const handleLeave = () => {
      if (this.mode === 'offline' && this.isRunning) {
        // Pauses timer AND pauses audio!
        this.pause();
        this.showLeftSitePopup();
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        handleLeave();
      }
    });

    window.addEventListener('blur', () => {
      handleLeave();
    });

    window.addEventListener('pagehide', () => {
      handleLeave();
    });
  }

  showLeftSitePopup() {
    this.isLeftSitePopupOpen = true;
    const popup = document.getElementById('offline-left-popup');
    if (popup) {
      popup.classList.remove('hidden');
    }
  }

  resumeFromLeftPopup() {
    const popup = document.getElementById('offline-left-popup');
    if (popup) {
      popup.classList.add('hidden');
    }
    this.isLeftSitePopupOpen = false;
    // Resumes timer AND resumes audio!
    this.start();
  }

  showOnlineTrustPopup() {
    const popup = document.getElementById('online-trust-popup');
    if (popup) {
      popup.classList.remove('hidden');
    }
  }

  confirmOnlineStart() {
    const popup = document.getElementById('online-trust-popup');
    if (popup) {
      popup.classList.add('hidden');
    }
    this.start();
  }

  checkExtensionTampering() {
    try {
      const isVisibilityModified = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden')?.get?.toString()?.includes('native') === false;
      if (isVisibilityModified) {
        const notice = document.getElementById('extension-tamper-notice');
        if (notice) notice.classList.remove('hidden');
      }
    } catch (e) {}
  }

  toggleBackgroundNoise(enabled, noiseName) {
    this.bgNoiseEnabled = enabled;
    if (noiseName) this.selectedNoise = noiseName;

    if (this.isRunning) {
      if (this.bgNoiseEnabled) {
        if (this.selectedNoise === 'admin_custom') {
          // Custom audio is already streaming
        } else {
          window.soundEngine?.setTrackVolume(this.selectedNoise, 0.4);
        }
      } else {
        if (this.selectedNoise === 'admin_custom') {
          window.soundEngine?.pauseWithTimer();
        } else {
          window.soundEngine?.stopTrack(this.selectedNoise);
        }
      }
    }
  }

  updateDisplay() {
    const h = Math.floor(this.timeLeft / 3600);
    const m = Math.floor((this.timeLeft % 3600) / 60);
    const s = this.timeLeft % 60;

    const formatted = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    const displayEl = document.getElementById('study-timer-display');
    if (displayEl) displayEl.textContent = formatted;

    document.title = this.isRunning ? `(${formatted}) FocusLab` : 'FocusLab';
  }

  updatePlayBtn(isRunning) {
    const playBtn = document.getElementById('study-start-btn');
    if (playBtn) {
      playBtn.textContent = isRunning ? 'Pause Session' : 'Start Focus Session';
      if (isRunning) {
        playBtn.classList.add('bg-slate-700', 'hover:bg-slate-600');
        playBtn.classList.remove('bg-indigo-600', 'hover:bg-indigo-500');
      } else {
        playBtn.classList.remove('bg-slate-700', 'hover:bg-slate-600');
        playBtn.classList.add('bg-indigo-600', 'hover:bg-indigo-500');
      }
    }
  }

  updateModePills() {
    const offlinePill = document.getElementById('mode-pill-offline');
    const onlinePill = document.getElementById('mode-pill-online');
    const modeBadge = document.getElementById('timer-mode-badge');

    if (this.mode === 'offline') {
      offlinePill?.classList.add('bg-indigo-600', 'text-white');
      offlinePill?.classList.remove('text-slate-400');
      onlinePill?.classList.remove('bg-indigo-600', 'text-white');
      onlinePill?.classList.add('text-slate-400');
      if (modeBadge) modeBadge.textContent = 'Offline Mode (Auto-pauses if you leave site)';
    } else {
      onlinePill?.classList.add('bg-indigo-600', 'text-white');
      onlinePill?.classList.remove('text-slate-400');
      offlinePill?.classList.remove('bg-indigo-600', 'text-white');
      offlinePill?.classList.add('text-slate-400');
      if (modeBadge) modeBadge.textContent = 'Online Mode (Trust-based web study)';
    }
  }
}

window.studyTimer = new StudyTimer();
