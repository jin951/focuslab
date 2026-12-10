# FocusLab 
> **Science-Backed Attention Training & Calibrated Concentration Platform**

FocusLab is an evidence-based, low-stimulation workspace designed to rebuild human attention span, train neurocognitive vigilance, and maintain genuine study accountability.

---

##  The 5 Core Sections

### 1. ⏱️ Study / Work Time
- **Custom Timer Limit (up to 23:59:59)**: Configure hours, minutes, and seconds.
- **Offline Mode**:
  - Automatically listens for tab-switch, blur, and pagehide events.
  - If you click off or leave the site, the timer **immediately auto-pauses** and presents an in-site alert:
    > *"You have left the site, and the timer has been paused. Click the button below to resume it."*
  - Includes a polite tamper detector if a browser extension is attempting to suppress tab-blur events.
- **Online Mode**:
  - For web research where leaving the tab is necessary. Disables the auto-pause trigger, but prompts an in-site commitment popup before starting:
    > *"This site cannot track what you do after you leave it, so it trusts you to not click on distractions, do not betray that trust."*
- **Optional Background Noise**: Choose procedural brown noise, rain, waves, pink noise, white noise, or 10Hz alpha waves during your session.
- **Timer Completion Chime**: Plays a resonant A-Major acoustic chord upon session completion.
- **Global Audio Control**: Easily pause or resume audio from the header anytime.

---

### 2.  Attention Span Gym (6 Vigilance Games + 200 Facts)
Six long, slightly boring exercises designed to restore sustained attention and combat continuous dopamine-seeking:
1. **The Mackworth Clock Vigilance Test**: Pointer moves once per second around a 60-second dial. Click *"Log Double Jump"* only when the pointer skips a tick.
2. **Slow Monotonous Number Stream**: Numbers update slowly every 3 seconds. Press *"Consecutive Match"* only when the same digit repeats consecutively.
3. **Zen Breath & Counting Pacer**: 10-second breath circle. Silently count 10 full breath cycles in your mind without letting your attention wander.
4. **Slow Pursuit Dot Tracking**: Smooth target wanders across a canvas. Maintain continuous mouse cursor alignment inside the moving dot.
5. **Slow Subtle Symbol Sorter**: Sort geometric shapes into corresponding bins with an enforced 1.5-second pacing delay to build patience.
6. **Dual-Pitch Auditory Tone Counter**: Listen to a stream of audio tones over 3 minutes and mentally count the rare higher-frequency tones.
- **200 Attention Facts & Methods**: At the bottom of Section 2, cycle through a curated database of 200 neuroscientific facts and focus strategies.

---

### 3.  Personalized AI Attention Training (Gemini 3.8 Flash)
- **Initial 5-Question Assessment**: Evaluates baseline attention span, distraction triggers, chronotype, work domain, and break habits.
- **Dynamic AI Follow-up**: Calls Gemini 3.8 Flash to generate 3 custom diagnostic questions tailored to your answers.
- **Personalized Attention Regimen**: Gemini generates a comprehensive, tailored focus plan with custom interval times, sound frequencies, and exercises.
- Reads `VITE_GEMINI_API_KEY` from `.env` or input from the Admin Panel (with intelligent offline fallbacks if an API key is not yet set).

---

### 4.  Procedural Soundscape Studio
- Web Audio API procedural synthesis: **Deep Brown Noise**, **Continuous Rain**, **Ocean Waves**, **Pink Noise**, **Soft White Noise**, and stereo **Binaural Beats (Alpha, Beta, Theta, Gamma)**.
- 100% offline, zero buffering, infinitely continuous.

---

### 5.  Review & Feedback
- Short questionnaire rating focus effectiveness and study mode tested.
- Long-form question: *"What should we do to improve the site?"*
- Upon submission, displays:
  > *"Thanks for submitting a review. Every review helps us improve. We will definitely work on this advice and try doing our best for this."*
- Automatically saves responses locally and redirects back to the main site after 3.5 seconds.

---

## ️ Admin Panel (`admin/panel` or `#admin/panel`)
- **Access**: Navigate to `http://localhost:5173/#admin/panel` or append `admin/panel` to the URL.
- **Passcode Protection**: Enter **`C0mMun1tya4pP`**. (Wrong passcode immediately denies access and returns to the main site).
- **Features in Admin Panel**:
  - **Reviews Tab**: View, inspect, or clear all submitted user feedback.
  - **Sound Manager Tab**:
    - Upload **`.mp4`** or **`.ogg`** files.
    - Add **YouTube Embed URL** (e.g. `https://www.youtube.com/embed/VIDEO_ID`). Video display is hidden so only audio plays!
    - **Temporary Sound Addition**: Set a custom revert timer (e.g., 10 minutes) after which the sound is automatically reverted.
  - **AI Site Customizer Tab**:
    - Configure your Gemini API key.
    - Prompt Gemini to suggest or generate site changes.
    - **Test Changes Before Implement**: Review changes in a live preview box.
    - **Implement Changes**: Applies them live.
    - **Revert**: One-click restore to original defaults.

---

##  Running the Application

### 1. Run as a Desktop App (Electron Wrapper)
```bash
npm run app
```
Launches FocusLab inside a clean, native desktop application window.

### 2. Run as a Web Dev Server (Browser)
```bash
npm run dev
```
Starts the Vite dev server at `http://localhost:5173/`.
