(() => {
  const $ = (id) => document.getElementById(id);
  const fmt = (value, digits = 2) => {
    if (value === null || value === undefined || value === "") return "—";
    return new Intl.NumberFormat("id-ID", { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(value);
  };
  const dateText = (value) => {
    if (!value) return "belum diterbitkan";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "timestamp tidak valid" : new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long", timeStyle: "short" }).format(date) + " WIB";
  };
  const makeCell = (text) => {
    const cell = document.createElement("td");
    cell.textContent = text;
    return cell;
  };
  const renderMetrics = (metrics) => {
    const labels = [
      ["gold_spot_usd_oz", "Harga Emas spot · XAUUSD", "USD/ons", 2],
      ["dxy", "Dolar AS · DXY", "indeks", 2],
      ["us10y_nominal_pct", "Imbal hasil nominal AS 10 tahun", "%", 3],
      ["us10y_real_pct", "Imbal hasil riil AS 10 tahun", "%", 3],
      ["vix", "Volatilitas saham · VIX", "indeks", 2],
      ["gold_etf_flow_usd", "Arus bersih ETF Emas", "USD", 0]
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
      note.textContent = metric.value === null || metric.value === undefined ? (metric.freshness || "Belum tersedia") : (metric.unit || unit) + " · " + (metric.freshness || "kebaruan data belum diketahui");
      card.append(name, value, note);
      grid.append(card);
    });
  };
  const renderMarkets = (items) => {
    const body = $("market-table");
    body.replaceChildren();
    if (!Array.isArray(items) || items.length === 0) {
      const row = document.createElement("tr");
      const cell = makeCell("Belum ada observasi pasar publik yang disetujui.");
      cell.colSpan = 5;
      cell.className = "empty-cell";
      row.append(cell);
      body.append(row);
      return;
    }
    items.forEach((item) => {
      const row = document.createElement("tr");
      row.append(makeCell(item.label || item.id || "Tidak diberi label"));
      row.append(makeCell(item.value === null || item.value === undefined ? "—" : fmt(item.value, 4) + (item.unit ? " " + item.unit : "")));
      row.append(makeCell(item.change_pct === null || item.change_pct === undefined ? "—" : fmt(item.change_pct, 2) + "%"));
      row.append(makeCell(item.freshness || "tidak diketahui"));
      const source = document.createElement("td");
      if (item.source_url && /^https:\/\//i.test(item.source_url)) {
        const link = document.createElement("a");
        link.className = "source-link";
        link.href = item.source_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = item.source_label || "Buka sumber";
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
      if (!response.ok) throw new Error("Permintaan snapshot gagal: " + response.status);
      const snapshot = await response.json();
      const published = snapshot.release_status === "PUBLISHED";
      $("release-pill").textContent = published ? "RILIS PUBLIK: SUDAH DITERBITKAN" : "RILIS PUBLIK: BELUM DITERBITKAN";
      $("release-pill").className = "pill " + (published ? "pill-live" : "pill-hold");
      $("research-status").textContent = published ? (snapshot.research_status || "Snapshot telah diterbitkan") : "Menunggu persetujuan publikasi";
      $("release-note").textContent = snapshot.public_note || "Belum ada observasi pasar yang ditampilkan kepada publik sebelum snapshot mendapat persetujuan pemilik dan lolos pemeriksaan kualitas data.";
      $("approval-status").textContent = snapshot.approval && snapshot.approval.status === "APPROVED" ? "Disetujui" : "Menunggu";
      $("freshness-status").textContent = snapshot.data_status === "FRESH" ? "Terkini" : (snapshot.data_status === "DELAYED" ? "Tertunda · snapshot historis" : "Belum tersedia");
      $("as-of").textContent = "Data per: " + dateText(snapshot.as_of_utc);
      $("generated-at").textContent = "Snapshot dibuat: " + dateText(snapshot.generated_at_utc);
      renderMetrics(snapshot.metrics || {});
      renderMarkets(snapshot.market_watch || []);
      const research = snapshot.latest_research || {};
      $("research-title").textContent = research.title || "Belum ada catatan riset yang diterbitkan";
      $("research-summary").textContent = research.summary || "Catatan riset hanya akan ditampilkan setelah peninjauan, pemeriksaan sumber, dan persetujuan publikasi secara eksplisit.";
      if (published && research.url && /^https:\/\//i.test(research.url)) {
        $("research-link").href = research.url;
        $("research-link").classList.remove("hidden");
      }
    } catch (error) {
      $("research-status").textContent = "Snapshot tidak tersedia";
      $("release-note").textContent = "Snapshot publik tidak dapat dimuat. Jangan menyimpulkan nilai pasar apa pun dari halaman ini.";
      $("freshness-status").textContent = "Gagal memuat";
      $("generated-at").textContent = "Snapshot dibuat: tidak tersedia";
      console.error(error);
    }
  }
  document.addEventListener("DOMContentLoaded", loadSnapshot);
})();