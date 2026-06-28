const state = {
  token: localStorage.getItem("ewsToken") || "",
  userName: "",
  customers: [],
  alerts: []
};

const authCard = document.getElementById("authCard");
const dashboardSection = document.getElementById("dashboardSection");
const heroSection = document.getElementById("heroSection");
const logoutBtn = document.getElementById("logoutBtn");
const switchButtons = document.querySelectorAll(".switch-btn");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const uploadForm = document.getElementById("uploadForm");
const customerForm = document.getElementById("customerForm");
const customerTableBody = document.getElementById("customerTableBody");
const uploadFeedback = document.getElementById("uploadFeedback");
const customerFeedback = document.getElementById("customerFeedback");
const authFeedback = document.getElementById("authFeedback");
const userNameDisplay = document.getElementById("userNameDisplay");
const alertList = document.getElementById("alertList");

const statCustomers = document.getElementById("statCustomers");
const statAlerts = document.getElementById("statAlerts");
const metricCustomers = document.getElementById("metricCustomers");
const metricAlerts = document.getElementById("metricAlerts");
const metricUpload = document.getElementById("metricUpload");

function setMessage(element, text, type = "") {
  if (!element) return;
  element.className = `feedback ${type}`.trim();
  element.textContent = text;
}

function updateUserName(name) {
  state.userName = name || "";
  if (userNameDisplay) {
    userNameDisplay.textContent = name ? `Welcome, ${name}` : "";
  }
}

function toggleAuth(showDashboard) {
  if (showDashboard) {
    authCard.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    heroSection.classList.add("hidden");
    logoutBtn.classList.remove("hidden");
    loadCustomers();
    loadAlerts();
  } else {
    authCard.classList.remove("hidden");
    dashboardSection.classList.add("hidden");
    heroSection.classList.remove("hidden");
    logoutBtn.classList.add("hidden");
    updateUserName("");
  }
}

function saveToken(token) {
  state.token = token;
  localStorage.setItem("ewsToken", token);
}

function clearToken() {
  state.token = "";
  localStorage.removeItem("ewsToken");
}

async function requestJson(url, options = {}) {
  const headers = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(state.token ? { Authorization: `Bearer ${state.token}` } : {})
  };

  const response = await fetch(url, {
    ...options,
    headers: { ...headers, ...(options.headers || {}) }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || "Request failed");
  }

  return data;
}

async function loadCustomers() {
  try {
    const customers = await requestJson("/customer");
    state.customers = customers || [];
    renderCustomers();
    statCustomers.textContent = state.customers.length;
    metricCustomers.textContent = state.customers.length;
  } catch (error) {
    setMessage(customerFeedback, error.message, "error");
  }
}

async function loadAlerts() {
  try {
    const alerts = await requestJson("/alert");
    state.alerts = alerts || [];
    renderAlerts();

    const pendingAlerts = state.alerts.filter((alert) => alert.status !== "Resolved").length;
    statAlerts.textContent = pendingAlerts;
    metricAlerts.textContent = pendingAlerts;
  } catch (error) {
    if (alertList) alertList.innerHTML = '<div class="alert-empty">Unable to load alerts right now.</div>';
  }
}

function renderCustomers() {
  if (!state.customers.length) {
    if (customerTableBody) customerTableBody.innerHTML = '<tr><td colspan="5">No customers found yet.</td></tr>';
    return;
  }

  if (customerTableBody) customerTableBody.innerHTML = state.customers
    .map((customer) => {
      return `
        <tr>
          <td>${customer.customerId || "-"}</td>
          <td>${customer.name || "-"}</td>
          <td>${customer.accountType || "-"}</td>
          <td>$${Number(customer.currentBalance || 0).toLocaleString()}</td>
          <td>${customer.KYC || "-"}</td>
        </tr>`;
    })
    .join("");
}

function renderAlerts() {
  if (!state.alerts.length) {
    if (alertList) alertList.innerHTML = '<div class="alert-empty">No alerts generated yet. Upload a transaction file to begin monitoring.</div>';
    return;
  }

  const groupedAlerts = state.alerts.reduce((acc, alert) => {
    const key = alert.customerId || "Unknown customer";
    if (!acc[key]) acc[key] = [];
    acc[key].push(alert);
    return acc;
  }, {});

  if (alertList) alertList.innerHTML = Object.entries(groupedAlerts)
    .map(([customerId, customerAlerts]) => {
      const transactionsHtml = customerAlerts
        .map((alert) => {
          const reasons = Array.isArray(alert.reasons) && alert.reasons.length
            ? alert.reasons.join(" • ")
            : "No reason details recorded";
          return `
            <article class="alert-item">
              <div>
                <div class="alert-title">${alert.transactionId || "Transaction"}</div>
                <div class="alert-meta">
                  <span class="alert-badge ${String(alert.riskLevel || "Low").toLowerCase()}">${alert.riskLevel || "Low"}</span>
                  <span>Score ${alert.riskScore || 0}</span>
                  <span>${alert.status || "Pending"}</span>
                </div>
                <p class="alert-reasons">${reasons}</p>
              </div>
            </article>`;
        })
        .join("");

      return `
        <section class="alert-group">
          <div class="alert-group-header">
            <div>
              <p class="alert-group-title">${customerId}</p>
              <p class="alert-group-subtitle">${customerAlerts.length} transaction${customerAlerts.length === 1 ? "" : "s"}</p>
            </div>
          </div>
          ${transactionsHtml}
        </section>`;
    })
    .join("");
}

switchButtons.forEach((button) => {
  button.addEventListener("click", () => {
    switchButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const formName = button.dataset.form;
    loginForm.classList.toggle("hidden", formName !== "login");
    registerForm.classList.toggle("hidden", formName !== "register");
  });
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    const data = await requestJson("/employee/login", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    saveToken(data.token);
    updateUserName(data.employee?.name || "");
    setMessage(authFeedback, `Welcome, ${data.employee?.name || "user"}.`, "success");
    toggleAuth(true);
  } catch (error) {
    setMessage(authFeedback, error.message, "error");
  }
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(registerForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    const data = await requestJson("/employee/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    setMessage(authFeedback, data.message || "Account registered successfully.", "success");
    registerForm.reset();
  } catch (error) {
    setMessage(authFeedback, error.message, "error");
  }
});

uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(uploadForm);

  try {
    const data = await requestJson("/transaction/upload", {
      method: "POST",
      body: formData
    });

    const highRiskCount = (data.risks || []).filter((risk) => risk.riskLevel === "High").length;
    setMessage(uploadFeedback, `${data.message || "File processed"}. High-risk alerts generated: ${highRiskCount}.`, "success");
    metricUpload.textContent = "Processed";
    await loadAlerts();
  } catch (error) {
    setMessage(uploadFeedback, error.message, "error");
  }
});

customerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(customerForm);
  const payload = Object.fromEntries(formData.entries());
  payload.loan = payload.loan === "true";

  try {
    const data = await requestJson("/customer/add", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    setMessage(customerFeedback, data.message || "Customer saved successfully.", "success");
    customerForm.reset();
    await loadCustomers();
  } catch (error) {
    setMessage(customerFeedback, error.message, "error");
  }
});

logoutBtn.addEventListener("click", () => {
  clearToken();
  updateUserName("");
  toggleAuth(false);
  loginForm.reset();
  registerForm.reset();
  uploadForm.reset();
  customerForm.reset();
  setMessage(authFeedback, "Signed out successfully.", "success");
});

if (state.token) {
  toggleAuth(true);
}
