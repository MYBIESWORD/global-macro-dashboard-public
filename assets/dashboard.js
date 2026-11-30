(() => {
  const $ = (id) => document.getElementById(id);
  const fmt = (value, digits = 2) => {
    if (value === null || value === undefined || value === "") return "—";
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(value);
  };
  const dateText = (value) => {
    if (!value) return "not published";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "timestamp invalid" : date.toLocaleString("en-GB", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" }) + " UTC";
  };
  const makeCell = (text) => {
    const cell = document.createElement("td");
    cell.textContent = text;
    return cell;
  };
  const renderMetrics = (metrics) => {
    const labels = [
      ["gold_spot_usd_oz", "Gold spot · XAUUSD", "USD/oz", 2],
      ["dxy", "US Dollar · DXY", "index", 2],
      ["us10y_nominal_pct", "US 10Y nominal yield", "%", 3],
      ["us10y_real_pct", "US 10Y real yield", "%", 3],
      ["vix", "Equity volatility · VIX", "index", 2],
      ["gold_etf_flow_usd", "Gold ETF net flows", "USD", 0]
    ];
    const grid = $("metric-grid");
    grid.replaceChildren();
    labels.forEach(([key, label, unit, digits]) => {
      const metric = metrics && metrics[key] ? metrics[key] : {};
      const card = document.createElement("article");
      card.className = "metric-card";
      const name = document.createElement("span");
      name.textContent = label;
      const value = document.createElement("strong");
      value.textContent = metric.value === null || metric.value === undefined ? "—" : fmt(metric.value, digits);
      const note = document.createElement("small");
      note.textContent = metric.value === null || metric.value === undefined ? "Awaiting approved release" : (metric.unit || unit) + " · " + (metric.freshness || "freshness unknown");
      card.append(name, value, note);
      grid.append(card);
    });
  };
  const renderMarkets = (items) => {
    const body = $("market-table");
    body.replaceChildren();
    if (!Array.isArray(items) || items.length === 0) {
      const row = document.createElement("tr");
      const cell = makeCell("No approved public market observations yet.");
      cell.colSpan = 5;
      cell.className = "empty-cell";
      row.append(cell);
      body.append(row);
      return;
    }
    items.forEach((item) => {
      const row = document.createElement("tr");
      row.append(makeCell(item.label || item.id || "Unlabelled"));
      row.append(makeCell(item.value === null || item.value === undefined ? "—" : fmt(item.value, 4) + (item.unit ? " " + item.unit : "")));
      row.append(makeCell(item.change_pct === null || item.change_pct === undefined ? "—" : fmt(item.change_pct, 2) + "%"));
      const freshness = makeCell(item.freshness || "unknown");
      freshness.className = "freshness";
      row.append(freshness);
      const source = document.createElement("td");
      if (item.source_url && /^https:\/\//i.test(item.source_url)) {
        const link = document.createElement("a");
        link.className = "source-link";
        link.href = item.source_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = item.source_label || "Open";
        source.append(link);
      } else {
        source.textContent = "—";
      }
      row.append(source);
      body.append(row);
    });
  };
  async function loadSnapshot() {
    try {
      const response = await fetch("./data/public_snapshot.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Snapshot request failed: " + response.status);
      const snapshot = await response.json();
      const published = snapshot.release_status === "PUBLISHED";
      $("release-pill").textContent = published ? "PUBLIC RELEASE: PUBLISHED" : "PUBLIC RELEASE: NOT PUBLISHED";
      $("release-pill").className = "pill " + (published ? "pill-live" : "pill-hold");
      $("research-status").textContent = published ? (snapshot.research_status || "Published snapshot") : "Awaiting approved release";
      $("release-note").textContent = snapshot.public_note || "No market observations are being presented publicly until a snapshot has passed owner approval and data-quality checks.";
      $("approval-status").textContent = snapshot.approval && snapshot.approval.status === "APPROVED" ? "Approved" : "Pending";
      $("freshness-status").textContent = snapshot.data_status === "FRESH" ? "Fresh" : "Not available";
      $("as-of").textContent = "As of: " + dateText(snapshot.as_of_utc);
      $("generated-at").textContent = "Snapshot generated: " + dateText(snapshot.generated_at_utc);
      renderMetrics(snapshot.metrics || {});
      renderMarkets(snapshot.market_watch || []);
      const research = snapshot.latest_research || {};
      $("research-title").textContent = research.title || "No public research note released";
      $("research-summary").textContent = research.summary || "A research note will appear here only after review, source checks and explicit publication approval.";
      if (published && research.url && /^https:\/\//i.test(research.url)) {
        $("research-link").href = research.url;
        $("research-link").classList.remove("hidden");
      }
    } catch (error) {
      $("research-status").textContent = "Snapshot unavailable";
      $("release-note").textContent = "The public snapshot could not be loaded. No market values should be inferred from this page.";
      $("freshness-status").textContent = "Load error";
      $("generated-at").textContent = "Snapshot generated: unavailable";
      console.error(error);
    }
  }
  document.addEventListener("DOMContentLoaded", loadSnapshot);
})();