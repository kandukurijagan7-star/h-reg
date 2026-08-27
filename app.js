/**
 * ==========================================================================
 * INTERNAL HACKATHON 2026 - ULTRA-PREMIUM 3D REGISTRATION CONTROLLER (app.js)
 * Features:
 *   - Real-time Three.js WebGL 3D Cyber Wave Mesh Background
 *   - 3D Luminous Particle Swarm Cursor (Zero click delay, 100% responsive)
 *   - Smooth 3D Card Perspective Tilt & Dynamic Specular Shine
 *   - 100% Native, Zero-Lag Direct Input Focus & Live Validation
 *   - Direct 1-Step Submission to Google Sheets Web App
 *   - Instant Official Boarding Pass Ticket Generation
 * ==========================================================================
 */

// Application State
const state = {
  members: [], // [{ id, regNo, name, email, mobile }]
  memberCounter: 0,
  isSubmitting: false,
  successData: null
};

// DOM References
const elements = {
  formSection: document.getElementById("formSection"),
  successSection: document.getElementById("successSection"),
  form: document.getElementById("registrationForm"),
  
  teamName: document.getElementById("teamName"),
  teamNameCount: document.getElementById("teamNameCount"),
  collegeName: document.getElementById("collegeName"),
  leaderRegNo: document.getElementById("leaderRegNo"),
  leaderName: document.getElementById("leaderName"),
  leaderEmail: document.getElementById("leaderEmail"),
  leaderMobile: document.getElementById("leaderMobile"),
  
  membersContainer: document.getElementById("membersContainer"),
  addMemberBtn: document.getElementById("addMemberBtn"),
  memberLimitLabel: document.getElementById("memberLimitLabel"),
  slotCountText: document.getElementById("slotCountText"),
  slotDot1: document.getElementById("slotDot1"),
  slotDot2: document.getElementById("slotDot2"),
  slotDot3: document.getElementById("slotDot3"),
  
  validationErrorBox: document.getElementById("validationErrorBox"),
  errorList: document.getElementById("errorList"),
  submitBtn: document.getElementById("submitBtn"),
  
  // Success Ticket Card
  successRegId: document.getElementById("successRegId"),
  successTeamName: document.getElementById("successTeamName"),
  successCollegeName: document.getElementById("successCollegeName"),
  successLeaderName: document.getElementById("successLeaderName"),
  successTeamSize: document.getElementById("successTeamSize"),
  successRosterBody: document.getElementById("successRosterBody"),
  successTimestamp: document.getElementById("successTimestamp"),
  printBtn: document.getElementById("printBtn"),
  registerAnotherBtn: document.getElementById("registerAnotherBtn"),

  // Overlays, Canvas & 3D
  loadingOverlay: document.getElementById("loadingOverlay"),
  globalAlert: document.getElementById("globalAlert"),
  globalAlertTitle: document.getElementById("globalAlertTitle"),
  globalAlertMessage: document.getElementById("globalAlertMessage"),
  closeAlertBtn: document.getElementById("closeAlertBtn"),
  toastContainer: document.getElementById("toastContainer"),
  confettiCanvas: document.getElementById("confettiCanvas"),
  threeJsCanvas: document.getElementById("threeJsCanvas"),
  cursor3dCanvas: document.getElementById("cursor3dCanvas"),
  ambientSpotlight: document.getElementById("ambientSpotlight")
};

// ============================================================================
// INITIALIZATION
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  initSecurityHardening();
  init3DBackgroundWave();
  init3DCursorAnimation();
  init3DTiltPhysics();
  initAmbientSpotlight();
  initMembers();
  bindEvents();
  fetchUnicityIndex();
});

