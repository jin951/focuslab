// FocusLab - Calming Audio Engine & Soundscape Manager

// Robust YouTube Embed Parser: handles iframes, watch URLs, youtu.be, embed links
export function parseYouTubeUrl(input) {
  if (!input) return null;
  input = input.trim();

  // If user pasted full iframe tag: <iframe ... src="..." ...>
  const iframeSrcMatch = input.match(/src=["']([^"']+)["']/i);
  if (iframeSrcMatch) {
    input = iframeSrcMatch[1];
  }

  // Replace escaped entities
  input = input.replace(/&amp;/g, '&');

  // Check if it's already an embed link
  const embedMatch = input.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/i);
  if (embedMatch) {
    return `https://www.youtube.com/embed/${embedMatch[1]}?autoplay=1&enablejsapi=1&controls=0`;
  }

  // Check watch URL or youtu.be shortlink
  const watchMatch = input.match(/(?:youtube\.com\/(?:watch\?.*v=|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
  if (watchMatch) {
    return `https://www.youtube.com/embed/${watchMatch[1]}?autoplay=1&enablejsapi=1&controls=0`;
  }

  // Generic fallback if URL has youtube.com/embed/
  if (input.includes('youtube.com/embed/')) {
    const clean = input.split('?')[0];
    return `${clean}?autoplay=1&enablejsapi=1&controls=0`;
  }

  return null;
}

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.nodes = {};
    this.volumes = {
      brown: 0,
      pink: 0,
      white: 0,
      rain: 0,
      waves: 0,
      binaural: 0,
      master: 0.8
    };
    this.masterGain = null;
    this.binauralType = 'alpha';
    this.customAudioElem = null;
    this.activeCustomTrack = null;
    this.lastActiveTracks = [];
    this.currentPlayingLabel = 'None';
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volumes.master, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTimerEndedChime() {
    this.init();
    const now = this.ctx.currentTime;
    const frequencies = [440, 554.37, 659.25, 880];
    frequencies.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.25 / (idx + 1), now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 3.2);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 3.3);
    });
  }

  playTone(freq = 330, duration = 0.15) {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  createNoiseBuffer() {
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }

  setMasterVolume(val) {
    this.volumes.master = parseFloat(val);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.volumes.master, this.ctx.currentTime);
    }
    if (this.customAudioElem) {
      this.customAudioElem.volume = this.volumes.master;
    }
  }

  setTrackVolume(trackName, volume) {
    this.init();
    volume = parseFloat(volume);
    this.volumes[trackName] = volume;

    if (volume > 0) {
      if (!this.nodes[trackName]) {
        this.startTrack(trackName);
      }
      if (this.nodes[trackName] && this.nodes[trackName].gain) {
        this.nodes[trackName].gain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.05);
      }
    } else {
      if (this.nodes[trackName]) {
        this.stopTrack(trackName);
      }
    }
    this.updateGlobalAudioIndicator();
  }

  startTrack(trackName) {
    const now = this.ctx.currentTime;
    const noiseBuffer = this.createNoiseBuffer();

    if (trackName === 'brown' || trackName === 'pink' || trackName === 'white') {
      const src = this.ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(this.volumes[trackName], now + 0.1);

      if (trackName === 'brown') {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(280, now);
        src.connect(filter);
        filter.connect(gain);
      } else if (trackName === 'pink') {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, now);
        src.connect(filter);
        filter.connect(gain);
      } else {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowshelf';
        filter.frequency.setValueAtTime(1200, now);
        filter.gain.setValueAtTime(-6, now);
        src.connect(filter);
        filter.connect(gain);
      }

      gain.connect(this.masterGain);
      src.start();
      this.nodes[trackName] = { src, gain };

    } else if (trackName === 'rain') {
      const src = this.ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, now);
      filter.Q.setValueAtTime(0.8, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(this.volumes.rain, now + 0.1);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start();
      this.nodes.rain = { src, gain, filter };

    } else if (trackName === 'waves') {
      const src = this.ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, now);

      const lfo = this.ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.1, now);
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(240, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(this.volumes.waves, now + 0.1);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      lfo.start();
      src.start();
      this.nodes.waves = { src, lfo, gain };

    } else if (trackName === 'binaural') {
      const baseFreq = 216;
      let offset = 10;
      if (this.binauralType === 'theta') offset = 6;
      if (this.binauralType === 'alpha') offset = 10;
      if (this.binauralType === 'beta') offset = 16;
      if (this.binauralType === 'gamma') offset = 40;

      const oscL = this.ctx.createOscillator();
      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(baseFreq, now);

      const panL = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      if (panL) panL.pan.setValueAtTime(-1, now);

      const oscR = this.ctx.createOscillator();
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(baseFreq + offset, now);

      const panR = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      if (panR) panR.pan.setValueAtTime(1, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(this.volumes.binaural, now + 0.1);

      if (panL && panR) {
        oscL.connect(panL);
        panL.connect(gain);
        oscR.connect(panR);
        panR.connect(gain);
      } else {
        oscL.connect(gain);
        oscR.connect(gain);
      }

      gain.connect(this.masterGain);
      oscL.start();
      oscR.start();
      this.nodes.binaural = { oscL, oscR, gain };
    }
  }

  setBinauralType(type) {
    this.binauralType = type;
    if (this.nodes.binaural) {
      this.stopTrack('binaural');
      this.startTrack('binaural');
    }
  }

  stopTrack(trackName) {
    if (this.nodes[trackName]) {
      const node = this.nodes[trackName];
      try {
        if (node.src) node.src.stop();
        if (node.oscL) node.oscL.stop();
        if (node.oscR) node.oscR.stop();
        if (node.lfo) node.lfo.stop();
      } catch (e) {}
      delete this.nodes[trackName];
    }
    this.updateGlobalAudioIndicator();
  }

  playCustomAudio(url, filename = 'Custom Audio File') {
    this.stopCustomAudio();
    this.customAudioElem = new Audio(url);
    this.customAudioElem.loop = true;
    this.customAudioElem.volume = this.volumes.master;
    this.customAudioElem.play().catch(e => console.warn('Audio play restricted:', e));
    this.activeCustomTrack = filename;
    this.updateGlobalAudioIndicator();
  }

  stopCustomAudio() {
    if (this.customAudioElem) {
      this.customAudioElem.pause();
      this.customAudioElem = null;
      this.activeCustomTrack = null;
    }
    this.updateGlobalAudioIndicator();
  }

  playYouTubeAudio(rawInput) {
    this.stopYouTubeAudio();
    const cleanUrl = parseYouTubeUrl(rawInput);
    if (!cleanUrl) {
      throw new Error('Could not parse a valid YouTube URL. Please provide a YouTube watch link or embed code.');
    }

    const container = document.getElementById('youtube-hidden-audio-container');
    if (container) {
      container.innerHTML = `
        <iframe id="yt-audio-frame" width="10" height="10" 
          src="${cleanUrl}" 
          title="Background Audio" 
          frameborder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          style="position: fixed; bottom: 0; right: 0; opacity: 0.001; pointer-events: none; z-index: -1;">
        </iframe>
      `;
      this.activeCustomTrack = 'YouTube Audio Stream';
      this.updateGlobalAudioIndicator();
    }
  }

  stopYouTubeAudio() {
    const container = document.getElementById('youtube-hidden-audio-container');
    if (container) {
      container.innerHTML = '';
      if (this.activeCustomTrack === 'YouTube Audio Stream') {
        this.activeCustomTrack = null;
      }
    }
    this.updateGlobalAudioIndicator();
  }

  // Auto-pause with Timer
  pauseWithTimer() {
    this.lastActiveTracks = [];
    Object.keys(this.nodes).forEach(track => {
      if (this.volumes[track] > 0) {
        this.lastActiveTracks.push({ track, vol: this.volumes[track] });
        this.stopTrack(track);
      }
    });

    if (this.customAudioElem && !this.customAudioElem.paused) {
      this.customAudioElem.pause();
      this.lastActiveTracks.push({ type: 'custom' });
    }

    this.updateGlobalAudioIndicator();
  }

  // Resume with Timer
  resumeWithTimer() {
    if (this.lastActiveTracks.length > 0) {
      this.lastActiveTracks.forEach(item => {
        if (item.type === 'custom' && this.customAudioElem) {
          this.customAudioElem.play().catch(() => {});
        } else if (item.track) {
          this.setTrackVolume(item.track, item.vol);
        }
      });
      this.lastActiveTracks = [];
    }
    this.updateGlobalAudioIndicator();
  }

  toggleMasterAudio() {
    const isPlaying = this.isPlayingAny();
    if (isPlaying) {
      this.pauseAll();
    } else {
      if (this.lastActiveTracks.length > 0) {
        this.resumeWithTimer();
      } else {
        this.setTrackVolume('brown', 0.35);
        const brownSlider = document.getElementById('slider-brown');
        if (brownSlider) brownSlider.value = 0.35;
        const brownVal = document.getElementById('val-brown');
        if (brownVal) brownVal.textContent = '35%';
      }
    }
    this.updateGlobalAudioIndicator();
  }

  pauseAll() {
    this.lastActiveTracks = [];
    Object.keys(this.nodes).forEach(track => {
      if (this.volumes[track] > 0) {
        this.lastActiveTracks.push({ track, vol: this.volumes[track] });
      }
      this.stopTrack(track);
    });
    if (this.customAudioElem) {
      this.customAudioElem.pause();
      this.lastActiveTracks.push({ type: 'custom' });
    }
    this.stopYouTubeAudio();
    document.querySelectorAll('.sound-slider').forEach(s => s.value = 0);
    ['brown', 'pink', 'white', 'rain', 'waves', 'binaural'].forEach(t => {
      const el = document.getElementById(`val-${t}`);
      if (el) el.textContent = '0%';
    });
    this.updateGlobalAudioIndicator();
  }

  isPlayingAny() {
    return Object.keys(this.nodes).length > 0 || (this.customAudioElem && !this.customAudioElem.paused) || !!document.getElementById('yt-audio-frame');
  }

  getActiveSoundLabel() {
    if (this.activeCustomTrack) return this.activeCustomTrack;
    const activeProcedural = Object.keys(this.nodes).filter(k => this.volumes[k] > 0);
    if (activeProcedural.length > 0) {
      const names = {
        brown: 'Deep Brown Noise',
        rain: 'Continuous Rain',
        waves: 'Ocean Waves',
        pink: 'Pink Noise',
        white: 'White Noise',
        binaural: 'Binaural Beats'
      };
      return activeProcedural.map(k => names[k] || k).join(' + ');
    }
    return 'None';
  }

  updateGlobalAudioIndicator() {
    const isPlaying = this.isPlayingAny();
    const btn = document.getElementById('global-audio-btn');
    const label = this.getActiveSoundLabel();

    if (btn) {
      if (isPlaying) {
        btn.textContent = `Audio: Playing [${label}] - Click to Mute`;
        btn.className = 'px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition flex items-center gap-1.5';
      } else {
        btn.textContent = 'Audio: Muted - Click to Play';
        btn.className = 'px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700/80 transition flex items-center gap-1.5';
      }
    }

    // Update Section 4 live banner if present
    const soundStatusEl = document.getElementById('soundscape-active-status');
    if (soundStatusEl) {
      soundStatusEl.textContent = isPlaying ? `Now Playing: ${label}` : 'Now Playing: None (Audio is Muted)';
    }

    // Update Admin sound status if present
    const adminSoundStatusEl = document.getElementById('admin-sound-active-status');
    if (adminSoundStatusEl) {
      adminSoundStatusEl.textContent = isPlaying ? `Current Audio: ${label}` : 'Current Audio: Inactive';
    }
  }
}

window.soundEngine = new SoundEngine();
