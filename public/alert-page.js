const alertPageList = document.getElementById("alertPageList");
const alertPageFeedback = document.getElementById("alertPageFeedback");
const alertSummaryTotal = document.getElementById("alertSummaryTotal");
const alertSummaryCustomers = document.getElementById("alertSummaryCustomers");
const alertSummaryPending = document.getElementById("alertSummaryPending");
const alertSummaryFeedback = document.getElementById("alertSummaryFeedback");

function getAuthToken() {
  return localStorage.getItem("ewsToken") || "";
}

async function requestJson(url, options = {}) {
  const headers = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {})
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

function renderGroupedAlerts(alerts) {
  if (!alerts.length) {
    alertPageList.innerHTML = '<div class="alert-empty">No alerts available. Upload a transaction file from the dashboard.</div>';
    return;
  }

  const groupedAlerts = alerts.reduce((acc, alert) => {
    const key = alert.customerId || "Unknown customer";
    if (!acc[key]) acc[key] = [];
    acc[key].push(alert);
    return acc;
  }, {});

  alertPageList.innerHTML = Object.entries(groupedAlerts)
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

function renderAlertSummary(alerts, customers) {
  const totalAlerts = alerts.length;
  const customerSet = new Set(alerts.map((alert) => alert.customerId || "Unknown customer"));
  const pendingAlerts = alerts.filter((alert) => alert.status !== "Resolved").length;

  alertSummaryTotal.textContent = totalAlerts;
  alertSummaryCustomers.textContent = customerSet.size;
  alertSummaryPending.textContent = pendingAlerts;
}

async function loadAlertPage() {
  try {
    const [alerts, customers] = await Promise.all([
      requestJson("/alert"),
      requestJson("/customer")
    ]);

    renderAlertSummary(alerts || [], customers || []);
    renderGroupedAlerts(alerts || []);
  } catch (error) {
    alertSummaryFeedback.textContent = error.message;
    alertSummaryFeedback.className = "feedback error";
    alertPageFeedback.textContent = error.message;
    alertPageFeedback.className = "feedback error";
  }
}

loadAlertPage();