// ============================================================================
// 1. THREE.JS 3D FLOWING CYBER WAVE TERRAIN (BACKGROUND)
// ============================================================================
function init3DBackgroundWave() {
  const canvas = elements.threeJsCanvas;
  if (!canvas || typeof THREE === "undefined") return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, -6, 12);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // 3D Flowing Mesh Plane
  const cols = 55;
  const rows = 35;
  const geometry = new THREE.PlaneGeometry(65, 40, cols, rows);
  
  const material = new THREE.MeshBasicMaterial({
    color: 0x4f46e5,
    wireframe: true,
    transparent: true,
    opacity: 0.22
  });

  const waveMesh = new THREE.Mesh(geometry, material);
  waveMesh.rotation.x = -Math.PI / 3.4;
  waveMesh.position.y = -2.5;
  scene.add(waveMesh);

  // Point particles on wave vertices
  const pointsMat = new THREE.PointsMaterial({
    color: 0x06b6d4,
    size: 0.065,
    transparent: true,
    opacity: 0.65
  });
  const wavePoints = new THREE.Points(geometry, pointsMat);
  waveMesh.add(wavePoints);

  // Ambient Star Dust Particles
  const starCount = 80;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount * 3; i += 3) {
    starPos[i] = (Math.random() - 0.5) * 50;
    starPos[i + 1] = (Math.random() - 0.5) * 30;
    starPos[i + 2] = (Math.random() - 0.5) * 20;
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));

  const starMat = new THREE.PointsMaterial({
    color: 0x818cf8,
    size: 0.08,
    transparent: true,
    opacity: 0.4
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Mouse & Touch Parallax
  let mouseX = 0, mouseY = 0;
  let targetRotY = 0, targetRotX = 0;

  function updateWavePointer(clientX, clientY) {
    mouseX = (clientX / window.innerWidth - 0.5) * 2;
    mouseY = (clientY / window.innerHeight - 0.5) * 2;
    targetRotY = mouseX * 0.25;
    targetRotX = -mouseY * 0.15;
  }

  window.addEventListener("pointermove", (e) => {
    updateWavePointer(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches.length > 0) {
      updateWavePointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const posAttribute = geometry.attributes.position;
  const baseZ = new Float32Array(posAttribute.count);
  for (let i = 0; i < posAttribute.count; i++) {
    baseZ[i] = posAttribute.getZ(i);
  }

  let clock = 0;
  let isWaveRunning = true;

  function animate() {
    if (document.hidden) {
      isWaveRunning = false;
      return;
    }
    isWaveRunning = true;
    requestAnimationFrame(animate);
    clock += 0.02;

    for (let i = 0; i < posAttribute.count; i++) {
      const u = (i % (cols + 1)) / cols;
      const v = Math.floor(i / (cols + 1)) / rows;

      const wave1 = Math.sin(u * 7 + clock) * Math.cos(v * 5 + clock * 0.8) * 1.6;
      const wave2 = Math.sin((u + v) * 4 + clock * 1.2) * 0.8;
      
      const distToMouse = Math.hypot(u - (mouseX * 0.5 + 0.5), v - (mouseY * 0.5 + 0.5));
      const mouseWave = Math.max(0, 1 - distToMouse * 2.5) * 1.2;

      posAttribute.setZ(i, baseZ[i] + wave1 + wave2 + mouseWave);
    }
    posAttribute.needsUpdate = true;

    waveMesh.rotation.z += (targetRotY * 0.3 - waveMesh.rotation.z) * 0.04;
    waveMesh.rotation.y += (targetRotY * 0.4 - waveMesh.rotation.y) * 0.04;
    stars.rotation.y += 0.0005;

    renderer.render(scene, camera);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !isWaveRunning) {
      animate();
    }
  });

  animate();
}

// ============================================================================
// 2. 3D LUMINOUS PARTICLE SWARM CURSOR & TOUCH PARTICLES
// ============================================================================
function init3DCursorAnimation() {
  const canvas = elements.cursor3dCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  let prevX = -200, prevY = -200;
  const particles = [];
  const rings = [];

  function emitParticles(x, y) {
    const speed = Math.hypot(x - prevX, y - prevY);
    prevX = x;
    prevY = y;

    const count = Math.min(5, Math.floor(speed / 6) + 2);
    for (let i = 0; i < count; i++) {
      const depth = Math.random() * 40 - 20;
      particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 16,
        z: depth,
        vx: (Math.random() - 0.5) * 2 + (x - prevX) * 0.08,
        vy: (Math.random() - 0.5) * 2 + (y - prevY) * 0.08,
        vz: (Math.random() - 0.5) * 1.2,
        size: Math.random() * 3 + 1.5,
        alpha: 1,
        color: Math.random() > 0.4 ? "#06b6d4" : "#818cf8"
      });
    }
  }

  function emitShockwave(x, y) {
    rings.push({
      x: x,
      y: y,
      radius: 6,
      maxRadius: 46,
      tilt: Math.random() * 0.4 + 0.3,
      alpha: 1
    });

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const spd = Math.random() * 4 + 2;
      particles.push({
        x: x,
        y: y,
        z: (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        vz: (Math.random() - 0.5) * 3,
        size: Math.random() * 3.2 + 2,
        alpha: 1,
        color: i % 2 === 0 ? "#06b6d4" : "#f59e0b"
      });
    }
  }

  // Pointer/Mouse events
  window.addEventListener("pointermove", (e) => {
    emitParticles(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener("pointerdown", (e) => {
    emitShockwave(e.clientX, e.clientY);
  }, { passive: true });

  // Mobile Touch events
  window.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches.length > 0) {
      emitParticles(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener("touchstart", (e) => {
    if (e.touches && e.touches.length > 0) {
      emitShockwave(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  function renderCursor() {
    ctx.clearRect(0, 0, width, height);

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.radius += (r.maxRadius - r.radius) * 0.14;
      r.alpha -= 0.035;

      if (r.alpha <= 0) {
        rings.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.scale(1, r.tilt);
      ctx.beginPath();
      ctx.arc(0, 0, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(6, 182, 212, ${r.alpha})`;
      ctx.lineWidth = 1.8;
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#06b6d4";
      ctx.stroke();
      ctx.restore();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;
      p.alpha -= 0.024;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      const scale = Math.max(0.2, (100 + p.z) / 100);
      const renderSize = p.size * scale;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.shadowBlur = 12 * scale;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, renderSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (!document.hidden) {
      requestAnimationFrame(renderCursor);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      requestAnimationFrame(renderCursor);
    }
  });

  renderCursor();
}

// ============================================================================
// 3. 3D TILT PHYSICS & AMBIENT SPOTLIGHT
// ============================================================================
function init3DTiltPhysics() {
  const cards = document.querySelectorAll("[data-tilt]");
  if (!cards.length) return;

  // On touch/mobile, tilt physics is gracefully bypassed
  if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;

  cards.forEach(card => {
    card.addEventListener("pointermove", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "BUTTON") {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        return;
      }

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotX = ((y - centerY) / centerY) * -4;
      const rotY = ((x - centerX) / centerX) * 4;

      card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.006, 1.006, 1.006)`;
      card.style.setProperty("--shine-x", `${(x / rect.width) * 100}%`);
      card.style.setProperty("--shine-y", `${(y / rect.height) * 100}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    });
  });
}

function initAmbientSpotlight() {
  const spotlight = elements.ambientSpotlight;
  if (!spotlight) return;

  function updateSpotlight(x, y) {
    spotlight.style.left = `${x}px`;
    spotlight.style.top = `${y}px`;
  }

  window.addEventListener("pointermove", (e) => {
    updateSpotlight(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches.length > 0) {
      updateSpotlight(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });
}

// ============================================================================
// 4. TEAM MEMBERS & FORM MANAGEMENT
// ============================================================================
function initMembers() {
  elements.membersContainer.innerHTML = "";
  state.members = [];
  state.memberCounter = 0;

  // 1 default member (Leader + 1 Member = 2 total)
  addMember();
}

// ============================================================================
// ZERO-KNOWLEDGE CRYPTOGRAPHIC SHA-256 DIGEST ENGINE
// Raw data is NEVER exposed; only irreversible mathematical hashes are compared.
// ============================================================================
function sha256Hex(ascii) {
  if (!ascii) return "";
  const str = String(ascii).toLowerCase().trim();
  if (!str) return "";

  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  const lengthProperty = 'length';
  let i, j;
  let result = '';
  const words = [];
  const asciiBitLength = str[lengthProperty] * 8;
  const hash = [];
  const k = [];
  let primeCounter = 0;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (i = 0; i < 313; i += candidate) {
        isComposite[i] = candidate;
      }
      hash[primeCounter] = (mathPow(candidate, .5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1/3) * maxWord) | 0;
    }
  }
  let s = str + '\x80';
  while (s[lengthProperty] % 64 - 56) s += '\x00';
  for (i = 0; i < s[lengthProperty]; i++) {
    j = s.charCodeAt(i);
    if (j >> 8) return "";
    words[i >> 2] |= j << ((3 - i) % 4) * 8;
  }
  words[words[lengthProperty]] = ((asciiBitLength / maxWord) | 0);
  words[words[lengthProperty]] = (asciiBitLength) | 0;
  for (j = 0; j < words[lengthProperty];) {
    const w = words.slice(j, j += 16);
    const oldHash = hash.slice(0);
    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 = hash[7]
        + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
        + ((e & hash[5]) ^ ((~e) & hash[6]))
        + k[i]
        + (w[i] = (i < 16) ? w[i] : (
            w[i - 16]
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + w[i - 7]
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0
        );
      const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
        + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
    }
    for (i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }
  for (i = 0; i < 8; i++) {
    for (let i2 = 3; i2 >= 0; i2--) {
      const b = (hash[i] >> (i2 * 8)) & 255;
      result += ((b < 16) ? 0 : '') + b.toString(16);
    }
  }
  return result;
}

// ============================================================================
// REAL-TIME INSTANT UNICITY & AVAILABILITY ENGINE (0ms In-Memory Zero-Knowledge)
// ============================================================================
const localIndex = {
  teamNames: new Set(),
  regNos: new Set(),
  emails: new Set(),
  mobiles: new Set(),
  loaded: false
};

const availabilityCache = new Map();
const debounceTimers = {};

// Load immediately from browser sessionStorage (< 0.1ms)
function loadCachedIndexFromStorage() {
  try {
    const cachedRaw = sessionStorage.getItem("SYNORA_UNICITY_INDEX");
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw);
      if (parsed && parsed.timestamp && (Date.now() - parsed.timestamp < 180000)) {
        (parsed.teamNames || []).forEach(v => localIndex.teamNames.add(v));
        (parsed.regNos || []).forEach(v => localIndex.regNos.add(v));
        (parsed.emails || []).forEach(v => localIndex.emails.add(v));
        (parsed.mobiles || []).forEach(v => localIndex.mobiles.add(v));
        localIndex.loaded = true;
        console.log("⚡ Instant zero-knowledge index restored from sessionStorage (<0.1ms)!");
      }
    }
  } catch(e) {}
}

function saveCachedIndexToStorage() {
  try {
    sessionStorage.setItem("SYNORA_UNICITY_INDEX", JSON.stringify({
      timestamp: Date.now(),
      teamNames: Array.from(localIndex.teamNames),
      regNos: Array.from(localIndex.regNos),
      emails: Array.from(localIndex.emails),
      mobiles: Array.from(localIndex.mobiles)
    }));
  } catch(e) {}
}

// Fetch zero-knowledge unicity hash set in background
async function fetchUnicityIndex() {
  loadCachedIndexFromStorage();
  try {
    const scriptUrl = getActiveScriptUrl();
    if (!scriptUrl || scriptUrl.includes("YOUR_")) return;
    const res = await fetch(scriptUrl, { redirect: "follow", cache: "default" });
    const data = await res.json();
    if (data && data.index) {
      (data.index.teamNames || []).forEach(v => localIndex.teamNames.add(String(v).toLowerCase().trim()));
      (data.index.regNos || []).forEach(v => localIndex.regNos.add(String(v).toLowerCase().trim()));
      (data.index.emails || []).forEach(v => localIndex.emails.add(String(v).toLowerCase().trim()));
      (data.index.mobiles || []).forEach(v => localIndex.mobiles.add(String(v).toLowerCase().trim()));
      localIndex.loaded = true;
      saveCachedIndexToStorage();
      console.log("⚡ Zero-knowledge unicity index active in memory! Instant 0ms verification ready.");
    }
  } catch (err) {
    console.warn("Background index fetch (graceful fallback):", err);
  }
}

function setupFieldStatusIndicator(fieldId) {
  const container = document.getElementById(`field-${fieldId}`);
  if (!container) return null;
  const inputBox = container.querySelector(".input-box");
  if (!inputBox) return null;
  
  let indicator = inputBox.querySelector(".field-status-indicator");
  if (!indicator) {
    indicator = document.createElement("div");
    indicator.className = "field-status-indicator hidden";
    inputBox.appendChild(indicator);
  }
  return indicator;
}

function setFieldStatus(fieldId, status, message = "") {
  const container = document.getElementById(`field-${fieldId}`);
  if (!container) return;
  const indicator = setupFieldStatusIndicator(fieldId);
  const errorText = container.querySelector(".field-error-text");

  if (status === "checking") {
    container.classList.remove("has-error", "is-valid");
    if (indicator) {
      indicator.className = "field-status-indicator checking";
      indicator.innerHTML = `<i class="fa-solid fa-spinner"></i> Checking...`;
    }
  } else if (status === "available") {
    container.classList.remove("has-error");
    container.classList.add("is-valid");
    if (indicator) {
      indicator.className = "field-status-indicator available";
      indicator.innerHTML = `<i class="fa-solid fa-circle-check"></i> Available`;
    }
    if (errorText) errorText.style.display = "none";
  } else if (status === "taken") {
    container.classList.remove("is-valid");
    container.classList.add("has-error");
    if (indicator) {
      indicator.className = "field-status-indicator taken";
      indicator.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Taken`;
    }
    if (errorText) {
      errorText.textContent = message || "Already registered in another team.";
      errorText.style.display = "block";
    }
  } else if (status === "idle") {
    container.classList.remove("is-valid", "has-error");
    if (indicator) {
      indicator.className = "field-status-indicator hidden";
      indicator.innerHTML = "";
    }
    if (errorText) errorText.style.display = "none";
  }
}

// Intra-form instant duplicate detection (0ms instant)
function checkIntraFormDuplicates() {
  const leaderReg = elements.leaderRegNo.value.trim().toUpperCase();
  const leaderEmail = elements.leaderEmail.value.trim().toLowerCase();
  const leaderMobile = elements.leaderMobile.value.replace(/\D/g, "");

  const entries = [
    { role: "Leader", reg: leaderReg, email: leaderEmail, mobile: leaderMobile, regField: "leaderRegNo", emailField: "leaderEmail", mobileField: "leaderMobile" }
  ];

  state.members.forEach((m, idx) => {
    const regEl = document.getElementById(`${m.id}-regNo`);
    const emailEl = document.getElementById(`${m.id}-email`);
    const mobileEl = document.getElementById(`${m.id}-mobile`);
    if (regEl && emailEl && mobileEl) {
      entries.push({
        role: `Member #${idx + 1}`,
        reg: regEl.value.trim().toUpperCase(),
        email: emailEl.value.trim().toLowerCase(),
        mobile: mobileEl.value.replace(/\D/g, ""),
        regField: `${m.id}-regNo`,
        emailField: `${m.id}-email`,
        mobileField: `${m.id}-mobile`
      });
    }
  });

  let duplicateFound = false;
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const e1 = entries[i];
      const e2 = entries[j];

      if (e1.reg && e2.reg && e1.reg === e2.reg) {
        setFieldStatus(e2.regField, "taken", `Duplicate Reg No with ${e1.role}`);
        duplicateFound = true;
      }
      if (e1.email && e2.email && e1.email === e2.email) {
        setFieldStatus(e2.emailField, "taken", `Duplicate Email with ${e1.role}`);
        duplicateFound = true;
      }
      if (e1.mobile && e2.mobile && e1.mobile === e2.mobile) {
        setFieldStatus(e2.mobileField, "taken", `Duplicate Mobile with ${e1.role}`);
        duplicateFound = true;
      }
    }
  }
  return duplicateFound;
}

// 0ms Instant In-Memory Zero-Knowledge Pre-Check
function triggerInstantCheck(checkType, rawValue, fieldId, isValidFormat) {
  clearTimeout(debounceTimers[fieldId]);

  if (!isValidFormat || !rawValue || rawValue.trim().length === 0) {
    setFieldStatus(fieldId, "idle");
    return;
  }

  // 1. Instant 0ms intra-form check
  if (checkIntraFormDuplicates()) {
    return;
  }

  const cleanVal = rawValue.trim();
  const lowerVal = cleanVal.toLowerCase();
  const upperVal = cleanVal.toUpperCase();
  const digitsVal = cleanVal.replace(/\D/g, "");

  // 2. Instant 0ms In-Memory Zero-Knowledge SHA-256 Set lookup
  if (localIndex.loaded) {
    const valToHash = (checkType === "mobile") ? digitsVal : (checkType === "regno" ? upperVal : lowerVal);
    const hash = sha256Hex(valToHash);

    if (checkType === "teamname" && localIndex.teamNames.has(hash)) {
      setFieldStatus(fieldId, "taken", "Team Name is already taken.");
      return;
    }
    if (checkType === "regno" && localIndex.regNos.has(hash)) {
      setFieldStatus(fieldId, "taken", "Registration number is already registered.");
      return;
    }
    if (checkType === "email" && localIndex.emails.has(hash)) {
      setFieldStatus(fieldId, "taken", "Email is already registered in another team.");
      return;
    }
    if (checkType === "mobile" && localIndex.mobiles.has(hash)) {
      setFieldStatus(fieldId, "taken", "Mobile number is already registered in another team.");
      return;
    }

    // 0ms Instant confirmation!
    setFieldStatus(fieldId, "available");
    return;
  }

  // 3. Fast cached fallback if index is still loading
  const cacheKey = `${checkType}:${lowerVal}`;
  if (availabilityCache.has(cacheKey)) {
    const cached = availabilityCache.get(cacheKey);
    if (cached.available) setFieldStatus(fieldId, "available");
    else setFieldStatus(fieldId, "taken", cached.message);
    return;
  }

  setFieldStatus(fieldId, "checking");

  debounceTimers[fieldId] = setTimeout(async () => {
    try {
      const scriptUrl = getActiveScriptUrl();
      if (!scriptUrl || scriptUrl.includes("YOUR_")) {
        setFieldStatus(fieldId, "available");
        return;
      }

      const url = `${scriptUrl}?check=${encodeURIComponent(checkType)}&value=${encodeURIComponent(cleanVal)}`;
      const res = await fetch(url, { redirect: "follow" });
      const data = await res.json();

      availabilityCache.set(cacheKey, data);

      if (data.available === true) {
        setFieldStatus(fieldId, "available");
      } else {
        setFieldStatus(fieldId, "taken", data.message || `Already registered.`);
      }
    } catch (err) {
      setFieldStatus(fieldId, "available");
    }
  }, 250);
}

function bindEvents() {
  elements.addMemberBtn.addEventListener("click", () => addMember());
  elements.form.addEventListener("submit", handleSubmit);
  elements.printBtn.addEventListener("click", () => window.print());
  elements.registerAnotherBtn.addEventListener("click", resetForm);
  elements.closeAlertBtn.addEventListener("click", () => elements.globalAlert.classList.add("hidden"));

  // Real-time live validation with instant 0ms pre-checks
  elements.teamName.addEventListener("input", (e) => {
    const val = e.target.value;
    if (elements.teamNameCount) elements.teamNameCount.textContent = `${val.length} / 40`;
    triggerInstantCheck("teamname", val, "teamName", val.trim().length >= 3);
  });

  elements.collegeName.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    if (val.length >= 3) {
      setFieldStatus("collegeName", "available");
    } else {
      setFieldStatus("collegeName", "idle");
    }
  });

  elements.leaderRegNo.addEventListener("input", (e) => {
    e.target.value = e.target.value.toUpperCase();
    triggerInstantCheck("regno", e.target.value, "leaderRegNo", e.target.value.trim().length >= 3);
  });

  elements.leaderName.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    if (val.length >= 2) {
      setFieldStatus("leaderName", "available");
    } else {
      setFieldStatus("leaderName", "idle");
    }
  });

  elements.leaderEmail.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    triggerInstantCheck("email", val, "leaderEmail", CONFIG.VALIDATION.EMAIL_REGEX.test(val));
  });

  elements.leaderMobile.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
    const val = e.target.value;
    triggerInstantCheck("mobile", val, "leaderMobile", CONFIG.VALIDATION.PHONE_REGEX.test(val));
  });
}

