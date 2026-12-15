/* ==========================================================================
   UniLife Companion - Live Event Directory (Search, Filter, RSVP)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("eventsGrid");
  const searchInput = document.getElementById("eventSearch");
  const pills = document.querySelectorAll("#categoryPills .pill");

  const defaultEvents = [
    {
      id: 101,
      title: "Web Development Hackathon 2026",
      category: "Technical",
      date: "2026-12-20",
      time: "10:00 AM",
      venue: "CS Main Auditorium",
      organizer: "ACM Student Chapter",
      desc: "Build responsive web apps from scratch using HTML, CSS & JS in a 6-hour team sprint."
    },
    {
      id: 102,
      title: "Git, GitHub & Open Source Bootcamp",
      category: "Workshop",
      date: "2026-12-22",
      time: "02:00 PM",
      venue: "Lab 3, Block B",
      organizer: "IEEE CS Society",
      desc: "Hands-on session covering version control, branching, pull requests, and portfolio hosting."
    },
    {
      id: 103,
      title: "Winter Cultural & Qawali Night",
      category: "Cultural",
      date: "2026-12-26",
      time: "06:30 PM",
      venue: "Central Lawn",
      organizer: "Student Council",
      desc: "An evening of traditional music, student performances, food stalls, and bonfire."
    },
    {
      id: 104,
      title: "Inter-Department Futsal Championship",
      category: "Sports",
      date: "2026-12-28",
      time: "03:00 PM",
      venue: "University Sports Complex",
      organizer: "Sports Society",
      desc: "Knockout futsal tournament for teams from every department. Register your 7-player squad."
    },
    {
      id: 105,
      title: "AI & Prompt Engineering Seminar",
      category: "Technical",
      date: "2027-01-04",
      time: "11:30 AM",
      venue: "Seminar Hall 2",
      organizer: "AI Research Club",
      desc: "Industry speakers discuss LLM workflows, ethics, and career paths in applied AI."
    },
    {
      id: 106,
      title: "UI/UX Figma Design Jam",
      category: "Workshop",
      date: "2027-01-08",
      time: "01:30 PM",
      venue: "Design Studio",
      organizer: "Google Developer Group on Campus",
      desc: "Learn wireframing, color contrast, and micro-interactions for modern web interfaces."
    }
  ];

  let activeCategory = "All";
  let rsvps = JSON.parse(localStorage.getItem("unilife_event_rsvps") || "[]");

  function getAllEvents() {
    const custom = JSON.parse(localStorage.getItem("unilife_custom_events") || "[]");
    return [...custom, ...defaultEvents];
  }

  function render() {
    const query = searchInput.value.trim().toLowerCase();
    const events = getAllEvents().filter((ev) => {
      const matchesCat =
        activeCategory === "All" ||
        (activeCategory === "Saved" && rsvps.includes(ev.id)) ||
        ev.category === activeCategory;

      const matchesSearch =
        !query ||
        ev.title.toLowerCase().includes(query) ||
        ev.venue.toLowerCase().includes(query) ||
        ev.organizer.toLowerCase().includes(query) ||
        ev.desc.toLowerCase().includes(query);

      return matchesCat && matchesSearch;
    });

    grid.innerHTML = "";
    if (events.length === 0) {
      grid.innerHTML = `
        <div class="card" style="grid-column: 1 / -1; text-align:center; padding: 40px;">
          <h3>No matching events found</h3>
          <p style="color:var(--text-muted); margin-top:6px;">Try clearing your search or switching category filters.</p>
        </div>`;
      return;
    }

    events.forEach((ev, idx) => {
      const isSaved = rsvps.includes(ev.id);
      const card = document.createElement("article");
      card.className = "card card-hover animate-fade-up";
      card.style.animationDelay = `${Math.min(idx * 0.06, 0.3)}s`;
      card.style.display = "flex";
      card.style.flexDirection = "column";
      card.style.justifyContent = "space-between";
      card.innerHTML = `
        <div>
          <div class="card-header" style="margin-bottom:12px;">
            <span class="badge badge-primary">${escapeHtml(ev.category)}</span>
            <span style="font-size:0.82rem; color:var(--text-light); font-weight:600;">📅 ${ev.date}</span>
          </div>
          <h3 class="card-title" style="margin-bottom:8px;">${escapeHtml(ev.title)}</h3>
          <p style="color:var(--text-muted); font-size:0.92rem; margin-bottom:14px;">${escapeHtml(ev.desc)}</p>
        </div>
        <div>
          <div style="font-size:0.84rem; color:var(--text-light); margin-bottom:14px; display:flex; flex-direction:column; gap:4px;">
            <span>📍 <strong>Venue:</strong> ${escapeHtml(ev.venue)}</span>
            <span>⏰ <strong>Time:</strong> ${escapeHtml(ev.time)} • <strong>By:</strong> ${escapeHtml(ev.organizer)}</span>
          </div>
          <button class="btn ${isSaved ? "btn-success" : "btn-secondary"} btn-sm" style="width:100%;" data-rsvp="${ev.id}">
            ${isSaved ? "✓ RSVP'd (Going)" : "⭐ RSVP / Save Event"}
          </button>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeCategory = pill.getAttribute("data-cat");
      render();
    });
  });

  searchInput.addEventListener("input", render);

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-rsvp]");
    if (!btn) return;
    const id = Number(btn.getAttribute("data-rsvp"));
    if (rsvps.includes(id)) {
      rsvps = rsvps.filter((x) => x !== id);
      showToast("Removed from your RSVPs.", "primary");
    } else {
      rsvps.push(id);
      showToast("Event RSVP saved!", "success");
    }
    localStorage.setItem("unilife_event_rsvps", JSON.stringify(rsvps));
    render();
  });

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  render();
});
