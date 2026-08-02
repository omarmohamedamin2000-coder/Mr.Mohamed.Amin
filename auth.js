import { supabase } from "./supabaseClient.js";

const loginForm = document.getElementById("loginForm");
const loginSubmit = document.getElementById("loginSubmit");
const loginStatus = document.getElementById("loginStatus");

function showStatus(message, type) {
  loginStatus.textContent = message;
  loginStatus.className = `form-status show ${type}`;
}

// If already logged in, skip straight to the dashboard.
supabase.auth.getSession().then(({ data }) => {
  if (data.session) window.location.href = "dashboard.html";
});

loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginSubmit.disabled = true;
  loginSubmit.textContent = "Logging in…";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    showStatus("Incorrect email or password. Please try again.", "error");
    loginSubmit.disabled = false;
    loginSubmit.textContent = "Log In";
  } else {
    showStatus("Welcome back! Redirecting…", "success");
    window.location.href = "dashboard.html";
  }
});