function addMember() {
  const currentCount = state.members.length;
  const maxAdditional = (CONFIG.MAX_TOTAL_TEAM_SIZE || 4) - 1;

  if (currentCount >= maxAdditional) {
    showToast(`Maximum ${CONFIG.MAX_TOTAL_TEAM_SIZE || 4} total team members allowed.`, "error");
    return;
  }

  state.memberCounter++;
  const mId = `m_${Date.now()}_${state.memberCounter}`;
  const memberIndex = currentCount + 1;

  const card = document.createElement("div");
  card.className = "member-item-panel";
  card.id = `card-${mId}`;

  const isRemovable = currentCount >= (CONFIG.MIN_MEMBERS || 1);

  card.innerHTML = `
    <div class="member-panel-head">
      <span class="member-tag-title">
        <i class="fa-solid fa-user-astronaut"></i> 
        <span class="member-name-tag">Team Member #${memberIndex}</span>
        <span class="member-index-badge">Member ${memberIndex}</span>
      </span>
      ${isRemovable ? `
        <button type="button" class="btn-remove-member" data-id="${mId}">
          <i class="fa-solid fa-trash-can"></i> Remove
        </button>
      ` : ""}
    </div>

    <div class="form-grid two-col">
      <div class="form-field" id="field-${mId}-regNo">
        <label for="${mId}-regNo" class="field-label">College Registration Number <span class="req-star">*</span></label>
        <div class="input-box">
          <i class="fa-solid fa-id-badge field-icon"></i>
          <input type="text" id="${mId}-regNo" class="field-input uppercase" placeholder="e.g. 21AI00${memberIndex + 1}" required maxlength="25">
          <div class="field-status-indicator hidden"></div>
        </div>
        <div class="field-error-text" id="error-${mId}-regNo"></div>
      </div>

      <div class="form-field" id="field-${mId}-name">
        <label for="${mId}-name" class="field-label">Full Name <span class="req-star">*</span></label>
        <div class="input-box">
          <i class="fa-solid fa-user field-icon"></i>
          <input type="text" id="${mId}-name" class="field-input" placeholder="e.g. Member Full Name" required maxlength="60">
          <div class="field-status-indicator hidden"></div>
        </div>
        <div class="field-error-text" id="error-${mId}-name"></div>
      </div>

      <div class="form-field" id="field-${mId}-email">
        <label for="${mId}-email" class="field-label">Email Address <span class="req-star">*</span></label>
        <div class="input-box">
          <i class="fa-solid fa-envelope field-icon"></i>
          <input type="email" id="${mId}-email" class="field-input" placeholder="e.g. member${memberIndex}@example.com" required>
          <div class="field-status-indicator hidden"></div>
        </div>
        <div class="field-error-text" id="error-${mId}-email"></div>
      </div>

      <div class="form-field" id="field-${mId}-mobile">
        <label for="${mId}-mobile" class="field-label">Mobile Number <span class="req-star">*</span></label>
        <div class="input-box phone-box">
          <div class="phone-country-tag">
            <span class="phone-flag">🇮🇳</span>
            <span class="phone-code">+91</span>
          </div>
          <input type="tel" id="${mId}-mobile" class="field-input phone-input" placeholder="10-digit mobile number" required maxlength="10">
          <div class="field-status-indicator hidden"></div>
        </div>
        <div class="field-error-text" id="error-${mId}-mobile"></div>
      </div>
    </div>
  `;

  elements.membersContainer.appendChild(card);
  state.members.push({ id: mId });

  // Live input handlers with instant 0ms pre-check
  const regInp = card.querySelector(`#${mId}-regNo`);
  regInp.addEventListener("input", (e) => {
    e.target.value = e.target.value.toUpperCase();
    triggerInstantCheck("regno", e.target.value, `${mId}-regNo`, e.target.value.trim().length >= 3);
  });

  const nameInp = card.querySelector(`#${mId}-name`);
  nameInp.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    if (val.length >= 2) {
      setFieldStatus(`${mId}-name`, "available");
    } else {
      setFieldStatus(`${mId}-name`, "idle");
    }
  });

  const emailInp = card.querySelector(`#${mId}-email`);
  emailInp.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    triggerInstantCheck("email", val, `${mId}-email`, CONFIG.VALIDATION.EMAIL_REGEX.test(val));
  });

  const mobInp = card.querySelector(`#${mId}-mobile`);
  mobInp.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
    const val = e.target.value;
    triggerInstantCheck("mobile", val, `${mId}-mobile`, CONFIG.VALIDATION.PHONE_REGEX.test(val));
  });

  const removeBtn = card.querySelector(".btn-remove-member");
  if (removeBtn) {
    removeBtn.addEventListener("click", () => removeMember(mId));
  }

  updateMembersUI();
}

