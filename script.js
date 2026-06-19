const THEME_KEY = "authflow-theme";
const USERS_KEY = "authflow-demo-users";
const REMEMBER_KEY = "authflow-remembered-user";
const SOUND_KEY = "authflow-sound-enabled";

const page = document.documentElement.dataset.page;
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const toast = document.getElementById("toast");
let toastTimer;

// Sound states & AudioContext
let soundEnabled = localStorage.getItem(SOUND_KEY) === "true";
let audioCtx = null;

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2700);
}

function getUsers() {
  try {
    const savedUsers = localStorage.getItem(USERS_KEY);
    const users = savedUsers ? JSON.parse(savedUsers) : [];
    return Array.isArray(users) ? users : [];
  } catch (error) {
    console.error("Could not read demo users:", error);
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setError(inputId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(`${inputId}Error`);
  if (input) input.classList.toggle("invalid", Boolean(message));
  if (error) error.textContent = message;
}

function clearError(inputId) {
  setError(inputId, "");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidUsername(username) {
  return /^[a-zA-Z0-9_]{3,18}$/.test(username);
}

function normalize(value) {
  return String(value).trim().toLowerCase();
}

/* Front-end educational demo only. Real authentication needs a secure backend. */
function simpleEncode(value) {
  return btoa(unescape(encodeURIComponent(value)));
}

function simpleDecode(value) {
  try {
    return decodeURIComponent(escape(atob(value)));
  } catch {
    return "";
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeIcon) themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  if (themeToggle) {
    themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }
}

function initializeTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));
}

function toggleTheme() {
  const currentTheme = document.documentElement.dataset.theme;
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, nextTheme);
  applyTheme(nextTheme);
  playSynth("click");
}

function setupPasswordToggles() {
  document.querySelectorAll(".password-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.target);
      if (!input) return;
      const shouldShow = input.type === "password";
      input.type = shouldShow ? "text" : "password";
      button.textContent = shouldShow ? "🙈" : "👁";
      button.setAttribute("aria-label", shouldShow ? "Hide password" : "Show password");
      playSynth("click");
    });
  });
}

/* Web Audio API Synthesis */
function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playSynth(type) {
  if (!soundEnabled) return;
  try {
    initAudio();
    const now = audioCtx.currentTime;

    if (type === "hover") {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(987.77, now); // B5 note
      osc.frequency.exponentialRampToValueAtTime(1318.51, now + 0.04); // E6 note

      gain.gain.setValueAtTime(0.015, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (type === "click") {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(329.63, now); // E4 note
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);

      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === "error") {
      const playBuzz = (delay) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, now + delay);
        osc.frequency.linearRampToValueAtTime(80, now + delay + 0.14);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(600, now + delay);

        gain.gain.setValueAtTime(0.04, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.16);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now + delay);
        osc.stop(now + delay + 0.16);
      };
      playBuzz(0);
      playBuzz(0.07);
    } else if (type === "success") {
      const playNote = (freq, time, duration) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.04, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(time);
        osc.stop(time + duration);
      };

      const base = now;
      playNote(587.33, base, 0.12); // D5
      playNote(739.99, base + 0.06, 0.12); // F#5
      playNote(880.00, base + 0.12, 0.12); // A5
      playNote(1174.66, base + 0.18, 0.22); // D6
    }
  } catch (err) {
    console.warn("Audio synthesis block:", err);
  }
}

const soundToggle = document.getElementById("soundToggle");
const soundIcon = document.getElementById("soundIcon");

function applySoundState(enabled) {
  soundEnabled = enabled;
  localStorage.setItem(SOUND_KEY, enabled);
  if (soundIcon) soundIcon.textContent = enabled ? "🔊" : "🔇";
  if (soundToggle) {
    soundToggle.setAttribute("aria-label", enabled ? "Mute audio" : "Unmute audio");
    soundToggle.setAttribute("title", enabled ? "Toggle audio feedback" : "Toggle audio feedback");
  }
}

function initializeSound() {
  applySoundState(soundEnabled);
  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      initAudio();
      applySoundState(!soundEnabled);
      playSynth("click");
    });
  }
}

