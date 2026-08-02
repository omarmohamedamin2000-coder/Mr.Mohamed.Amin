import { supabase } from "./supabaseClient.js";

/* ---------------- Mobile nav toggle ---------------- */
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
navToggle?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});
navLinks?.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    navLinks.classList.remove("open");
    navToggle?.setAttribute("aria-expanded", "false");
  })
);

/* ---------------- Schedule data ---------------- */
const SCHEDULE = [
  { grade: "prep1", label: "Prep 1", day: "Saturday & Tuesday",  time: "2:00 PM – 3:30 PM", location: "Center El-Emam — Qaha", seats: "open" },
  { grade: "prep2", label: "Prep 2", day: "Saturday & Tuesday",  time: "3:45 PM – 5:15 PM", location: "Center El-Emam — Qaha", seats: "open" },
  { grade: "prep3", label: "Prep 3", day: "Saturday & Tuesday",    time: "4:00 PM – 5:30 PM", location: "Center El-Emam — Qaha", seats: "limited" },
  { grade: "sec1",  label: "1st Sec", day: "Sunday & Wednesday",   time: "5:30 PM – 6:30 PM", location: "Main Center — Banha", seats: "open" },
  { grade: "sec1",  label: "1st Sec", day: "Saturday & Tuesday", time: "5:30 PM – 7:00 PM", location: "Center El-Emam — Qaha", seats: "open" },
  { grade: "sec2",  label: "2nd Sec", day: "Saturday & Tuesday",   time: "6:00 PM – 7:30 PM", location: "Center El-Emam — Qaha", seats: "limited" },
  { grade: "sec2",  label: "2nd Sec", day: "Sunday & Wednesday",time: "4:00 PM – 5:30 PM", location: "Main Center — Banha", seats: "open" },
  { grade: "sec3",  label: "3rd Sec", day: "Sunday & Wednesday", time: "2:00 PM – 4:00 PM", location: "Main Center — Banha", seats: "limited" },
  { grade: "sec3",  label: "3rd Sec", day: "Monday & Thursday",  time: "7:00 PM – 9:00 PM", location: "Toukh", seats: "open" },
  { grade: "sec3",  label: "3rd Sec", day: "Saturday & Tuesday",  time: "7:00 PM – 9:00 PM", location: "Center El-Emam —Qaha", seats: "limited" },

];

const SEAT_LABEL = { open: "Open", limited: "Few left", full: "Full" };

function renderSchedule(filter = "all") {
  const body = document.getElementById("scheduleBody");
  if (!body) return;

  const rows = SCHEDULE.filter((r) => filter === "all" || r.grade === filter);
  body.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td><strong>${r.label}</strong></td>
        <td>${r.day}</td>
        <td class="time-cell">${r.time}</td>
        <td>${r.location}</td>
        <td><span class="seats-badge seats-${r.seats}">${SEAT_LABEL[r.seats]}</span></td>
      </tr>`
    )
    .join("");
}
renderSchedule();

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderSchedule(btn.dataset.grade);
  });
});

/* ---------------- Booking form options ---------------- */
const gradeSelect = document.getElementById("gradeLevel");
const scheduleSelect = document.getElementById("preferredSchedule");

function populateScheduleOptions(grade) {
  if (!scheduleSelect) return;
  const options = SCHEDULE.filter((r) => r.grade === grade && r.seats !== "full");

  scheduleSelect.innerHTML = `<option value="" disabled selected>Select a class time</option>`;
  options.forEach((r) => {
    const val = `${r.label} | ${r.day} ${r.time} (${r.location})`;
    scheduleSelect.innerHTML += `<option value="${val}">${r.day} ${r.time} — ${r.location}</option>`;
  });

  if (options.length === 0) {
    scheduleSelect.innerHTML = `<option value="No open slots" selected>No open slots — we'll call you</option>`;
  }
}

gradeSelect?.addEventListener("change", (e) => populateScheduleOptions(e.target.value));

/* ---------------- Form Submission Fix ---------------- */
const bookingForm = document.getElementById("bookingForm");
const bookingSubmit = document.getElementById("bookingSubmit");
const formStatus = document.getElementById("formStatus");

function showStatus(message, type) {
  if (!formStatus) return;
  formStatus.textContent = message;
  formStatus.className = `form-status show ${type}`;
}

bookingForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const fullName = document.getElementById("fullName")?.value.trim();
  const phone = document.getElementById("phone")?.value.trim();
  const parentPhone = document.getElementById("parentPhone")?.value.trim();
  const gradeLevel = gradeSelect?.value;
  const preferredSchedule = scheduleSelect?.value;

  if (!gradeLevel || !preferredSchedule) {
    showStatus("Please select both a grade level and preferred class time.", "error");
    return;
  }

  bookingSubmit.disabled = true;
  bookingSubmit.textContent = "Reserving…";

  // Clean JS object payload
  const rowData = {
    full_name: fullName,
    phone: phone,
    parent_phone: parentPhone,
    grade_level: gradeLevel,
    preferred_schedule: preferredSchedule,
    status: "pending"
  };

  try {
    const { data, error } = await supabase
      .from("bookings")
      .insert([rowData]);

    if (error) {
      console.error("Supabase Error Details:", error);
      showStatus(`Error: ${error.message || "Failed to submit"}`, "error");
    } else {
      showStatus("Thanks! Your spot is reserved — we'll call to confirm within 24 hours.", "success");
      bookingForm.reset();
      if (scheduleSelect) {
        scheduleSelect.innerHTML = `<option value="" disabled selected>Select a class time</option>`;
      }
    }
  } catch (err) {
    console.error("Unexpected Error:", err);
    showStatus("Connection error. Please try again.", "error");
  } finally {
    bookingSubmit.disabled = false;
    bookingSubmit.textContent = "Reserve My Spot";
  }
});