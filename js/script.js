/* =========================================================
   Shreoshe Birthday – Script (Vanilla JS)
   ========================================================= */

/* ★★★ CHANGE THE PASSWORD HERE (not case-sensitive) ★★★ */
const UNLOCK_PASSWORD = "Happy Birthday Didi";  // <-- change this to your own password
/* ★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★ */

const MUSIC_VOLUME = 0.35;          // soft & comfortable (0 – 1)
const UNLOCK_FLAG  = "shreoshe-unlocked";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);

/* ---------- Floating hearts & sparkles ---------- */
function startParticles({ interval = 900, max = 22 } = {}) {
  const layer = $(".particles");
  if (!layer || reduceMotion) return;
  const symbols = ["♡", "♥", "✦", "✧"];
  const spawn = (extra = "") => {
    if (document.hidden || layer.childElementCount > max) return;
    const p = document.createElement("span");
    const sym = symbols[Math.floor(Math.random() * symbols.length)];
    p.className = `particle ${sym === "♡" || sym === "♥" ? "heart-p" : "spark"} ${extra}`;
    p.textContent = sym;
    p.style.left = Math.random() * 100 + "%";
    p.style.fontSize = 10 + Math.random() * 18 + "px";
    p.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
    p.style.setProperty("--rot", (Math.random() * 120 - 60) + "deg");
    p.style.animationDuration = 8 + Math.random() * 8 + "s";
    layer.appendChild(p);
    p.addEventListener("animationend", () => p.remove());
  };
  setInterval(spawn, interval);
  window.__spawnParticle = spawn;
}

/* ---------- PAGE 1: locked door ---------- */
function initLockPage() {
  const form = $("#unlockForm"), input = $("#password"), err = $("#formError"),
        door = $("#door"), btn = $("#unlockBtn");
  if (!form) return;
  let unlocked = false;

  const showError = (msg) => {
    err.textContent = msg;
    err.classList.add("show");
    door.classList.remove("shake");
    void door.offsetWidth;                       // restart animation
    door.classList.add("shake");
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (unlocked) return;
    const value = input.value.trim().toLowerCase();
    if (!value) return showError("Please enter the password to open the door.");
    if (value !== String(UNLOCK_PASSWORD).trim().toLowerCase()) {
      input.select();
      return showError("That isn't the right password. Please try again.");
    }
    unlocked = true;
    err.classList.remove("show");
    btn.disabled = input.disabled = true;
    try { sessionStorage.setItem(UNLOCK_FLAG, "1"); } catch (_) {}
    door.classList.add("open");
    setTimeout(() => document.body.classList.add("leaving"), 900);
    setTimeout(() => { window.location.href = "birthday.html"; }, reduceMotion ? 100 : 2100);
  });
  input.addEventListener("input", () => err.classList.remove("show"));
}

/* ---------- PAGE 2: music ---------- */
function initMusic() {
  const audio = $("#bgMusic"), btn = $("#musicBtn"), toast = $("#toast");
  if (!audio || !btn) return;
  audio.volume = MUSIC_VOLUME;
  let userPaused = false, toastTimer;

  const say = (msg) => {
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 3800);
  };
  const setUI = (on) => {
    btn.classList.toggle("playing", on);
    btn.setAttribute("aria-pressed", on);
    btn.setAttribute("aria-label", on ? "Pause music" : "Play music");
    if (on) btn.classList.remove("nudge");
  };
  const play = async () => {
    try { await audio.play(); setUI(true); return true; }
    catch (_) { setUI(false); return false; }
  };

  audio.addEventListener("error", () => { setUI(false); say("Music file not found. Add audio/birthday-music.mp3"); });
  audio.addEventListener("pause", () => setUI(false));
  audio.addEventListener("playing", () => setUI(true));

  btn.addEventListener("click", async () => {
    if (audio.paused) { userPaused = false; if (!(await play())) say("Couldn't play the music. Check audio/birthday-music.mp3"); }
    else { userPaused = true; audio.pause(); }
  });

  // Try to start right away (works if the browser allows it after the unlock click)
  play().then((ok) => {
    if (ok) return;
    btn.classList.add("nudge");                 // gently point to the button
    // Otherwise start on the very first tap/key press
    const arm = ["pointerdown", "keydown", "touchend"];
    const once = async () => {
      arm.forEach((t) => document.removeEventListener(t, once));
      if (!userPaused && audio.paused) await play();
    };
    arm.forEach((t) => document.addEventListener(t, once, { passive: true }));
  });
}

/* ---------- PAGE 2: scroll reveal, smooth scroll, hearts ---------- */
function initBirthdayPage() {
  // Gate: only reachable after unlocking (remove this block if you want direct access)
  let ok = false;
  try { ok = sessionStorage.getItem(UNLOCK_FLAG) === "1"; } catch (_) { ok = true; }
  if (!ok) { window.location.replace("index.html"); return; }

  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    items.forEach((el) => io.observe(el));
  } else items.forEach((el) => el.classList.add("in"));

  // Smooth in-page anchors
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const t = document.querySelector(a.getAttribute("href"));
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); }
  }));

  // Photo fallback: show a soft placeholder if an image is missing
  document.querySelectorAll(".frame-img img").forEach((img) => {
    const mark = () => img.parentElement.classList.add("is-empty");
    if (img.complete && img.naturalWidth === 0) mark();
    img.addEventListener("error", mark);
  });

  // Heart shower button
  const btn = $("#confettiBtn");
  if (btn) btn.addEventListener("click", () => {
    const layer = $(".particles");
    if (reduceMotion) return;
    for (let i = 0; i < 28; i++) setTimeout(() => {
      const p = document.createElement("span");
      p.className = "particle burst " + (i % 3 ? "heart-p" : "spark");
      p.textContent = i % 3 ? "♥" : "✦";
      p.style.left = Math.random() * 100 + "%";
      p.style.fontSize = 14 + Math.random() * 20 + "px";
      p.style.setProperty("--dx", (Math.random() * 100 - 50) + "px");
      p.style.animationDuration = 2.6 + Math.random() * 2 + "s";
      layer.appendChild(p);
      p.addEventListener("animationend", () => p.remove());
    }, i * 70);
  });

  initMusic();
}

document.addEventListener("DOMContentLoaded", () => {
  startParticles();
  const page = document.body.dataset.page;
  if (page === "lock") initLockPage();
  if (page === "birthday") initBirthdayPage();
});
