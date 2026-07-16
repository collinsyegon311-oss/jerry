/* ===================================================================
   HopeBridge — admin.html logic
   Reads the same localStorage records the user-facing pages write
   (hb_users, hb_applications, hb_donations) so every registration,
   application, and donation made by a user shows up here. Status
   changes made here are written back to hb_applications, so the
   user's own dashboard reflects them the next time it loads.
=================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const admin = HB.requireAdmin("login.html");
  if (!admin) return;

  document.getElementById("admin-greeting").textContent = `Admin Panel — ${admin.name.split(" ")[0]}`;

  const STATUS_OPTIONS = ["Under Review", "Approved", "Funded", "Rejected"];
  let appsFilter = "all";

  function getApplications() {
    return JSON.parse(localStorage.getItem("hb_applications") || "[]");
  }
  function saveApplications(list) {
    localStorage.setItem("hb_applications", JSON.stringify(list));
  }
  function getDonations() {
    return JSON.parse(localStorage.getItem("hb_donations") || "[]");
  }
  function saveDonations(list) {
    localStorage.setItem("hb_donations", JSON.stringify(list));
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  function statusClass(status) {
    switch (status) {
      case "Approved": return "badge badge-blue";
      case "Funded": return "badge badge-green";
      case "Rejected": return "badge badge-red";
      default: return "badge badge-orange";
    }
  }

  function renderAll() {
    const users = HB.getUsers();
    const applications = getApplications();
    const donations = getDonations();

    // ---- Stats ----
    document.getElementById("stat-users").textContent = users.length;
    document.getElementById("stat-apps").textContent = applications.length;
    document.getElementById("stat-dons").textContent = donations.length;
    const totalRaised = donations.reduce((sum, d) => sum + Number(d.amount || 0), 0);
    document.getElementById("stat-raised").textContent = hbFormatCurrency(totalRaised);

    // ---- Applications table ----
    const appsBody = document.getElementById("apps-tbody");
    const filtered = appsFilter === "all" ? applications : applications.filter(a => a.status === appsFilter);
    document.getElementById("apps-empty").style.display = filtered.length ? "none" : "block";
    appsBody.innerHTML = filtered
      .slice()
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
      .map(app => `
        <tr data-id="${app.id}">
          <td>
            <strong>${escapeHtml(app.name)}</strong>
            <div class="table-sub">${escapeHtml(app.userEmail)}</div>
          </td>
          <td>${escapeHtml(app.category)}</td>
          <td>${hbFormatCurrency(app.amount)}</td>
          <td>${new Date(app.submittedAt).toLocaleDateString()}</td>
          <td>
            <select class="input status-select" data-id="${app.id}">
              ${STATUS_OPTIONS.map(s => `<option value="${s}" ${s === app.status ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </td>
          <td><button type="button" class="btn-ghost delete-app" data-id="${app.id}">Delete</button></td>
        </tr>
      `).join("");

    // ---- Donations table ----
    const donsBody = document.getElementById("dons-tbody");
    document.getElementById("dons-empty").style.display = donations.length ? "none" : "block";
    donsBody.innerHTML = donations
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(d => `
        <tr data-id="${d.id}">
          <td>
            <strong>${escapeHtml(d.donorName)}</strong>
            <div class="table-sub">${escapeHtml(d.donorEmail)}</div>
          </td>
          <td>${escapeHtml(d.caseName)}</td>
          <td>${hbFormatCurrency(d.amount)}</td>
          <td>${d.monthly ? "Monthly" : "One-time"}</td>
          <td>${new Date(d.date).toLocaleDateString()}</td>
          <td><button type="button" class="btn-ghost delete-don" data-id="${d.id}">Delete</button></td>
        </tr>
      `).join("");

    // ---- Users table ----
    const usersBody = document.getElementById("users-tbody");
    usersBody.innerHTML = users
      .map(u => {
        const userApps = applications.filter(a => a.userEmail === u.email).length;
        const userDons = donations.filter(d => d.donorEmail === u.email).length;
        return `
          <tr>
            <td><strong>${escapeHtml(u.name)}</strong></td>
            <td>${escapeHtml(u.email)}</td>
            <td>${escapeHtml(u.phone || "—")}</td>
            <td><span class="badge ${u.role === "admin" ? "badge-purple" : "badge-blue"}">${escapeHtml(u.role)}</span></td>
            <td>${userApps}</td>
            <td>${userDons}</td>
          </tr>
        `;
      }).join("");

    // Re-attach handlers each render since the tbody HTML is rebuilt
    appsBody.querySelectorAll(".status-select").forEach(sel => {
      sel.addEventListener("change", () => {
        const list = getApplications();
        const record = list.find(a => a.id === sel.dataset.id);
        if (!record) return;
        record.status = sel.value;
        saveApplications(list);
        hbToast(`Status updated to "${sel.value}" for ${record.name}.`, "success");
        renderAll();
      });
    });

    appsBody.querySelectorAll(".delete-app").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!confirm("Delete this application? This cannot be undone.")) return;
        const list = getApplications().filter(a => a.id !== btn.dataset.id);
        saveApplications(list);
        renderAll();
      });
    });

    donsBody.querySelectorAll(".delete-don").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!confirm("Delete this donation record? This cannot be undone.")) return;
        const list = getDonations().filter(d => d.id !== btn.dataset.id);
        saveDonations(list);
        renderAll();
      });
    });
  }

  // ---- Tabs ----
  document.querySelectorAll(".admin-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".admin-panel").forEach(p => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(`panel-${tab.dataset.tab}`).classList.add("active");
    });
  });

  // ---- Filter ----
  document.getElementById("apps-filter").addEventListener("change", (e) => {
    appsFilter = e.target.value;
    renderAll();
  });

  // ---- Manual refresh ----
  document.getElementById("refresh-btn").addEventListener("click", renderAll);

  // ---- Auto-refresh when a user updates data in another tab ----
  window.addEventListener("storage", (e) => {
    if (["hb_users", "hb_applications", "hb_donations"].includes(e.key)) {
      renderAll();
    }
  });

  renderAll();
});
