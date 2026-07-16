/* ===================================================================
   HopeBridge — dashboard.html logic
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const user = HB.requireAuth("login.html");
  if (!user) return;

  if (user.role === "admin") {
    window.location.href = "admin.html";
    return;
  }

  document.getElementById("dash-greeting").textContent = `Welcome back, ${user.name.split(" ")[0]}`;

  const applications = JSON.parse(localStorage.getItem("hb_applications") || "[]")
    .filter(a => a.userEmail === user.email);
  const donations = JSON.parse(localStorage.getItem("hb_donations") || "[]")
    .filter(d => d.donorEmail === user.email);

  document.getElementById("stat-applications").textContent = applications.length;
  document.getElementById("stat-donations").textContent = donations.length;
  const total = donations.reduce((sum, d) => sum + Number(d.amount || 0), 0);
  document.getElementById("stat-total-donated").textContent = hbFormatCurrency(total);

  const appsList = document.getElementById("applications-list");
  if (!applications.length) {
    appsList.innerHTML = `
      <div class="dash-empty">
        <p style="margin-bottom:14px;">You haven't submitted any applications yet.</p>
        <a href="apply.html" class="btn btn-primary-green">Apply for Help</a>
      </div>`;
  } else {
    appsList.innerHTML = applications.map(app => `
      <div class="dash-card" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:10px;">
        <div>
          <strong>${escapeHtml(app.category)}</strong>
          <div style="font-size:.85rem; color:var(--text-soft);">Submitted ${new Date(app.submittedAt).toLocaleDateString()} &middot; Requested ${hbFormatCurrency(app.amount)}</div>
        </div>
        <span class="case-tag" style="background:#FFF4E0; color:var(--orange); padding:6px 12px; border-radius:99px; font-size:.78rem;">${escapeHtml(app.status)}</span>
      </div>
    `).join("");
  }

  const donsList = document.getElementById("donations-list");
  if (!donations.length) {
    donsList.innerHTML = `
      <div class="dash-empty">
        <p style="margin-bottom:14px;">You haven't made any donations yet.</p>
        <a href="donate.html" class="btn btn-primary-blue">Browse Cases &amp; Donate</a>
      </div>`;
  } else {
    donsList.innerHTML = donations.map(d => `
      <div class="dash-card" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:10px;">
        <div>
          <strong>${escapeHtml(d.caseName)}</strong>
          <div style="font-size:.85rem; color:var(--text-soft);">${new Date(d.date).toLocaleDateString()}${d.monthly ? " &middot; Monthly" : ""}</div>
        </div>
        <span style="font-weight:700; color:var(--green-dark);">${hbFormatCurrency(d.amount)}</span>
      </div>
    `).join("");
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }
});
