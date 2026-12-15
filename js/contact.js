/* ==========================================================================
   UniLife Companion - Validated Student Inquiry & Event Submission Logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const inquiryForm = document.getElementById("inquiryForm");
  const eventForm = document.getElementById("eventSubmitForm");

  function setError(input, errEl, show) {
    if (show) {
      input.classList.add("input-error", "shake");
      errEl.classList.add("show");
    } else {
      input.classList.remove("input-error", "shake");
      errEl.classList.remove("show");
    }
  }

  /* ---------- 1. Student Inquiry Form Validation ---------- */
  inquiryForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("inqName");
    const roll = document.getElementById("inqRoll");
    const email = document.getElementById("inqEmail");
    const msg = document.getElementById("inqMessage");

    const nameOk = name.value.trim().length >= 3;
    const rollOk = /^\d{5,9}$/.test(roll.value.trim());
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    const msgOk = msg.value.trim().length >= 15;

    setError(name, document.getElementById("inqNameErr"), !nameOk);
    setError(roll, document.getElementById("inqRollErr"), !rollOk);
    setError(email, document.getElementById("inqEmailErr"), !emailOk);
    setError(msg, document.getElementById("inqMsgErr"), !msgOk);

    if (!nameOk || !rollOk || !emailOk || !msgOk) {
      showToast("Please fix the highlighted inquiry fields.", "danger");
      return;
    }

    const inquiries = JSON.parse(localStorage.getItem("unilife_inquiries") || "[]");
    inquiries.push({
      id: Date.now(),
      name: name.value.trim(),
      roll: roll.value.trim(),
      email: email.value.trim(),
      topic: document.getElementById("inqTopic").value,
      message: msg.value.trim(),
      submittedAt: new Date().toISOString()
    });
    localStorage.setItem("unilife_inquiries", JSON.stringify(inquiries));

    inquiryForm.reset();
    document.getElementById("inqSuccessBox").style.display = "block";
    showToast("Inquiry submitted successfully!", "success");
  });

  /* ---------- 2. Live Event Submission Form Validation ---------- */
  eventForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("evTitle");
    const date = document.getElementById("evDate");
    const time = document.getElementById("evTime");
    const venue = document.getElementById("evVenue");
    const org = document.getElementById("evOrganizer");
    const desc = document.getElementById("evDesc");

    const titleOk = title.value.trim().length >= 3;
    const dateOk = Boolean(date.value);
    const timeOk = time.value.trim().length >= 2;
    const venueOk = venue.value.trim().length >= 2;
    const orgOk = org.value.trim().length >= 2;
    const descOk = desc.value.trim().length >= 10;

    setError(title, document.getElementById("evTitleErr"), !titleOk);
    setError(date, document.getElementById("evDateErr"), !dateOk);
    setError(time, document.getElementById("evTimeErr"), !timeOk);
    setError(venue, document.getElementById("evVenueErr"), !venueOk);
    setError(org, document.getElementById("evOrgErr"), !orgOk);
    setError(desc, document.getElementById("evDescErr"), !descOk);

    if (!titleOk || !dateOk || !timeOk || !venueOk || !orgOk || !descOk) {
      showToast("Please complete all event fields.", "danger");
      return;
    }

    const customEvents = JSON.parse(localStorage.getItem("unilife_custom_events") || "[]");
    customEvents.unshift({
      id: Date.now(),
      title: title.value.trim(),
      category: document.getElementById("evCategory").value,
      date: date.value,
      time: time.value.trim(),
      venue: venue.value.trim(),
      organizer: org.value.trim(),
      desc: desc.value.trim()
    });
    localStorage.setItem("unilife_custom_events", JSON.stringify(customEvents));

    eventForm.reset();
    showToast("Event published to Live Directory!", "success");
  });
});
