/* ===================================================================
   HopeBridge — Shared small utilities
=================================================================== */
function hbToast(message, type = "success", duration = 3200) {
  let toast = document.getElementById("hb-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "hb-toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.className = `toast ${type}`;
  toast.textContent = message;
  requestAnimationFrame(() => toast.classList.add("show"));
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove("show"), duration);
}

function hbShowFieldError(inputEl, message) {
  inputEl.classList.add("input-error");
  const err = document.getElementById(inputEl.dataset.errorFor || "");
  if (err) {
    err.textContent = message;
    err.classList.add("show");
  }
}

function hbClearFieldError(inputEl) {
  inputEl.classList.remove("input-error");
  const err = document.getElementById(inputEl.dataset.errorFor || "");
  if (err) {
    err.textContent = "";
    err.classList.remove("show");
  }
}

function hbValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function hbFormatCurrency(n) {
  return "$" + Number(n).toLocaleString("en-US");
}
