/* ==========================================================================
   UniLife Companion - Student Budget & Expense Manager Logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("expenseForm");
  const tableBody = document.getElementById("expenseTableBody");
  const limitInput = document.getElementById("budgetLimitInput");
  const filterSelect = document.getElementById("filterExpCat");
  const clearBtn = document.getElementById("clearExpBtn");
  const dateInput = document.getElementById("expDate");

  // Default date to today
  dateInput.value = new Date().toISOString().split("T")[0];

  let budgetLimit = parseFloat(localStorage.getItem("unilife_budget_limit") || "25000");
  limitInput.value = budgetLimit;

  let expenses = JSON.parse(localStorage.getItem("unilife_expenses") || "null");
  if (!expenses) {
    const today = new Date().toISOString().split("T")[0];
    expenses = [
      { id: Date.now() + 1, title: "University Canteen Lunch", amount: 550, category: "Food", date: today },
      { id: Date.now() + 2, title: "Lab Manual Printing", amount: 380, category: "Books", date: today },
      { id: Date.now() + 3, title: "Campus Shuttle Pass", amount: 2200, category: "Transport", date: today }
    ];
    saveExpenses();
  }

  function saveExpenses() {
    localStorage.setItem("unilife_expenses", JSON.stringify(expenses));
  }

  function render() {
    const filterCat = filterSelect.value;
    const filtered = filterCat === "All" ? expenses : expenses.filter((e) => e.category === filterCat);

    tableBody.innerHTML = "";
    if (filtered.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-light); padding:24px;">No expenses found for this selection.</td></tr>`;
    } else {
      filtered
        .slice()
        .sort((a, b) => b.date.localeCompare(a.date))
        .forEach((exp) => {
          const tr = document.createElement("tr");
          tr.className = "animate-fade-up";
          tr.innerHTML = `
            <td>${exp.date}</td>
            <td><strong>${escapeHtml(exp.title)}</strong></td>
            <td><span class="badge badge-primary">${exp.category}</span></td>
            <td><strong>Rs. ${Number(exp.amount).toLocaleString()}</strong></td>
            <td><button class="btn btn-danger btn-sm" data-id="${exp.id}">Delete</button></td>
          `;
          tableBody.appendChild(tr);
        });
    }

    const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const remaining = budgetLimit - totalSpent;
    const pct = budgetLimit > 0 ? (totalSpent / budgetLimit) * 100 : 0;

    document.getElementById("totalSpent").textContent = `Rs. ${totalSpent.toLocaleString()}`;
    document.getElementById("remainingBalance").textContent = `Rs. ${remaining.toLocaleString()}`;
    document.getElementById("txCount").textContent = expenses.length;

    const statusSub = document.getElementById("budgetStatusSub");
    const bar = document.getElementById("budgetBar");
    bar.style.width = `${Math.min(pct, 100)}%`;

    if (remaining < 0) {
      statusSub.textContent = "Over monthly budget!";
      statusSub.style.color = "var(--danger)";
      bar.className = "progress-fill danger";
    } else if (pct >= 80) {
      statusSub.textContent = `${pct.toFixed(0)}% used — spend carefully`;
      statusSub.style.color = "var(--warning)";
      bar.className = "progress-fill warning";
    } else {
      statusSub.textContent = `${(100 - pct).toFixed(0)}% remaining`;
      statusSub.style.color = "var(--success)";
      bar.className = "progress-fill success";
    }

    renderBreakdown(totalSpent);
  }

  function renderBreakdown(totalSpent) {
    const container = document.getElementById("categoryBreakdown");
    const categories = ["Food", "Transport", "Books", "Hostel", "Leisure", "Other"];
    container.innerHTML = "";

    categories.forEach((cat) => {
      const catSum = expenses
        .filter((e) => e.category === cat)
        .reduce((s, e) => s + Number(e.amount), 0);
      const pct = totalSpent > 0 ? (catSum / totalSpent) * 100 : 0;

      const row = document.createElement("div");
      row.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-size:0.88rem; margin-bottom:5px;">
          <span><strong>${cat}</strong></span>
          <span style="color:var(--text-muted);">Rs. ${catSum.toLocaleString()} (${pct.toFixed(0)}%)</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>
      `;
      container.appendChild(row);
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const titleInp = document.getElementById("expTitle");
    const amountInp = document.getElementById("expAmount");
    const catInp = document.getElementById("expCategory");
    const titleErr = document.getElementById("expTitleErr");
    const amountErr = document.getElementById("expAmountErr");

    const title = titleInp.value.trim();
    const amount = parseFloat(amountInp.value);
    const category = catInp.value;
    const date = dateInput.value || new Date().toISOString().split("T")[0];
    let valid = true;

    if (!title) {
      titleInp.classList.add("input-error", "shake");
      titleErr.classList.add("show");
      valid = false;
    } else {
      titleInp.classList.remove("input-error", "shake");
      titleErr.classList.remove("show");
    }

    if (isNaN(amount) || amount <= 0) {
      amountInp.classList.add("input-error", "shake");
      amountErr.classList.add("show");
      valid = false;
    } else {
      amountInp.classList.remove("input-error", "shake");
      amountErr.classList.remove("show");
    }

    if (!valid) return;

    expenses.push({ id: Date.now(), title, amount, category, date });
    saveExpenses();
    render();
    titleInp.value = "";
    amountInp.value = "";
    showToast(`Logged Rs. ${amount.toLocaleString()} under ${category}`, "success");
  });

  tableBody.addEventListener("click", (e) => {
    if (e.target.matches("button[data-id]")) {
      const id = Number(e.target.getAttribute("data-id"));
      expenses = expenses.filter((item) => item.id !== id);
      saveExpenses();
      render();
      showToast("Expense deleted.", "primary");
    }
  });

  limitInput.addEventListener("input", () => {
    const val = parseFloat(limitInput.value);
    if (!isNaN(val) && val >= 0) {
      budgetLimit = val;
      localStorage.setItem("unilife_budget_limit", budgetLimit);
      render();
    }
  });

  filterSelect.addEventListener("change", render);

  clearBtn.addEventListener("click", () => {
    expenses = [];
    saveExpenses();
    render();
    showToast("All expenses cleared.", "danger");
  });

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  render();
});
