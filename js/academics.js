/* ==========================================================================
   UniLife Companion - CGPA & Subject Marks Recorder Logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("subjectForm");
  const tableBody = document.getElementById("subjectsTableBody");
  const prevCgpaInput = document.getElementById("prevCgpa");
  const prevCreditsInput = document.getElementById("prevCredits");
  const clearBtn = document.getElementById("clearSubjectsBtn");
  const loadSampleBtn = document.getElementById("loadSampleBtn");

  let subjects = JSON.parse(localStorage.getItem("unilife_subjects") || "null");
  if (!subjects) {
    subjects = [
      { id: Date.now() + 1, name: "Introduction to Computing", credits: 3, marks: 88, grade: "A", gp: 4.0 },
      { id: Date.now() + 2, name: "Programming Fundamentals", credits: 4, marks: 82, grade: "A-", gp: 3.67 },
      { id: Date.now() + 3, name: "Calculus & Analytical Geometry", credits: 3, marks: 76, grade: "B+", gp: 3.33 }
    ];
    saveSubjects();
  }

  // Restore previous CGPA inputs
  prevCgpaInput.value = localStorage.getItem("unilife_prev_cgpa") || "";
  prevCreditsInput.value = localStorage.getItem("unilife_prev_credits") || "";

  function getGradeInfo(marks) {
    if (marks >= 85) return { grade: "A", gp: 4.0 };
    if (marks >= 80) return { grade: "A-", gp: 3.67 };
    if (marks >= 75) return { grade: "B+", gp: 3.33 };
    if (marks >= 70) return { grade: "B", gp: 3.0 };
    if (marks >= 65) return { grade: "B-", gp: 2.67 };
    if (marks >= 60) return { grade: "C+", gp: 2.33 };
    if (marks >= 55) return { grade: "C", gp: 2.0 };
    if (marks >= 50) return { grade: "D", gp: 1.0 };
    return { grade: "F", gp: 0.0 };
  }

  function saveSubjects() {
    localStorage.setItem("unilife_subjects", JSON.stringify(subjects));
  }

  function render() {
    tableBody.innerHTML = "";
    let totalCredits = 0;
    let totalQualityPoints = 0;
    let totalMarks = 0;

    if (subjects.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-light); padding:24px;">No subjects recorded yet. Add one above!</td></tr>`;
    } else {
      subjects.forEach((sub) => {
        const qp = sub.gp * sub.credits;
        totalCredits += sub.credits;
        totalQualityPoints += qp;
        totalMarks += sub.marks;

        const badgeClass =
          sub.gp >= 3.5 ? "badge-success" : sub.gp >= 2.5 ? "badge-primary" : sub.gp >= 1.0 ? "badge-warning" : "badge-danger";

        const tr = document.createElement("tr");
        tr.className = "animate-fade-up";
        tr.innerHTML = `
          <td><strong>${escapeHtml(sub.name)}</strong></td>
          <td>${sub.credits}</td>
          <td>${sub.marks} / 100</td>
          <td><span class="badge ${badgeClass}">${sub.grade}</span></td>
          <td>${sub.gp.toFixed(2)}</td>
          <td>${qp.toFixed(2)}</td>
          <td><button class="btn btn-danger btn-sm" data-id="${sub.id}">Delete</button></td>
        `;
        tableBody.appendChild(tr);
      });
    }

    const semGpa = totalCredits > 0 ? totalQualityPoints / totalCredits : 0;
    const avgMarks = subjects.length > 0 ? totalMarks / subjects.length : 0;

    document.getElementById("semGpa").textContent = semGpa.toFixed(2);
    document.getElementById("semCredits").textContent = totalCredits;
    document.getElementById("avgMarks").textContent = `${avgMarks.toFixed(1)}%`;

    const gpaBar = document.getElementById("gpaBar");
    gpaBar.style.width = `${(semGpa / 4) * 100}%`;

    // Cumulative CGPA
    const prevCgpa = parseFloat(prevCgpaInput.value) || 0;
    const prevCr = parseFloat(prevCreditsInput.value) || 0;
    const combinedCr = totalCredits + prevCr;
    const cumCgpa = combinedCr > 0 ? (totalQualityPoints + prevCgpa * prevCr) / combinedCr : 0;

    document.getElementById("cumCgpa").textContent = cumCgpa.toFixed(2);
    const standing = document.getElementById("cgpaStanding");
    if (cumCgpa >= 3.5) standing.textContent = "Dean's Honor List";
    else if (cumCgpa >= 3.0) standing.textContent = "Good Academic Standing";
    else if (cumCgpa >= 2.0) standing.textContent = "Satisfactory Standing";
    else if (combinedCr > 0) standing.textContent = "Academic Probation Risk";
    else standing.textContent = "Add subjects below";
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("subName");
    const creditsInput = document.getElementById("subCredits");
    const marksInput = document.getElementById("subMarks");
    const nameErr = document.getElementById("subNameErr");
    const marksErr = document.getElementById("subMarksErr");

    let valid = true;
    const name = nameInput.value.trim();
    const marks = parseFloat(marksInput.value);
    const credits = parseInt(creditsInput.value, 10);

    if (!name) {
      nameInput.classList.add("input-error", "shake");
      nameErr.classList.add("show");
      valid = false;
    } else {
      nameInput.classList.remove("input-error", "shake");
      nameErr.classList.remove("show");
    }

    if (isNaN(marks) || marks < 0 || marks > 100) {
      marksInput.classList.add("input-error", "shake");
      marksErr.classList.add("show");
      valid = false;
    } else {
      marksInput.classList.remove("input-error", "shake");
      marksErr.classList.remove("show");
    }

    if (!valid) return;

    const { grade, gp } = getGradeInfo(marks);
    subjects.push({ id: Date.now(), name, credits, marks, grade, gp });
    saveSubjects();
    render();
    form.reset();
    showToast(`Added "${name}" (${grade})`, "success");
  });

  tableBody.addEventListener("click", (e) => {
    if (e.target.matches("button[data-id]")) {
      const id = Number(e.target.getAttribute("data-id"));
      subjects = subjects.filter((s) => s.id !== id);
      saveSubjects();
      render();
      showToast("Subject removed.", "primary");
    }
  });

  [prevCgpaInput, prevCreditsInput].forEach((inp) => {
    inp.addEventListener("input", () => {
      localStorage.setItem("unilife_prev_cgpa", prevCgpaInput.value);
      localStorage.setItem("unilife_prev_credits", prevCreditsInput.value);
      render();
    });
  });

  clearBtn.addEventListener("click", () => {
    subjects = [];
    saveSubjects();
    render();
    showToast("All subjects cleared.", "danger");
  });

  loadSampleBtn.addEventListener("click", () => {
    subjects = [
      { id: Date.now() + 1, name: "Introduction to Computing", credits: 3, marks: 88, grade: "A", gp: 4.0 },
      { id: Date.now() + 2, name: "Programming Fundamentals", credits: 4, marks: 82, grade: "A-", gp: 3.67 },
      { id: Date.now() + 3, name: "Applied Physics", credits: 3, marks: 74, grade: "B", gp: 3.0 },
      { id: Date.now() + 4, name: "Functional English", credits: 3, marks: 79, grade: "B+", gp: 3.33 }
    ];
    saveSubjects();
    render();
    showToast("Sample semester loaded!", "success");
  });

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  render();
});
