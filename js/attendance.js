/* ==========================================================================
   UniLife Companion - Attendance Tracker & Eligibility Advisor Logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("attendanceForm");
  const tableBody = document.getElementById("attendanceTableBody");
  const thresholdInput = document.getElementById("minThreshold");
  const clearBtn = document.getElementById("clearAttBtn");
  const loadSampleBtn = document.getElementById("loadSampleAttBtn");

  let threshold = parseFloat(localStorage.getItem("unilife_att_threshold") || "75");
  thresholdInput.value = threshold;

  let courses = JSON.parse(localStorage.getItem("unilife_attendance") || "null");
  if (!courses) {
    courses = [
      { id: Date.now() + 1, name: "Introduction to Computing", attended: 20, total: 22 },
      { id: Date.now() + 2, name: "Programming Fundamentals", attended: 19, total: 24 },
      { id: Date.now() + 3, name: "Applied Physics", attended: 13, total: 20 }
    ];
    saveCourses();
  }

  function saveCourses() {
    localStorage.setItem("unilife_attendance", JSON.stringify(courses));
  }

  function getAdvisorText(attended, total, reqPct) {
    const req = reqPct / 100;
    const currentPct = total > 0 ? (attended / total) * 100 : 0;

    if (total === 0) return "No classes conducted yet.";
    if (currentPct >= reqPct) {
      // Max classes can miss: attended / (total + x) >= req  => x <= (attended / req) - total
      const canMiss = Math.floor(attended / req - total);
      return canMiss > 0
        ? `Can safely miss <strong>${canMiss}</strong> next class${canMiss > 1 ? "es" : ""}`
        : "On the edge — don't miss next class";
    } else {
      // Classes needed consecutively: (attended + x) / (total + x) >= req
      // x >= (req * total - attended) / (1 - req)
      const needed = Math.ceil((req * total - attended) / (1 - req));
      return `Must attend <strong>${needed}</strong> consecutive class${needed > 1 ? "es" : ""}`;
    }
  }

  function render() {
    tableBody.innerHTML = "";
    let sumAttended = 0;
    let sumTotal = 0;
    let eligible = 0;

    if (courses.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-light); padding:24px;">No courses added yet. Add a course above to start tracking!</td></tr>`;
    } else {
      courses.forEach((c) => {
        sumAttended += c.attended;
        sumTotal += c.total;
        const pct = c.total > 0 ? (c.attended / c.total) * 100 : 0;
        if (pct >= threshold) eligible++;

        const isSafe = pct >= threshold;
        const isBorderline = pct >= threshold - 5 && pct < threshold;
        const badgeClass = isSafe ? "badge-success" : isBorderline ? "badge-warning" : "badge-danger";
        const statusLabel = isSafe ? "Eligible" : isBorderline ? "Borderline" : "Shortage";
        const barClass = isSafe ? "success" : isBorderline ? "warning" : "danger";

        const tr = document.createElement("tr");
        tr.className = "animate-fade-up";
        tr.innerHTML = `
          <td><strong>${escapeHtml(c.name)}</strong></td>
          <td>${c.attended} / ${c.total}</td>
          <td style="min-width:130px;">
            <div style="display:flex; justify-content:space-between; font-size:0.84rem; font-weight:700; margin-bottom:4px;">
              <span>${pct.toFixed(1)}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${barClass}" style="width:${Math.min(pct, 100)}%;"></div>
            </div>
          </td>
          <td><span class="badge ${badgeClass}">${statusLabel}</span></td>
          <td style="font-size:0.86rem; color:var(--text-muted);">${getAdvisorText(c.attended, c.total, threshold)}</td>
          <td>
            <div style="display:flex; gap:6px;">
              <button class="btn btn-success btn-sm" data-action="present" data-id="${c.id}">+ Present</button>
              <button class="btn btn-secondary btn-sm" data-action="absent" data-id="${c.id}">+ Absent</button>
            </div>
          </td>
          <td><button class="btn btn-danger btn-sm" data-action="delete" data-id="${c.id}">✕</button></td>
        `;
        tableBody.appendChild(tr);
      });
    }

    const overallPct = sumTotal > 0 ? (sumAttended / sumTotal) * 100 : 0;
    document.getElementById("overallAttPct").textContent = `${overallPct.toFixed(1)}%`;
    document.getElementById("totalAttended").textContent = sumAttended;
    document.getElementById("totalConductedSub").textContent = `Out of ${sumTotal} conducted`;
    document.getElementById("eligibleCount").textContent = `${eligible} / ${courses.length}`;

    const bar = document.getElementById("overallAttBar");
    bar.style.width = `${Math.min(overallPct, 100)}%`;
    bar.className = `progress-fill ${overallPct >= threshold ? "success" : overallPct >= threshold - 5 ? "warning" : "danger"}`;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("attCourseName");
    const attInput = document.getElementById("attAttended");
    const totInput = document.getElementById("attTotal");
    const courseErr = document.getElementById("attCourseErr");
    const countErr = document.getElementById("attCountErr");

    const name = nameInput.value.trim();
    const attended = parseInt(attInput.value, 10);
    const total = parseInt(totInput.value, 10);
    let valid = true;

    if (!name) {
      nameInput.classList.add("input-error", "shake");
      courseErr.classList.add("show");
      valid = false;
    } else {
      nameInput.classList.remove("input-error", "shake");
      courseErr.classList.remove("show");
    }

    if (isNaN(attended) || isNaN(total) || attended < 0 || total < 1 || attended > total) {
      totInput.classList.add("input-error", "shake");
      countErr.classList.add("show");
      valid = false;
    } else {
      totInput.classList.remove("input-error", "shake");
      countErr.classList.remove("show");
    }

    if (!valid) return;

    courses.push({ id: Date.now(), name, attended, total });
    saveCourses();
    render();
    form.reset();
    showToast(`Added "${name}" to attendance tracker.`, "success");
  });

  tableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = Number(btn.getAttribute("data-id"));
    const action = btn.getAttribute("data-action");

    if (action === "present") {
      const c = courses.find((item) => item.id === id);
      if (c) {
        c.attended += 1;
        c.total += 1;
        saveCourses();
        render();
        showToast(`Marked Present for ${c.name}`, "success");
      }
    } else if (action === "absent") {
      const c = courses.find((item) => item.id === id);
      if (c) {
        c.total += 1;
        saveCourses();
        render();
        showToast(`Marked Absent for ${c.name}`, "primary");
      }
    } else if (action === "delete") {
      courses = courses.filter((item) => item.id !== id);
      saveCourses();
      render();
      showToast("Course removed.", "danger");
    }
  });

  thresholdInput.addEventListener("input", () => {
    const val = parseFloat(thresholdInput.value);
    if (!isNaN(val) && val >= 50 && val <= 95) {
      threshold = val;
      localStorage.setItem("unilife_att_threshold", threshold);
      render();
    }
  });

  clearBtn.addEventListener("click", () => {
    courses = [];
    saveCourses();
    render();
    showToast("Attendance records cleared.", "danger");
  });

  loadSampleBtn.addEventListener("click", () => {
    courses = [
      { id: Date.now() + 1, name: "Introduction to Computing", attended: 20, total: 22 },
      { id: Date.now() + 2, name: "Programming Fundamentals", attended: 19, total: 24 },
      { id: Date.now() + 3, name: "Applied Physics", attended: 13, total: 20 },
      { id: Date.now() + 4, name: "Functional English", attended: 18, total: 20 }
    ];
    saveCourses();
    render();
    showToast("Sample attendance loaded!", "success");
  });

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  render();
});