function setupLoginPage() {
  const loginForm = document.getElementById("loginForm");
  const loginIdentifier = document.getElementById("loginIdentifier");
  const loginPassword = document.getElementById("loginPassword");
  const rememberMe = document.getElementById("rememberMe");
  const forgotLink = document.getElementById("forgotLink");

  const rememberedUser = localStorage.getItem(REMEMBER_KEY);
  if (rememberedUser) {
    loginIdentifier.value = rememberedUser;
    rememberMe.checked = true;
  }

  forgotLink.addEventListener("click", (event) => {
    event.preventDefault();
    playSynth("click");
    showToast("Password reset protocol is offline in this educational interface.");
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    playSynth("click");
    const identifierValue = loginIdentifier.value.trim();
    const passwordValue = loginPassword.value;
    let isValid = true;

    clearError("loginIdentifier");
    clearError("loginPassword");

    if (identifierValue.length < 3) {
      setError("loginIdentifier", "Identifier address is too short.");
      isValid = false;
    }

    if (passwordValue.length < 6) {
      setError("loginPassword", "Passphrase key must exceed 5 characters.");
      isValid = false;
    }

    if (!isValid) {
      playSynth("error");
      showToast("Security check failed. Correct error codes.");
      return;
    }

    const users = getUsers();
    const matchedUser = users.find((user) => {
      return normalize(user.email) === normalize(identifierValue) || normalize(user.username) === normalize(identifierValue);
    });

    if (!matchedUser) {
      playSynth("error");
      showToast("Uplink identifier unrecognized. Provision a gateway first.");
      return;
    }

    if (simpleDecode(matchedUser.password) !== passwordValue) {
      setError("loginPassword", "Invalid passphrase signature.");
      playSynth("error");
      showToast("Authorization key rejection.");
      return;
    }

    if (rememberMe.checked) {
      localStorage.setItem(REMEMBER_KEY, identifierValue);
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }

    playSynth("success");
    showToast(`Access granted. Welcome back, ${matchedUser.fullName}.`);
    loginForm.reset();
    if (rememberMe.checked) {
      loginIdentifier.value = rememberedUser || identifierValue;
      rememberMe.checked = true;
    }
  });
}

function getPasswordScore(password) {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

function updatePasswordStrength() {
  const passwordInput = document.getElementById("signupPassword");
  const strengthBar = document.getElementById("strengthBar");
  const strengthText = document.getElementById("strengthText");
  if (!passwordInput || !strengthBar || !strengthText) return;

  const password = passwordInput.value;
  const score = getPasswordScore(password);

  if (!password) {
    strengthBar.style.width = "0%";
    strengthBar.style.background = "var(--danger)";
    strengthText.textContent = "Key security score check will appear here.";
    return;
  }

  const widths = ["20%", "40%", "60%", "80%", "100%"];
  strengthBar.style.width = widths[Math.max(score - 1, 0)];

  if (score <= 2) {
    strengthBar.style.background = "var(--danger)";
    strengthText.textContent = "CRITICAL: Key weak. Insert characters/digits.";
  } else if (score <= 4) {
    strengthBar.style.background = "var(--warning)";
    strengthText.textContent = "WARNING: Key moderate. Incorporate special structures.";
  } else {
    strengthBar.style.background = "var(--primary)";
    strengthText.textContent = "ENCRYPTED: Key secure.";
  }
}

function setupSignupPage() {
  const signupForm = document.getElementById("signupForm");
  const fullName = document.getElementById("fullName");
  const username = document.getElementById("signupUsername");
  const email = document.getElementById("signupEmail");
  const password = document.getElementById("signupPassword");
  const confirmPassword = document.getElementById("confirmPassword");
  const terms = document.getElementById("terms");

  password.addEventListener("input", updatePasswordStrength);

  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    playSynth("click");

    const fullNameValue = fullName.value.trim();
    const usernameValue = username.value.trim();
    const emailValue = email.value.trim();
    const passwordValue = password.value;
    const confirmPasswordValue = confirmPassword.value;
    let isValid = true;

    ["fullName", "signupUsername", "signupEmail", "signupPassword", "confirmPassword"].forEach(clearError);
    document.getElementById("termsError").textContent = "";

    if (fullNameValue.length < 3) {
      setError("fullName", "Name signature must exceed 2 characters.");
      isValid = false;
    }

    if (!isValidUsername(usernameValue)) {
      setError("signupUsername", "Use 3-18 characters, alphanumeric/underscores.");
      isValid = false;
    }

    if (!isValidEmail(emailValue)) {
      setError("signupEmail", "Uplink address formatted incorrectly.");
      isValid = false;
    }

    if (passwordValue.length < 6) {
      setError("signupPassword", "Access key is too weak.");
      isValid = false;
    }

    if (passwordValue !== confirmPasswordValue) {
      setError("confirmPassword", "Key alignment mismatch.");
      isValid = false;
    }

    if (!terms.checked) {
      document.getElementById("termsError").textContent = "Core connection terms agreement mandatory.";
      isValid = false;
    }

    if (!isValid) {
      playSynth("error");
      showToast("Sync failures. Rectify flagged values.");
      return;
    }

    const users = getUsers();
    const userAlreadyExists = users.some((user) => {
      return normalize(user.email) === normalize(emailValue) || normalize(user.username) === normalize(usernameValue);
    });

    if (userAlreadyExists) {
      playSynth("error");
      showToast("Directory database holds existing credentials matching credentials.");
      return;
    }

    users.push({
      fullName: fullNameValue,
      username: usernameValue,
      email: emailValue,
      password: simpleEncode(passwordValue),
      createdAt: new Date().toISOString()
    });

    saveUsers(users);
    playSynth("success");
    showToast("Provision successful. Redirecting terminal to gateway...");
    signupForm.reset();
    updatePasswordStrength();

    setTimeout(() => {
      window.location.href = "login.html";
    }, 1200);
  });
}