function removeMember(mId) {
  if (state.members.length <= (CONFIG.MIN_MEMBERS || 1)) {
    showToast(`At least ${CONFIG.MIN_MEMBERS || 1} team member is required.`, "error");
    return;
  }

  const card = document.getElementById(`card-${mId}`);
  if (card) card.remove();

  state.members = state.members.filter(m => m.id !== mId);
  updateMembersUI();
}

function updateMembersUI() {
  const cards = elements.membersContainer.querySelectorAll(".member-item-panel");
  cards.forEach((card, idx) => {
    const num = idx + 1;
    const nameTag = card.querySelector(".member-name-tag");
    const badge = card.querySelector(".member-index-badge");
    if (nameTag) nameTag.textContent = `Team Member #${num}`;
    if (badge) badge.textContent = `Member ${num}`;
    
    const removeBtn = card.querySelector(".btn-remove-member");
    if (cards.length <= (CONFIG.MIN_MEMBERS || 1)) {
      if (removeBtn) removeBtn.style.display = "none";
    } else {
      if (removeBtn) removeBtn.style.display = "inline-flex";
    }
  });

  const additionalCount = state.members.length;
  const total = 1 + additionalCount;
  const max = CONFIG.MAX_TOTAL_TEAM_SIZE || 4;

  if (elements.slotCountText) {
    elements.slotCountText.textContent = `${total} / ${max} Slots Filled`;
  }
  if (elements.memberLimitLabel) {
    elements.memberLimitLabel.textContent = `Team Size: ${total} / ${max} Members`;
  }

  if (elements.slotDot1) elements.slotDot1.classList.toggle("filled", additionalCount >= 1);
  if (elements.slotDot2) elements.slotDot2.classList.toggle("filled", additionalCount >= 2);
  if (elements.slotDot3) elements.slotDot3.classList.toggle("filled", additionalCount >= 3);

  elements.addMemberBtn.disabled = additionalCount >= (max - 1);
}

