// FocusLab - Core App Controller, In-Site Modals, Theme & Admin Authentication
import { ATTENTION_FACTS } from './facts.js';
import { parseYouTubeUrl } from './audio.js';

// In-Site Custom Modal System (Eliminates all native browser popups)
export const AppModal = {
  container: null,

  init() {
    this.container = document.getElementById('global-insite-modal');
  },

  alert(title, message, onOk) {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="calm-card max-w-sm w-full p-6 text-center space-y-4 shadow-2xl border-slate-700">
        <h3 class="text-base font-bold text-white">${title}</h3>
        <p class="text-xs text-slate-300 leading-relaxed">${message}</p>
        <button id="modal-alert-ok-btn" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition">
          OK
        </button>
      </div>
    `;
    this.container.classList.remove('hidden');

    document.getElementById('modal-alert-ok-btn')?.addEventListener('click', () => {
      this.close();
      if (onOk) onOk();
    });
  },

  confirm(title, message, onConfirm, onCancel) {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="calm-card max-w-sm w-full p-6 text-center space-y-4 shadow-2xl border-slate-700">
        <h3 class="text-base font-bold text-white">${title}</h3>
        <p class="text-xs text-slate-300 leading-relaxed">${message}</p>
        <div class="flex gap-2 pt-2">
          <button id="modal-confirm-cancel-btn" class="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition">
            Cancel
          </button>
          <button id="modal-confirm-ok-btn" class="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition">
            Confirm
          </button>
        </div>
      </div>
    `;
    this.container.classList.remove('hidden');

    document.getElementById('modal-confirm-ok-btn')?.addEventListener('click', () => {
      this.close();
      if (onConfirm) onConfirm();
    });

    document.getElementById('modal-confirm-cancel-btn')?.addEventListener('click', () => {
      this.close();
      if (onCancel) onCancel();
    });
  },

  prompt(title, message, placeholder, onSubmit, onCancel) {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="calm-card max-w-sm w-full p-6 text-center space-y-4 shadow-2xl border-slate-700">
        <h3 class="text-base font-bold text-white">${title}</h3>
        <p class="text-xs text-slate-300 leading-relaxed">${message}</p>
        <input type="password" id="modal-prompt-input" placeholder="${placeholder}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500">
        <div class="flex gap-2 pt-2">
          <button id="modal-prompt-cancel-btn" class="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition">
            Cancel
          </button>
          <button id="modal-prompt-submit-btn" class="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition">
            Unlock
          </button>
        </div>
      </div>
    `;
    this.container.classList.remove('hidden');

    const input = document.getElementById('modal-prompt-input');
    input?.focus();

    const doSubmit = () => {
      const val = input ? input.value : '';
      this.close();
      if (onSubmit) onSubmit(val);
    };

    document.getElementById('modal-prompt-submit-btn')?.addEventListener('click', doSubmit);
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doSubmit();
    });

    document.getElementById('modal-prompt-cancel-btn')?.addEventListener('click', () => {
      this.close();
      if (onCancel) onCancel();
    });
  },

  toast(message) {
    const toastEl = document.getElementById('site-toast-banner');
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 3500);
  },

  close() {
    if (this.container) {
      this.container.classList.add('hidden');
      this.container.innerHTML = '';
    }
  }
};

window.AppModal = AppModal;

export const App = {
  currentView: 'study',
  currentFactIndex: 0,
  isAdminUnlocked: false,
  adminPasscode: 'C0mMun1tya4pP',
  activeTemporaryTimer: null,
  theme: 'dark',

  init() {
    AppModal.init();
    this.initTheme();
    this.bindNavigation();
    this.bindRouter();
    this.bindFactsCycler();
    this.bindReviewForm();
    this.bindAdminPanel();
    this.checkUrlForAdmin();
  },

  initTheme() {
    const saved = localStorage.getItem('focuslab_theme') || 'dark';
    this.setTheme(saved);
  },

  setTheme(theme) {
    this.theme = theme;
    localStorage.setItem('focuslab_theme', theme);
    const body = document.body;
    const btn = document.getElementById('theme-toggle-btn');

    if (theme === 'light') {
      body.classList.add('light-theme');
      body.classList.remove('dark-theme');
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
      if (btn) btn.textContent = 'Theme: Light';
    } else {
      body.classList.remove('light-theme');
      body.classList.add('dark-theme');
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      if (btn) btn.textContent = 'Theme: Dark';
    }
  },

  toggleTheme() {
    const nextTheme = this.theme === 'dark' ? 'light' : 'dark';
    this.setTheme(nextTheme);
  },

  // Check URL exclusively for admin/panel (NO BUTTON IN UI)
  checkUrlForAdmin() {
    const href = window.location.href;
    const hash = window.location.hash;
    const pathname = window.location.pathname;

    if (href.includes('admin/panel') || hash === '#admin/panel' || pathname.endsWith('/admin/panel')) {
      this.promptAdminAccess();
    }
  },

  promptAdminAccess() {
    AppModal.prompt(
      'Admin Access Verification',
      'Please enter the administrator passcode to access the management panel:',
      'Enter passcode...',
      (entered) => {
        if (entered === this.adminPasscode) {
          this.isAdminUnlocked = true;
          this.switchView('admin');
          this.renderAdminReviews();
          AppModal.toast('Admin access granted.');
        } else {
          AppModal.alert('Access Denied', 'Incorrect passcode. Redirecting back to main site.', () => {
            window.location.hash = '';
            try { history.replaceState(null, '', window.location.pathname); } catch (e) {}
            this.switchView('study');
          });
        }
      },
      () => {
        window.location.hash = '';
        try { history.replaceState(null, '', window.location.pathname); } catch (e) {}
        this.switchView('study');
      }
    );
  },

  // Switching views: when leaving admin, suffix resets to normal and locks!
  switchView(viewName) {
    if (viewName === 'admin' && !this.isAdminUnlocked) {
      this.promptAdminAccess();
      return;
    }

    // If leaving admin panel, reset suffix and lock admin panel immediately!
    if (viewName !== 'admin') {
      this.isAdminUnlocked = false;
      if (window.location.hash.includes('admin')) {
        window.location.hash = '';
      }
      try {
        history.replaceState(null, '', window.location.pathname);
      } catch (e) {}
    }

    this.currentView = viewName;
    document.querySelectorAll('.app-section').forEach(sec => {
      sec.classList.add('hidden');
    });

    const targetSec = document.getElementById(`section-${viewName}`);
    if (targetSec) {
      targetSec.classList.remove('hidden');
    }

    document.querySelectorAll('[data-nav]').forEach(link => {
      const target = link.getAttribute('data-nav');
      if (target === viewName) {
        link.classList.add('bg-slate-800', 'text-white', 'border-slate-700');
        link.classList.remove('text-slate-400');
      } else {
        link.classList.remove('bg-slate-800', 'text-white', 'border-slate-700');
        link.classList.add('text-slate-400');
      }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  bindNavigation() {
    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const target = btn.getAttribute('data-nav');
        this.switchView(target);
      });
    });

    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#admin/panel') {
        this.promptAdminAccess();
      }
    });

    window.addEventListener('popstate', () => {
      this.checkUrlForAdmin();
    });
  },

  bindRouter() {
    window.addEventListener('hashchange', () => {
      this.checkUrlForAdmin();
    });
  },

  bindFactsCycler() {
    const factText = document.getElementById('fact-display-text');
    const factCounter = document.getElementById('fact-counter-badge');
    const nextBtn = document.getElementById('fact-next-btn');

    const updateFact = () => {
      if (factText && ATTENTION_FACTS.length > 0) {
        factText.textContent = ATTENTION_FACTS[this.currentFactIndex];
      }
      if (factCounter) {
        factCounter.textContent = `Fact ${this.currentFactIndex + 1} / ${ATTENTION_FACTS.length}`;
      }
    };

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.currentFactIndex = (this.currentFactIndex + 1) % ATTENTION_FACTS.length;
        updateFact();
      });
    }

    updateFact();
  },

  bindReviewForm() {
    const form = document.getElementById('review-submission-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const review = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        rating: formData.get('rating') || '5',
        modeTested: formData.get('modeTested') || 'Offline',
        improvementAdvice: formData.get('improvementAdvice') || '',
      };

      const reviews = JSON.parse(localStorage.getItem('focuslab_reviews') || '[]');
      reviews.unshift(review);
      localStorage.setItem('focuslab_reviews', JSON.stringify(reviews));

      form.reset();

      const popup = document.getElementById('review-thanks-popup');
      if (popup) {
        popup.classList.remove('hidden');
      }

      setTimeout(() => {
        if (popup) popup.classList.add('hidden');
        this.switchView('study');
      }, 3500);
    });
  },

  bindAdminPanel() {
    document.querySelectorAll('[data-admin-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-admin-tab');
        document.querySelectorAll('.admin-tab-pane').forEach(p => p.classList.add('hidden'));
        document.querySelectorAll('[data-admin-tab]').forEach(t => {
          t.classList.remove('bg-indigo-600', 'text-white');
          t.classList.add('text-slate-400');
        });

        document.getElementById(`admin-pane-${target}`)?.classList.remove('hidden');
        tab.classList.add('bg-indigo-600', 'text-white');
        tab.classList.remove('text-slate-400');

        if (target === 'reviews') this.renderAdminReviews();
      });
    });

    this.bindSoundManager();
  },

  renderAdminReviews() {
    const list = document.getElementById('admin-reviews-list');
    if (!list) return;

    const reviews = JSON.parse(localStorage.getItem('focuslab_reviews') || '[]');
    if (reviews.length === 0) {
      list.innerHTML = `<div class="p-6 text-center text-slate-500 text-xs">No reviews submitted yet.</div>`;
      return;
    }

    list.innerHTML = reviews.map(r => `
      <div class="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
        <div class="flex items-center justify-between">
          <span class="font-bold text-slate-200">Rating: ${r.rating} / 5</span>
          <span class="text-slate-500 font-mono text-[10px]">${r.date}</span>
        </div>
        <div class="text-slate-400">Mode Tested: <span class="text-slate-200 font-medium">${r.modeTested}</span></div>
        <div class="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 text-slate-300">
          <div class="font-semibold text-slate-400 mb-0.5">Improvement Advice:</div>
          ${r.improvementAdvice || 'No comment provided.'}
        </div>
      </div>
    `).join('');
  },

  bindSoundManager() {
    let selectedDurationMins = 0; // 0 = permanent

    // 1. Duration Chips
    document.querySelectorAll('.admin-dur-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedDurationMins = parseInt(btn.getAttribute('data-duration')) || 0;
        document.querySelectorAll('.admin-dur-btn').forEach(b => {
          b.className = 'admin-dur-btn px-3.5 py-1.5 rounded-lg bg-slate-900 text-slate-400 font-semibold border border-slate-800 hover:text-white transition';
        });
        btn.className = 'admin-dur-btn px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold transition';
      });
    });

    const applyAutoRevert = (trackDescription) => {
      clearTimeout(this.activeTemporaryTimer);
      if (selectedDurationMins > 0) {
        this.activeTemporaryTimer = setTimeout(() => {
          window.soundEngine.stopCustomAudio();
          window.soundEngine.stopYouTubeAudio();
          AppModal.toast(`Timer finished (${selectedDurationMins}m): Custom audio reverted.`);
          const statusEl = document.getElementById('admin-sound-active-status');
          if (statusEl) statusEl.textContent = 'Inactive (Reverted)';
        }, selectedDurationMins * 60 * 1000);
        AppModal.toast(`Audio started for ${selectedDurationMins} minutes.`);
      } else {
        AppModal.toast(`Audio started: Permanent background mode.`);
      }

      // Add to study timer dropdown if not already present
      const studySelect = document.getElementById('bg-noise-select');
      if (studySelect && !studySelect.querySelector('option[value="admin_custom"]')) {
        const opt = document.createElement('option');
        opt.value = 'admin_custom';
        opt.textContent = `Custom Audio: ${trackDescription.slice(0, 30)}`;
        opt.selected = true;
        studySelect.appendChild(opt);
        const studyCheckbox = document.getElementById('bg-noise-checkbox');
        if (studyCheckbox) studyCheckbox.checked = true;
      }
    };

    // 2. Play Local File
    const fileInput = document.getElementById('admin-audio-file');
    const playFileBtn = document.getElementById('admin-play-file-btn');

    if (playFileBtn && fileInput) {
      playFileBtn.addEventListener('click', () => {
        const file = fileInput.files?.[0];
        if (!file) {
          AppModal.alert('Select File', 'Please click "Choose File" and select an audio or video file first.');
          return;
        }

        const objectUrl = URL.createObjectURL(file);
        window.soundEngine.playCustomAudio(objectUrl, file.name);
        applyAutoRevert(file.name);
      });
    }

    // 3. Play YouTube Stream
    const ytInput = document.getElementById('admin-yt-url');
    const playYtBtn = document.getElementById('admin-play-yt-btn');

    if (playYtBtn && ytInput) {
      playYtBtn.addEventListener('click', () => {
        const raw = ytInput.value.trim();
        if (!raw) {
          AppModal.alert('Paste Link', 'Please paste a YouTube link or click one of the quick samples below.');
          return;
        }

        try {
          window.soundEngine.playYouTubeAudio(raw);
          applyAutoRevert('YouTube Stream');
        } catch (err) {
          AppModal.alert('YouTube Parse Error', err.message);
        }
      });
    }

    // 4. Stop All Custom Sound
    const stopCustomBtn = document.getElementById('admin-stop-custom-sound');
    if (stopCustomBtn) {
      stopCustomBtn.addEventListener('click', () => {
        window.soundEngine.stopCustomAudio();
        window.soundEngine.stopYouTubeAudio();
        clearTimeout(this.activeTemporaryTimer);
        AppModal.toast('Custom background audio stopped.');
        const statusEl = document.getElementById('admin-sound-active-status');
        if (statusEl) statusEl.textContent = 'Inactive';
      });
    }
  },

};

window.App = App;

document.addEventListener('DOMContentLoaded', () => {
  App.init();
  window.studyTimer.init();
});