function setupInputCleanup() {
  document.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => {
      input.classList.remove("invalid");
      const error = document.getElementById(`${input.id}Error`);
      if (error) error.textContent = "";
      if (input.id === "terms") {
        const termsError = document.getElementById("termsError");
        if (termsError) termsError.textContent = "";
      }
    });
  });
}

/* Cyber Canvas Retro-Grid and Digital Rain Animations */
function setupCyberCanvas() {
  const canvas = document.getElementById("cyberCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const fontSize = 14;
  let columns = Math.floor(width / fontSize);
  let rainDrops = Array(columns).fill(0).map(() => Math.floor(Math.random() * -100));
  const chars = "010101ABCDEFGHIJKLMNOPQRSTUVWXYZ@#%&*+-/<>[]{}";

  window.randomizeRainDrops = () => {
    rainDrops = Array(columns).fill(0).map(() => Math.floor(Math.random() * -10));
  };

  // Cursor Parallax Coordinates
  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX - window.innerWidth / 2) / 35;
    mouseY = (e.clientY - window.innerHeight / 2) / 35;
  });

  function draw() {
    const theme = document.documentElement.dataset.theme || "dark";
    const bg = theme === "dark" ? "rgba(3, 2, 9, 0.16)" : "rgba(236, 238, 244, 0.16)";
    
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Fetch theme colors dynamically
    const style = getComputedStyle(document.documentElement);
    const primary = style.getPropertyValue("--primary").trim() || "#00f0ff";
    const accent = style.getPropertyValue("--accent").trim() || "#ff007f";

    // 1. Perspective Retro Grid
    ctx.strokeStyle = theme === "dark" ? "rgba(0, 240, 255, 0.05)" : "rgba(77, 0, 255, 0.05)";
    ctx.lineWidth = 1;
    const horizon = height * 0.4;
    const gridRows = 22;

    // Horizontal Perspective lines
    for (let i = 0; i < gridRows; i++) {
      const y = horizon + (height - horizon) * Math.pow(i / gridRows, 2);
      ctx.beginPath();
      ctx.moveTo(0, y + mouseY);
      ctx.lineTo(width, y + mouseY);
      ctx.stroke();
    }

    // Vertical Perspective lines
    const center = width / 2;
    const gridCols = 32;
    for (let i = -gridCols / 2; i <= gridCols / 2; i++) {
      ctx.beginPath();
      ctx.moveTo(center + mouseX, horizon + mouseY);
      ctx.lineTo(center + i * 85 + mouseX * 2, height + mouseY);
      ctx.stroke();
    }

    // 2. Matrix Digital Rain
    ctx.font = `${fontSize}px monospace`;
    for (let i = 0; i < rainDrops.length; i++) {
      const char = chars[Math.floor(Math.random() * chars.length)];
      const rand = Math.random();

      if (rand < 0.06) {
        ctx.fillStyle = "#ffffff"; // Bright highlight
      } else if (rand < 0.26) {
        ctx.fillStyle = accent;
      } else {
        ctx.fillStyle = primary;
      }

      const x = i * fontSize;
      const y = rainDrops[i] * fontSize;

      ctx.fillText(char, x, y);

      // reset drop
      if (y > height && Math.random() > 0.98) {
        rainDrops[i] = 0;
      }
      rainDrops[i]++;
    }
  }

  let animFrame;
  function anim() {
    draw();
    animFrame = requestAnimationFrame(anim);
  }
  anim();

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    columns = Math.floor(width / fontSize);
    rainDrops = Array(columns).fill(0).map(() => Math.floor(Math.random() * -100));
  });
}

