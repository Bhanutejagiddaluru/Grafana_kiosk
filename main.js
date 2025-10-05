// main.js — CSV plotter + auto-refresh + kiosk window support (no DOM FS in hard kiosk)
const CSV_PATH = 'sensor.csv';
const AUTO_REFRESH_MS = 30000;

// Detect "hard kiosk" mode from URL: http://localhost:8000/?kiosk=1
const HARD_KIOSK = new URLSearchParams(location.search).has('kiosk');

let chart;

// -------- CSV + Chart (unchanged from your working version) --------
async function fetchCSV(path = CSV_PATH) {
  const url = `${path}?t=${Date.now()}`; // cache-bust
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
  return await res.text();
}

function parseCSV(csvText) {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length <= 1) return [];
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = lines.slice(1).map(line => line.split(',').map(v => v.trim()));

  return rows.map(r => {
    const o = {};
    headers.forEach((h, i) => {
      o[h] = (h === 'timestamp') ? new Date(r[i]) : Number(r[i]);
    });
    return o;
  });
}

function makeOrUpdateChart(labels, values, label) {
  const ctx = document.getElementById('chart').getContext('2d');
  if (chart) {
    chart.data.labels = labels;
    chart.data.datasets[0].data = values;
    chart.data.datasets[0].label = label;
    chart.update();
    return;
  }
  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{ label, data: values, tension: 0.2, fill: false, pointRadius: 2 }]
    },
    options: {
      animation: false,
      scales: {
        x: { title: { display: true, text: 'Time' } },
        y: { title: { display: true, text: 'Value' } }
      }
    }
  });
}

async function loadAndRender(metric) {
  const csv = await fetchCSV();
  const data = parseCSV(csv).sort((a,b) => a.timestamp - b.timestamp);
  const labels = data.map(d => d.timestamp.toLocaleString());
  const values = data.map(d => d[metric]);
  makeOrUpdateChart(labels, values, metric);
}

function startAutoRefresh() {
  setInterval(() => {
    const metric = document.getElementById('metric').value;
    loadAndRender(metric).catch(console.error);
  }, AUTO_REFRESH_MS);
}

// -------- Fullscreen helpers (used only when NOT in hard kiosk) --------
async function enterFullscreen() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
  if (req) await req.call(el);
}
function isFullscreen() {
  return document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
}
function onFullscreenChange() {
  const btn = document.getElementById('kioskBtn');
  if (!btn) return;
  btn.textContent = isFullscreen() ? 'Exit Fullscreen (Esc)' : 'Enter Fullscreen';
}

document.addEventListener('DOMContentLoaded', () => {
  const metricSel = document.getElementById('metric');
  const reloadBtn = document.getElementById('reload');
  const kioskBtn  = document.getElementById('kioskBtn');
  const hintEl    = document.getElementById('hint');

  // Hide FS controls in hard kiosk (we rely on Edge window fullscreen)
  if (HARD_KIOSK) {
    if (kioskBtn) kioskBtn.style.display = 'none';
    if (hintEl) hintEl.style.display = 'none';
  } else {
    // Normal browser mode: allow DOM fullscreen (Esc will exit — cannot be disabled)
    kioskBtn?.addEventListener('click', async () => {
      if (isFullscreen()) {
        (document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen)?.call(document);
      } else {
        await enterFullscreen();
      }
    });
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
  }

  reloadBtn.addEventListener('click', () => {
    loadAndRender(metricSel.value).catch(err => alert('Error: ' + err.message));
  });

  loadAndRender(metricSel.value).then(startAutoRefresh).catch(console.error);
});
