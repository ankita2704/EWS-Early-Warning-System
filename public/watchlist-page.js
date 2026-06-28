const watchlistTableBody = document.getElementById("watchlistTableBody");
const watchlistPageFeedback = document.getElementById("watchlistPageFeedback");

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

function calculateRiskPercent(alertsForCustomer) {
  if (!alertsForCustomer.length) {
    return 0;
  }
  const totalScore = alertsForCustomer.reduce((sum, alert) => sum + (Number(alert.riskScore) || 0), 0);
  const averageScore = totalScore / alertsForCustomer.length;
  return Math.min(100, Math.round(averageScore));
}

function renderWatchlist(customers, alerts) {
  if (!customers.length) {
    watchlistTableBody.innerHTML = '<tr><td colspan="6">No customers found yet. Add a customer from the dashboard.</td></tr>';
    return;
  }

  const alertsByCustomer = alerts.reduce((map, alert) => {
    const key = alert.customerId || "unknown";
    if (!map[key]) map[key] = [];
    map[key].push(alert);
    return map;
  }, {});

  watchlistTableBody.innerHTML = customers
    .map((customer) => {
      const customerAlerts = alertsByCustomer[customer.customerId] || [];
      const riskPercent = calculateRiskPercent(customerAlerts);
      const riskClass = riskPercent >= 67 ? "high" : riskPercent >= 34 ? "medium" : "low";
      return `
      <tr>
        <td>${customer.customerId || "-"}</td>
        <td>${customer.name || "-"}</td>
        <td>${customer.accountType || "-"}</td>
        <td>$${Number(customer.currentBalance || 0).toLocaleString()}</td>
        <td>${customer.KYC || "-"}</td>
        <td><span class="risk-pill ${riskClass}">${riskPercent}%</span></td>
      </tr>`;
    })
    .join("");
}

async function loadWatchlistPage() {
  try {
    const [customers, alerts] = await Promise.all([
      requestJson("/customer"),
      requestJson("/alert")
    ]);
    renderWatchlist(customers || [], alerts || []);
  } catch (error) {
    watchlistPageFeedback.textContent = error.message;
    watchlistPageFeedback.className = "feedback error";
  }
}

loadWatchlistPage();