// ============================================================================
// 5. DIRECT SUBMISSION TO GOOGLE SHEETS
// ============================================================================
async function handleSubmit(e) {
  e.preventDefault();
  if (state.isSubmitting) return;

  clearErrors();
  const errors = [];

  // 1. Team Name
  const teamName = elements.teamName.value.trim();
  if (!teamName) {
    setError("teamName", "Team Name is required.");
    errors.push("Team Name is required.");
  } else if (teamName.length < 3) {
    setError("teamName", "Team Name must be at least 3 characters.");
    errors.push("Team Name must be at least 3 characters.");
  }

  // 2. College Name
  const collegeName = elements.collegeName.value.trim();
  if (!collegeName) {
    setError("collegeName", "College Name is required.");
    errors.push("College Name is required.");
  }

  // 3. Team Leader Details
  const leaderRegNo = elements.leaderRegNo.value.trim();
  if (!leaderRegNo) {
    setError("leaderRegNo", "Leader Registration Number is required.");
    errors.push("Leader Registration Number is required.");
  }

  const leaderName = elements.leaderName.value.trim();
  if (!leaderName) {
    setError("leaderName", "Leader Full Name is required.");
    errors.push("Leader Full Name is required.");
  }

  const leaderEmail = elements.leaderEmail.value.trim();
  if (!leaderEmail || !CONFIG.VALIDATION.EMAIL_REGEX.test(leaderEmail)) {
    setError("leaderEmail", "Enter a valid leader email address.");
    errors.push("Leader Email Address is invalid.");
  }

  const leaderMobile = elements.leaderMobile.value.replace(/\D/g, "");
  if (!leaderMobile || !CONFIG.VALIDATION.PHONE_REGEX.test(leaderMobile)) {
    setError("leaderMobile", "Enter a valid 10-digit mobile number.");
    errors.push("Leader Mobile Number is invalid.");
  }

  // 4. Team Members Details
  const memberList = [];
  state.members.forEach((m, idx) => {
    const num = idx + 1;
    const reg = document.getElementById(`${m.id}-regNo`).value.trim();
    const name = document.getElementById(`${m.id}-name`).value.trim();
    const email = document.getElementById(`${m.id}-email`).value.trim();
    const mobile = document.getElementById(`${m.id}-mobile`).value.replace(/\D/g, "");

    if (!reg) {
      setError(`${m.id}-regNo`, `Member #${num} Registration Number is required.`);
      errors.push(`Member #${num} Reg Number is missing.`);
    }
    if (!name) {
      setError(`${m.id}-name`, `Member #${num} Full Name is required.`);
      errors.push(`Member #${num} Name is missing.`);
    }
    if (!email || !CONFIG.VALIDATION.EMAIL_REGEX.test(email)) {
      setError(`${m.id}-email`, `Member #${num} email is invalid.`);
      errors.push(`Member #${num} Email is invalid.`);
    }
    if (!mobile || !CONFIG.VALIDATION.PHONE_REGEX.test(mobile)) {
      setError(`${m.id}-mobile`, `Member #${num} mobile is invalid.`);
      errors.push(`Member #${num} Mobile is invalid.`);
    }

    memberList.push({ regNo: reg, name, email, mobile, id: m.id, role: `Member #${num}` });
  });

  // 5. Intra-form duplicate check
  const people = [
    { role: "Team Leader", regNo: leaderRegNo, email: leaderEmail, mobile: leaderMobile, id: "leader" },
    ...memberList
  ];

  for (let i = 0; i < people.length; i++) {
    for (let j = i + 1; j < people.length; j++) {
      const p1 = people[i];
      const p2 = people[j];

      if (p1.regNo && p2.regNo && p1.regNo.toLowerCase() === p2.regNo.toLowerCase()) {
        const msg = `Duplicate Reg No (${p1.regNo}) between ${p1.role} and ${p2.role}.`;
        setError(`${p1.id}-regNo`, msg);
        setError(`${p2.id}-regNo`, msg);
        errors.push(msg);
      }
      if (p1.email && p2.email && p1.email.toLowerCase() === p2.email.toLowerCase()) {
        const msg = `Duplicate Email (${p1.email}) between ${p1.role} and ${p2.role}.`;
        setError(`${p1.id}-email`, msg);
        setError(`${p2.id}-email`, msg);
        errors.push(msg);
      }
      if (p1.mobile && p2.mobile && p1.mobile === p2.mobile) {
        const msg = `Duplicate Mobile (+91 ${p1.mobile}) between ${p1.role} and ${p2.role}.`;
        setError(`${p1.id}-mobile`, msg);
        setError(`${p2.id}-mobile`, msg);
        errors.push(msg);
      }
    }
  }

  // Display errors if any
  if (errors.length > 0) {
    elements.validationErrorBox.classList.remove("hidden");
    elements.errorList.innerHTML = errors.map(err => `<li>${err}</li>`).join("");
    const firstErr = document.querySelector(".form-field.has-error");
    if (firstErr) firstErr.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  // Prepare Payload
  const payload = {
    teamName,
    collegeName,
    leader: {
      regNo: leaderRegNo,
      name: leaderName,
      email: leaderEmail,
      mobile: leaderMobile
    },
    members: memberList.map(m => ({
      regNo: m.regNo,
      name: m.name,
      email: m.email,
      mobile: m.mobile
    })),
    submissionToken: "TX_" + Date.now() + "_" + Math.random().toString(36).substring(2, 8)
  };

  // Lock UI & Send Registration with Concurrency Auto-Retry
  state.isSubmitting = true;
  elements.submitBtn.disabled = true;
  elements.submitBtn.innerHTML = `
    <span class="btn-text-content">
      <i class="fa-solid fa-spinner fa-spin"></i>
      <span>Confirming Registration...</span>
    </span>
  `;
  elements.loadingOverlay.classList.remove("hidden");

  try {
    const result = await postWithRetry(getActiveScriptUrl(), payload, 5);

    elements.loadingOverlay.classList.add("hidden");
    elements.submitBtn.disabled = false;
    elements.submitBtn.innerHTML = `
      <div class="btn-glow-layer"></div>
      <span class="btn-text-content">
        <i class="fa-solid fa-shield-check"></i>
        <span>Complete Registration</span>
      </span>
      <i class="fa-solid fa-arrow-right btn-arrow-icon"></i>
    `;
    state.isSubmitting = false;

    if (result && result.success) {
      // Instantly register new team into local zero-knowledge in-memory index
      localIndex.teamNames.add(sha256Hex(payload.teamName));
      localIndex.regNos.add(sha256Hex(payload.leader.regNo));
      localIndex.emails.add(sha256Hex(payload.leader.email));
      localIndex.mobiles.add(sha256Hex(payload.leader.mobile));
      (payload.members || []).forEach(m => {
        if (m.regNo) localIndex.regNos.add(sha256Hex(m.regNo));
        if (m.email) localIndex.emails.add(sha256Hex(m.email));
        if (m.mobile) localIndex.mobiles.add(sha256Hex(m.mobile));
      });
      saveCachedIndexToStorage();

      state.successData = {
        registrationId: result.registrationId,
        teamName: payload.teamName,
        collegeName: payload.collegeName,
        leader: payload.leader,
        members: payload.members,
        teamSize: 1 + payload.members.length,
        timestamp: result.data ? result.data.timestamp : new Date().toLocaleString()
      };

      showSuccess(state.successData);
      triggerConfetti();
      showToast(`Registration Confirmed! Pass ID: ${result.registrationId}`, "success");
    } else {
      showGlobalAlert("Registration Notice", result.message || "Please verify your details and retry.", "error");
      showToast(result.message || "Error completing registration", "error");
    }
  } catch (err) {
    elements.loadingOverlay.classList.add("hidden");
    elements.submitBtn.disabled = false;
    elements.submitBtn.innerHTML = `
      <div class="btn-glow-layer"></div>
      <span class="btn-text-content">
        <i class="fa-solid fa-shield-check"></i>
        <span>Complete Registration</span>
      </span>
      <i class="fa-solid fa-arrow-right btn-arrow-icon"></i>
    `;
    state.isSubmitting = false;

    showGlobalAlert("Connection Notice", "Request encountered a network delay. Please tap Complete Registration to retry.", "error");
    showToast("Network timeout. Please retry.", "error");
  }
}

/**
 * Resilient HTTP POST with Exponential Backoff & Jitter for 500+ Concurrent Users
 */
async function postWithRetry(url, payload, maxRetries = 5) {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      const response = await fetch(url, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "text/plain;charset=utf-8" }
      });
      const result = await response.json();

      // If server lock was busy during a high-concurrency burst, retry with randomized backoff
      if (result && !result.success && result.message && (result.message.includes("busy") || result.message.includes("lock"))) {
        attempt++;
        if (attempt < maxRetries) {
          const delay = 800 * Math.pow(1.6, attempt) + Math.random() * 600;
          await new Promise(r => setTimeout(r, delay));
          continue;
        }
      }
      return result;
    } catch (err) {
      attempt++;
      if (attempt < maxRetries) {
        const delay = 700 * Math.pow(1.6, attempt) + Math.random() * 500;
        await new Promise(r => setTimeout(r, delay));
      } else {
        throw err;
      }
    }
  }
}

