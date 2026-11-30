(() => {
  const $ = (id) => document.getElementById(id);

  const translations = {"id":{"brand":"MAKRO GLOBAL","brandSub":"RISET INTERMARKET","navOverview":"Ikhtisar","navMarkets":"Pasar","navResearch":"Riset","navMethod":"Metodologi","edition":"RILIS PUBLIK","heroEyebrow":"ARUS MODAL · REZIM MAKRO · TRANSMISI KE EMAS","heroTitle":"Dasbor Makro Global &amp;<br><span>Intermarket</span>","intro":"Tampilan riset terstruktur untuk menelusuri bagaimana likuiditas, kondisi pendanaan, dan alokasi lintas aset dapat memengaruhi Emas (XAUUSD).","researchStatusLabel":"STATUS RISET","metricNote":"Hanya data snapshot publik yang telah disetujui yang ditampilkan di sini. Nilai kosong berarti belum tersedia, bukan nol.","marketNote":"Harga, imbal hasil, arus dana, dan posisi pasar adalah jenis data yang berbeda dan tidak boleh disamakan.","thInstrument":"Instrumen / kelompok data","thLatest":"Terbaru","thChange":"Perubahan","thFreshness":"Kebaruan data","thSource":"Sumber","latestResearch":"RISET TERBARU YANG DISETUJUI","openResearch":"Buka catatan riset ↗","thesisControl":"KENDALI TESIS","evidenceFirst":"Bukti sebelum narasi","thesis1":"Pisahkan data arus dana langsung dari proksi harga dan posisi pasar.","thesis2":"Catat sumber, waktu observasi, frekuensi, dan kebaruan data.","thesis3":"Tampilkan bukti pendukung maupun bukti yang berlawanan.","thesis4":"Jelaskan mekanisme transmisi, jangka waktu, dan kondisi pembatalan tesis.","howToRead":"CARA MEMBACA DASBOR INI","methodTitle":"Metodologi &amp; batasan","method1Title":"Utamakan arus modal","method1Text":"Identifikasi sumber, tujuan, instrumen, periode, dan cakupan arus dana yang terukur sebelum menggunakan proksi harga pasar.","method2Title":"Transmisi ke Emas","method2Text":"Jelaskan bagaimana imbal hasil, USD, pendanaan, risiko, serta kondisi permintaan dan penawaran dapat memengaruhi XAUUSD dalam jangka waktu tertentu.","method3Title":"Kualitas bukti","method3Text":"Tampilkan timestamp dan kebaruan data. Data tertunda, usang, atau tidak serempak harus diberi label dan tidak boleh dianggap sebagai data langsung.","method4Title":"Bukan sinyal trading","method4Text":"Ini adalah dasbor riset, bukan layanan sinyal beli/jual, instruksi eksekusi, atau saran investasi yang dipersonalisasi.","footerBrand":"RISET MAKRO GLOBAL &amp; INTERMARKET","footerText":"Halaman publikasi · XAUUSD merupakan fokus utama riset."},"en":{"brand":"GLOBAL MACRO","brandSub":"INTERMARKET RESEARCH","navOverview":"Overview","navMarkets":"Markets","navResearch":"Research","navMethod":"Methodology","edition":"PUBLIC RELEASE","heroEyebrow":"CAPITAL FLOWS · MACRO REGIME · GOLD TRANSMISSION","heroTitle":"Global Macro &amp;<br><span>Intermarket Dashboard</span>","intro":"A structured research view tracing how liquidity, funding conditions, and cross-asset allocation may affect Gold (XAUUSD).","researchStatusLabel":"RESEARCH STATUS","metricNote":"Only approved public snapshot data is displayed here. A blank value means unavailable, not zero.","marketNote":"Prices, yields, capital flows, and market positioning are different types of data and must not be conflated.","thInstrument":"Instrument / data group","thLatest":"Latest","thChange":"Change","thFreshness":"Data freshness","thSource":"Source","latestResearch":"LATEST APPROVED RESEARCH","openResearch":"Open research note ↗","thesisControl":"THESIS CONTROL","evidenceFirst":"Evidence before narrative","thesis1":"Separate direct capital-flow data from price and positioning proxies.","thesis2":"Record the source, observation time, frequency, and data freshness.","thesis3":"Show both supporting and contradictory evidence.","thesis4":"Explain the transmission mechanism, time horizon, and thesis invalidation conditions.","howToRead":"HOW TO READ THIS DASHBOARD","methodTitle":"Methodology &amp; limitations","method1Title":"Prioritize capital flows","method1Text":"Identify the source, destination, instrument, period, and coverage of measured flows before using market-price proxies.","method2Title":"Transmission to Gold","method2Text":"Explain how yields, the USD, funding, risk, and supply-demand conditions may affect XAUUSD over a defined horizon.","method3Title":"Evidence quality","method3Text":"Show timestamps and data freshness. Delayed, stale, or asynchronous data must be labelled and must not be presented as live data.","method4Title":"Not a trading signal","method4Text":"This is a research dashboard, not a buy/sell signal service, execution instruction, or personalized investment advice.","footerBrand":"GLOBAL MACRO &amp; INTERMARKET RESEARCH","footerText":"Public release page · XAUUSD is the primary research focus."}};
  let language = "id";
  const applyLanguage = () => {
    document.documentElement.lang = language;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.dataset.i18n;
      if (translations[language][key]) node.innerHTML = translations[language][key];
    });
    $("language-toggle").textContent = language === "id" ? "EN" : "ID";
    $("language-toggle").setAttribute("aria-label", language === "id" ? "Switch to English" : "Beralih ke Bahasa Indonesia");
    if (window.currentSnapshot) renderSnapshot(window.currentSnapshot);
  };
  $("language-toggle").addEventListener("click", () => {
    language = language === "id" ? "en" : "id";
    applyLanguage();
  });

  const fmt = (value, digits = 2) => {
    if (value === null || value === undefined || value === "") return "—";
    return new Intl.NumberFormat(language === "id" ? "id-ID" : "en-US", { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(value);
  };
  const dateText = (value) => {
    if (!value) return "belum diterbitkan";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "timestamp tidak valid" : new Intl.DateTimeFormat(language === "id" ? "id-ID" : "en-US", { timeZone: "Asia/Jakarta", dateStyle: "long", timeStyle: "short" }).format(date) + " WIB";
  };
  const makeCell = (text) => {
    const cell = document.createElement("td");
    cell.textContent = text;
    return cell;
  };
  const renderMetrics = (metrics) => {
    const labels = [
      ["gold_spot_usd_oz", "Harga Emas spot · XAUUSD", "Spot Gold · XAUUSD", "USD/ons", 2],
      ["dxy", "Dolar AS · DXY", "U.S. Dollar · DXY", "index", 2],
      ["us10y_nominal_pct", "Imbal hasil nominal AS 10 tahun", "U.S. 10-year nominal yield", "%", 3],
      ["us10y_real_pct", "Imbal hasil riil AS 10 tahun", "U.S. 10-year real yield", "%", 3],
      ["vix", "Volatilitas saham · VIX", "Equity volatility · VIX", "index", 2],
      ["gold_etf_flow_usd", "Arus bersih ETF Emas", "Gold ETF net flows", "USD", 0]
    ];
    const grid = $("metric-grid");
    grid.replaceChildren();
    labels.forEach(([key, labelId, labelEn, unit, digits]) => {
      const metric = metrics && metrics[key] ? metrics[key] : {};
      const card = document.createElement("article");
      card.className = "metric-card";
      const name = document.createElement("span");
      name.textContent = language === "id" ? labelId : labelEn;
      const value = document.createElement("strong");
      value.textContent = metric.value === null || metric.value === undefined ? "—" : fmt(metric.value, digits);
      const note = document.createElement("small");
      note.textContent = metric.value === null || metric.value === undefined ? (language === "id" ? (metric.freshness_id || metric.freshness || "Belum tersedia") : (metric.freshness_en || metric.freshness || "Not available")) : (metric.unit || unit) + " · " + (language === "id" ? (metric.freshness_id || metric.freshness || "kebaruan data belum diketahui") : (metric.freshness_en || metric.freshness || "data freshness unknown"));
      card.append(name, value, note);
      grid.append(card);
    });
  };
  const renderMarkets = (items) => {
    const body = $("market-table");
    body.replaceChildren();
    if (!Array.isArray(items) || items.length === 0) {
      const row = document.createElement("tr");
      const cell = makeCell(language === "id" ? "Belum ada observasi pasar publik yang disetujui." : "No approved public market observations are available.");
      cell.colSpan = 5;
      cell.className = "empty-cell";
      row.append(cell);
      body.append(row);
      return;
    }
    items.forEach((item) => {
      const row = document.createElement("tr");
      row.append(makeCell((language === "id" ? item.label_id : item.label_en) || item.label || item.id || (language === "id" ? "Tidak diberi label" : "Unlabelled")));
      row.append(makeCell(item.value === null || item.value === undefined ? "—" : fmt(item.value, 4) + (item.unit ? " " + item.unit : "")));
      row.append(makeCell(item.change_pct === null || item.change_pct === undefined ? "—" : fmt(item.change_pct, 2) + "%"));
      row.append(makeCell((language === "id" ? (item.freshness_id || item.freshness) : (item.freshness_en || item.freshness)) || (language === "id" ? "tidak diketahui" : "unknown")));
      const source = document.createElement("td");
      if (item.source_url && /^https:\/\//i.test(item.source_url)) {
        const link = document.createElement("a");
        link.className = "source-link";
        link.href = item.source_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = item.source_label || (language === "id" ? "Buka sumber" : "Open source");
        source.append(link);
      } else {
        source.textContent = "—";
      }
      row.append(source);
      body.append(row);
    });
  };
  function renderSnapshot(snapshot) {
    window.currentSnapshot = snapshot;
      const published = snapshot.release_status === "PUBLISHED";
      $("release-pill").textContent = published ? (language === "id" ? "RILIS PUBLIK: SUDAH DITERBITKAN" : "PUBLIC RELEASE: PUBLISHED") : (language === "id" ? "RILIS PUBLIK: BELUM DITERBITKAN" : "PUBLIC RELEASE: NOT PUBLISHED");
      $("release-pill").className = "pill " + (published ? "pill-live" : "pill-hold");
      $("research-status").textContent = published ? (language === "id" ? (snapshot.research_status_id || snapshot.research_status || "Snapshot telah diterbitkan") : (snapshot.research_status_en || snapshot.research_status || "Snapshot published")) : (language === "id" ? "Menunggu persetujuan publikasi" : "Awaiting publication approval");
      $("release-note").textContent = (language === "id" ? (snapshot.public_note_id || snapshot.public_note) : (snapshot.public_note_en || snapshot.public_note)) || (language === "id" ? "Belum ada observasi pasar yang disetujui." : "No approved public observations yet.");
      $("approval-status").textContent = snapshot.approval && snapshot.approval.status === "APPROVED" ? (language === "id" ? "Disetujui" : "Approved") : (language === "id" ? "Menunggu" : "Pending");
      $("freshness-status").textContent = snapshot.data_status === "FRESH" ? (language === "id" ? "Terkini" : "Current") : (snapshot.data_status === "DELAYED" ? (language === "id" ? "Tertunda · snapshot historis" : "Delayed · historical snapshot") : (language === "id" ? "Belum tersedia" : "Unavailable"));
      $("as-of").textContent = (language === "id" ? "Data per: " : "Data as of: ") + dateText(snapshot.as_of_utc);
      $("generated-at").textContent = (language === "id" ? "Snapshot dibuat: " : "Snapshot generated: ") + dateText(snapshot.generated_at_utc);
      renderMetrics(snapshot.metrics || {});
      renderMarkets(snapshot.market_watch || []);
      const research = snapshot.latest_research || {};
      $("research-title").textContent = (language === "id" ? (research.title_id || research.title) : (research.title_en || research.title)) || (language === "id" ? "Belum ada catatan riset yang diterbitkan" : "No research note has been published");
      $("research-summary").textContent = (language === "id" ? (research.summary_id || research.summary) : (research.summary_en || research.summary)) || (language === "id" ? "Catatan riset menunggu persetujuan." : "Research note is awaiting approval.");
      if (published && research.url && /^https:\/\//i.test(research.url)) {
        $("research-link").href = research.url;
        $("research-link").classList.remove("hidden");
      }
  }
  async function loadSnapshot() {
    try {
      const response = await fetch("./data/public_snapshot.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Snapshot request failed: " + response.status);
      renderSnapshot(await response.json());
      applyLanguage();
    } catch (error) {
      $("research-status").textContent = language === "id" ? "Snapshot tidak tersedia" : "Snapshot unavailable";
      $("release-note").textContent = language === "id" ? "Snapshot publik tidak dapat dimuat. Jangan menyimpulkan nilai pasar apa pun dari halaman ini." : "The public snapshot could not be loaded. Do not infer market values from this page.";
      $("freshness-status").textContent = language === "id" ? "Gagal memuat" : "Failed to load";
      $("generated-at").textContent = language === "id" ? "Snapshot dibuat: tidak tersedia" : "Snapshot generated: unavailable";
      console.error(error);
    }
  }
  document.addEventListener("DOMContentLoaded", loadSnapshot);
})();