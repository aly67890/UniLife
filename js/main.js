/* ==========================================================================
   UniLife Companion - Shared Core Script (Theme, Nav, Reveal, Toasts)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initBackground();
  initTheme();
  initMobileMenu();
  initScrollReveal();
  initDashboardPreview();
});

/* ---------- Persistent Dark / Light Mode ---------- */
function initTheme() {
  const savedTheme = localStorage.getItem("unilife_theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);

  const toggleBtn = document.getElementById("themeToggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("unilife_theme", next);
      updateThemeIcon(next);
    });
  }
}

function updateThemeIcon(theme) {
  const toggleBtn = document.getElementById("themeToggle");
  if (!toggleBtn) return;
  toggleBtn.textContent = theme === "dark" ? "☀️" : "🌙";
  toggleBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
}

/* ---------- Responsive Mobile Menu ---------- */
function initMobileMenu() {
  const menuBtn = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (!menuBtn || !navLinks) return;

  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}

/* ---------- Scroll Reveal Animations ---------- */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ---------- Reusable Toast Notification ---------- */
function showToast(message, type = "primary") {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(20px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* ---------- Live Home Dashboard Summary ---------- */
function initDashboardPreview() {
  const gpaEl = document.getElementById("dashGpa");
  const attEl = document.getElementById("dashAttendance");
  const budEl = document.getElementById("dashBudget");
  const evtEl = document.getElementById("dashEvents");

  if (!gpaEl && !attEl && !budEl && !evtEl) return;

  // Academics summary
  const subjects = JSON.parse(localStorage.getItem("unilife_subjects") || "[]");
  if (gpaEl) {
    if (subjects.length > 0) {
      let totalPts = 0, totalCr = 0;
      subjects.forEach((s) => {
        totalPts += s.gp * s.credits;
        totalCr += s.credits;
      });
      gpaEl.textContent = totalCr > 0 ? (totalPts / totalCr).toFixed(2) : "0.00";
    } else {
      gpaEl.textContent = "3.65";
    }
  }

  // Attendance summary
  const attList = JSON.parse(localStorage.getItem("unilife_attendance") || "[]");
  if (attEl) {
    if (attList.length > 0) {
      let attended = 0, total = 0;
      attList.forEach((a) => {
        attended += a.attended;
        total += a.total;
      });
      attEl.textContent = total > 0 ? `${((attended / total) * 100).toFixed(1)}%` : "0%";
    } else {
      attEl.textContent = "84.0%";
    }
  }

  // Budget summary
  const budgetLimit = parseFloat(localStorage.getItem("unilife_budget_limit") || "25000");
  const expenses = JSON.parse(localStorage.getItem("unilife_expenses") || "[]");
  if (budEl) {
    const spent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const rem = budgetLimit - spent;
    budEl.textContent = `Rs. ${rem.toLocaleString()}`;
  }

  // Events summary
  const customEvents = JSON.parse(localStorage.getItem("unilife_custom_events") || "[]");
  if (evtEl) {
    evtEl.textContent = `${6 + customEvents.length}`;
  }
}

/* ---------- Animated Background ---------- */
function initBackground() {
  if (document.querySelector(".bg-animated")) return;

  const wrap = document.createElement("div");
  wrap.className = "bg-animated";
  wrap.setAttribute("aria-hidden", "true");
  wrap.innerHTML =
    '<span class="bg-orb orb-1"></span>' +
    '<span class="bg-orb orb-2"></span>' +
    '<span class="bg-orb orb-3"></span>' +
    '<canvas class="bg-canvas"></canvas>';
  document.body.prepend(wrap);

  const canvas = wrap.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, particles = [], rafId = null;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(20, Math.min(70, Math.floor((w * h) / 22000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.8
    }));
  }

  function dotColor() {
    return document.documentElement.getAttribute("data-theme") === "dark"
      ? "148, 180, 255"
      : "37, 99, 235";
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const rgb = dotColor();
    const maxDist = 130;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!reduceMotion) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, 0.45)`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x, dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${rgb}, ${0.16 * (1 - dist / maxDist)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    if (!reduceMotion) rafId = requestAnimationFrame(draw);
  }

  resize();
  draw();
  window.addEventListener("resize", resize);

  // Pause when the tab is hidden to save battery
  document.addEventListener("visibilitychange", () => {
    if (reduceMotion) return;
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      rafId = requestAnimationFrame(draw);
    }
  });
}
