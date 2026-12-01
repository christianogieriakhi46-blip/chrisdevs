// Fade-in on scroll
const items = document.querySelectorAll(".rv");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  items.forEach((el) => io.observe(el));
} else {
  items.forEach((el) => el.classList.add("in"));
}

// Soft glow that follows the mouse in the hero
const hero = document.querySelector(".hero");
if (hero) {
  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", e.clientX - r.left + "px");
    hero.style.setProperty("--my", e.clientY - r.top + "px");
  });
}

// Random background for the hero and page headers.
// To use your own photos: put them in images/backgrounds/ and add their names to this list.
const BACKGROUNDS = ["bg-1", "bg-2", "bg-3", "bg-4", "bg-5", "bg-6", "bg-7"].map((n) => `images/backgrounds/${n}.jpg`);
const rbg = document.querySelectorAll(".rbg");
if (rbg.length) {
  let last = null;
  try { last = localStorage.getItem("lastbg"); } catch (e) {}
  const pool = BACKGROUNDS.filter((b) => b !== last);          // never the same image twice in a row
  const pick = pool[Math.floor(Math.random() * pool.length)] || BACKGROUNDS[0];
  try { localStorage.setItem("lastbg", pick); } catch (e) {}
  const url = new URL(pick, document.baseURI).href;
  rbg.forEach((el) => el.style.setProperty("--bgimg", `url("${url}")`));
}

// Intro animation (every load and reload, not when moving between pages): counts to 100, then the screen splits open
const intro = document.querySelector(".intro");
if (intro && document.documentElement.classList.contains("intro-on")) {
  const root = document.documentElement;
  const num = document.getElementById("ic");
  const bar = intro.querySelector(".intro-bar");
  let ended = false;
  const open = () => {
    if (ended) return;
    ended = true;
    num.textContent = 100;
    bar.style.transform = "scaleX(1)";
    intro.classList.add("done");
    setTimeout(() => { intro.classList.add("out"); root.classList.add("intro-go"); }, 350);
    setTimeout(() => {
      root.classList.remove("intro-on");
    }, 1400);
  };
  const start = performance.now(), duration = 1800;
  const tick = (now) => {
    if (ended) return;
    const t = Math.min((now - start) / duration, 1);
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    num.textContent = Math.round(eased * 100);
    bar.style.transform = `scaleX(${eased})`;
    t < 1 ? requestAnimationFrame(tick) : open();
  };
  requestAnimationFrame(tick);
  intro.addEventListener("click", open);   // tap to skip
}

// Corner photos drift a little as you scroll
const corners = document.querySelectorAll(".corner");
if (corners.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let ticking = false;
  const move = () => {
    const vh = innerHeight;
    corners.forEach((c) => {
      const r = c.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      c.style.setProperty("--py", ((r.top + r.height / 2 - vh / 2) * -0.07).toFixed(1) + "px");
    });
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(move); } }, { passive: true });
  move();
}

// Contact form: the two buttons are real links. They update as you type so WhatsApp / your email app opens with the message already written
const cf = document.getElementById("cf");
if (cf) {
  const WA = "2348073709814", MAIL = "christianogieriakhi46@gmail.com";
  const wa = document.getElementById("send-wa"), mail = document.getElementById("send-mail"), note = document.getElementById("cf-note");
  const val = (id) => document.getElementById(id).value.trim();
  const update = () => {
    const name = val("cf-name"), email = val("cf-email"), msg = val("cf-msg");
    const text = `Hi Chris, I'm ${name || "(name)"}${email ? " (" + email + ")" : ""}.\n\n${msg}`;
    wa.href = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
    mail.href = `mailto:${MAIL}?subject=${encodeURIComponent("Project enquiry" + (name ? " from " + name : ""))}&body=${encodeURIComponent(text)}`;
  };
  const ready = () => cf.checkValidity();
  [wa, mail].forEach((a) => a.addEventListener("click", (e) => {
    if (!ready()) { e.preventDefault(); cf.reportValidity(); note.textContent = "Fill in your name, email and message first."; return; }
    note.textContent = a === wa ? "Opening WhatsApp. Just press send there." : "Opening your email app. If nothing opens, write to the address on the right.";
  }));
  cf.addEventListener("input", update);
  cf.addEventListener("submit", (e) => e.preventDefault());
  update();
}