/* Magnetic Button Mechanics */
function setupMagneticButtons() {
  const buttons = document.querySelectorAll(".primary-button");
  buttons.forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = `translate(0px, 0px)`;
    });
  });
}

/* Play sounds on hovers */
function setupHoverSounds() {
  const hoverElements = "input, button, a, .checkbox-line, .theme-toggle, .sound-toggle, .feature-list div";
  document.querySelectorAll(hoverElements).forEach((el) => {
    el.addEventListener("mouseenter", () => {
      playSynth("hover");
    });
  });
}

/* Glitch Title Decoding Animation */
class TextScrambler {
  constructor(el) {
    this.el = el;
    this.chars = "!<>-_\\/[]{}—=+*^?#________";
    this.update = this.update.bind(this);
  }
  
  setText(newText) {
    const oldText = this.el.innerText;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise((resolve) => this.resolve = resolve);
    this.queue = [];
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || "";
      const to = newText[i] || "";
      const start = Math.floor(Math.random() * 25);
      const end = start + Math.floor(Math.random() * 25);
      this.queue.push({ from, to, start, end });
    }
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return promise;
  }
  
  update() {
    let output = "";
    let complete = 0;
    for (let i = 0, n = this.queue.length; i < n; i++) {
      let { from, to, start, end, char } = this.queue[i];
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.randomChar();
          this.queue[i].char = char;
        }
        output += `<span style="color:var(--primary); text-shadow:0 0 5px var(--primary);">${char}</span>`;
      } else {
        output += from;
      }
    }
    this.el.innerHTML = output;
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frame++;
      this.frameRequest = requestAnimationFrame(this.update);
    }
  }
  
  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

function startGlitchEffects() {
  const headers = document.querySelectorAll(".hero-text h1, .form-header h2, .logo");
  headers.forEach((header) => {
    let textNode = header.querySelector("span:last-child");
    let text = textNode ? textNode.innerText : header.innerText;
    
    // Skip if it's the logo block which has nested layouts, or handle it specially
    if (header.classList.contains("logo")) {
      const mark = header.querySelector(".logo-mark");
      const nameSpan = header.querySelector("span:not(.logo-mark)");
      if (nameSpan) {
        const scrambler = new TextScrambler(nameSpan);
        scrambler.setText(nameSpan.innerText);
      }
    } else {
      const scrambler = new TextScrambler(header);
      scrambler.setText(text);
    }
  });
}

/* Feature Item click handles */
function setupFeatureButtons() {
  // Login Page Elements
  const uplinkBtn = document.getElementById("featUplink");
  if (uplinkBtn) {
    uplinkBtn.addEventListener("click", () => {
      playSynth("click");
      const identifier = document.getElementById("loginIdentifier");
      if (identifier) {
        identifier.focus();
        showToast("Uplink terminal ready. Enter user ID.");
      }
    });
  }

  const glitchBtn = document.getElementById("featGlitch");
  if (glitchBtn) {
    glitchBtn.addEventListener("click", () => {
      playSynth("success");
      startGlitchEffects();
      showToast("Mainframe telemetry recalibrated.");
    });
  }

  const displayBtn = document.getElementById("featDisplay");
  if (displayBtn) {
    displayBtn.addEventListener("click", () => {
      toggleTheme();
      showToast("Display spectrum shifted.");
    });
  }

  // Signup Page Elements
  const createBtn = document.getElementById("featCreate");
  if (createBtn) {
    createBtn.addEventListener("click", () => {
      playSynth("click");
      const nameInput = document.getElementById("fullName");
      if (nameInput) {
        nameInput.focus();
        showToast("Ready to initialize cognitive name.");
      }
    });
  }

  const syncBtn = document.getElementById("featSync");
  if (syncBtn) {
    syncBtn.addEventListener("click", () => {
      playSynth("success");
      startGlitchEffects();
      showToast("Syncing network port signatures...");
    });
  }

  const wavesBtn = document.getElementById("featWaves");
  if (wavesBtn) {
    wavesBtn.addEventListener("click", () => {
      playSynth("success");
      showToast("Cybernetic neon wave amplitude increased!");
      if (typeof window.randomizeRainDrops === "function") {
        window.randomizeRainDrops();
      }
    });
  }
}

// Initializers
initializeTheme();
initializeSound();
setupPasswordToggles();
setupInputCleanup();
setupCyberCanvas();
setupMagneticButtons();
setupHoverSounds();
setupFeatureButtons();
startGlitchEffects();

if (themeToggle) themeToggle.addEventListener("click", toggleTheme);
if (page === "login") setupLoginPage();
if (page === "signup") setupSignupPage();