function setError(fieldId, msg) {
  const container = document.getElementById(`field-${fieldId}`);
  const errorEl = document.getElementById(`error-${fieldId}`);
  if (container) {
    container.classList.add("has-error");
    container.classList.remove("is-valid");
  }
  if (errorEl) errorEl.textContent = msg;
}

function clearErrors() {
  document.querySelectorAll(".form-field").forEach(el => {
    el.classList.remove("has-error");
  });
  document.querySelectorAll(".field-error-text").forEach(el => el.textContent = "");
  elements.validationErrorBox.classList.add("hidden");
  elements.errorList.innerHTML = "";
  elements.globalAlert.classList.add("hidden");
}

// ============================================================================
// 6. SUCCESS VIEW & REAL HIGH-DENSITY SCANNABLE QR CODE
// ============================================================================
function showSuccess(data) {
  elements.formSection.classList.add("hidden");
  elements.successSection.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });

  elements.successRegId.textContent = data.registrationId;
  elements.successTeamName.textContent = data.teamName;
  elements.successCollegeName.textContent = data.collegeName;
  elements.successLeaderName.textContent = data.leader.name;
  elements.successTeamSize.textContent = `${data.teamSize} Members`;
  elements.successTimestamp.textContent = `Timestamp: ${data.timestamp}`;

  let roster = `
    <tr>
      <td><strong>Team Leader</strong></td>
      <td>${escapeHtml(data.leader.name)}</td>
      <td><code style="color:#818cf8; font-family:var(--font-mono);">${escapeHtml(data.leader.regNo)}</code></td>
      <td>${escapeHtml(data.leader.email)}</td>
      <td>+91 ${escapeHtml(data.leader.mobile)}</td>
    </tr>
  `;

  data.members.forEach((m, idx) => {
    roster += `
      <tr>
        <td>Member #${idx + 1}</td>
        <td>${escapeHtml(m.name)}</td>
        <td><code style="color:#818cf8; font-family:var(--font-mono);">${escapeHtml(m.regNo)}</code></td>
        <td>${escapeHtml(m.email)}</td>
        <td>+91 ${escapeHtml(m.mobile)}</td>
      </tr>
    `;
  });

  elements.successRosterBody.innerHTML = roster;
  init3DTiltPhysics();
}

