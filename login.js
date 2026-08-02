// Hardcoded password sent to registered WhatsApp numbers
const REQUIRED_PASSWORD = "lessons_33";

// Redirect immediately if already unlocked previously
if (localStorage.getItem("student_access") === "granted") {
  window.location.href = "lessons.html";
}

const passwordForm = document.getElementById("passwordForm");
const loginStatus = document.getElementById("loginStatus");

passwordForm?.addEventListener("submit", (e) => {
  e.preventDefault();

  const enteredPassword = document.getElementById("accessPassword").value.trim();

  if (enteredPassword === REQUIRED_PASSWORD) {
    // Remember student access on this device
    localStorage.setItem("student_access", "granted");
    window.location.href = "lessons.html";
  } else {
    loginStatus.textContent = "Incorrect password. Please check the WhatsApp message sent to you.";
    loginStatus.className = "form-status show error";
  }
});