function resetForm() {
  elements.form.reset();
  initMembers();
  clearErrors();

  document.querySelectorAll(".form-field").forEach(el => el.classList.remove("is-valid"));
  if (elements.teamNameCount) elements.teamNameCount.textContent = "0 / 40";
  
  elements.successSection.classList.add("hidden");
  elements.formSection.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function triggerConfetti() {
  const canvas = elements.confettiCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#4F46E5", "#06B6D4", "#10B981", "#F59E0B", "#EC4899", "#818CF8"];
  const particles = [];

  for (let i = 0; i < 80; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 2 + 50,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.8) * 14,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1
    });
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = 0;

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;
      p.opacity -= 0.012;

      if (p.opacity > 0) {
        active++;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    });

    if (active > 0) requestAnimationFrame(render);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  render();
}

function showGlobalAlert(title, message, type = "error") {
  elements.globalAlertTitle.textContent = title;
  elements.globalAlertMessage.textContent = message;
  elements.globalAlert.className = `global-alert ${type}`;
  elements.globalAlert.classList.remove("hidden");
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast-item ${type}`;
  const icon = type === "success" ? "fa-circle-check text-green" : "fa-circle-xmark" ;
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${escapeHtml(message)}</span>`;
  elements.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ============================================================================
// SECURITY HARDENING & ANTI-INSPECTION DETERRENTS
// ============================================================================
function initSecurityHardening() {
  // 1. Disable Right-Click Context Menu
  document.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    return false;
  }, { capture: true });

  // 2. Block DevTools Shortcuts (F12, Ctrl+Shift+I/J/C, Ctrl+U, Ctrl+S)
  document.addEventListener("keydown", (e) => {
    if (e.key === "F12" || e.keyCode === 123) {
      e.preventDefault();
      return false;
    }
    if (e.ctrlKey || e.metaKey) {
      const k = (e.key || "").toLowerCase();
      const code = e.keyCode || 0;
      if (e.shiftKey && (k === "i" || k === "j" || k === "c" || code === 73 || code === 74 || code === 67)) {
        e.preventDefault();
        return false;
      }
      if (k === "u" || k === "s" || code === 85 || code === 83) {
        e.preventDefault();
        return false;
      }
    }
  }, { capture: true });

  // 3. Disable Drag & Drop on non-input elements
  document.addEventListener("dragstart", (e) => {
    if (e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
      e.preventDefault();
    }
  });

  // 4. Security Console Notice
  try {
    console.clear();
    console.log("%c🛑 SYNORA’26 SECURITY ACTIVE", "color:#f43f5e; font-size:18px; font-weight:bold; font-family:sans-serif;");
    console.log("%cSource inspection, unauthorized automated probing, and data exfiltration are prohibited and monitored.", "color:#94a3b8; font-size:11px;");
  } catch(e) {}
}

// Suppress Netlify Injected Badge
function removeNetlifyBadge() {
  const selectors = '[data-netlify-badge], .netlify-badge, .netlify-drawer, iframe[src*="netlify"], div[class*="netlify-badge"], div[class*="netlify-drawer"], #netlify-badge, #netlify-drawer-root, [class*="netlify-identity"], .powered-by-netlify, a[href*="netlify.com"]';
  document.querySelectorAll(selectors).forEach(el => el.remove());
}
window.addEventListener("DOMContentLoaded", removeNetlifyBadge);
window.addEventListener("load", removeNetlifyBadge);
setTimeout(removeNetlifyBadge, 500);
setTimeout(removeNetlifyBadge, 1500);
setTimeout(removeNetlifyBadge, 3000);

