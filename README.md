# Grafana Kiosk – CSV Sensor Dashboard (Windows 11)

A super-simple, kiosk-friendly setup for visualizing **sensor data in CSV**:
- A tiny **two-file website**: `index.html` + `main.js` (no build tools).
- A `sensor.csv` with 5 metrics: **temperature, humidity, moisture, smoke, LDR light**.
- Optional **live simulation**: append a new data row every minute (PowerShell or Python).
- Optional **Grafana** integration using a CSV datasource or any time-series DB.
- **True kiosk** on Windows via Edge/Chrome/Firefox without relying on the Fullscreen API (so **Esc** won’t exit).

> Tested on Windows 11. Folder used in examples: `D:\DBaasNow\Tasks\Grafana_Kiosk\`

---

## Table of Contents
- [Features](#features)
- [Folder Structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Quick Start (Website)](#quick-start-website)
- [Run in Kiosk Mode (No Esc Exit)](#run-in-kiosk-mode-no-esc-exit)
  - [Microsoft Edge](#microsoft-edge)
  - [Google Chrome](#google-chrome)
  - [Mozilla Firefox](#mozilla-firefox)
- [Live Data Simulation (Optional)](#live-data-simulation-optional)
  - [PowerShell Simulator](#powershell-simulator)
  - [Python Simulator](#python-simulator)
- [CSV Format](#csv-format)
- [indexhtml](#indexhtml)
- [mainjs](#mainjs)
- [Grafana Integration (Optional)](#grafana-integration-optional)
- [Troubleshooting / FAQ](#troubleshooting--faq)
- [Notes for Production / Security](#notes-for-production--security)
- [License](#license)

---

## Features
- **Zero-dependency viewer**: static `index.html` + `main.js` reading `sensor.csv` via `fetch()`.
- **Auto-refresh**: chart updates every 30s by default (editable in `main.js`).
- **Metric switcher**: dropdown to pick `temperature_c`, `humidity_pct`, `moisture_adc`, `smoke_index`, or `ldr_level`.
- **Kiosk mode** without relying on the browser Fullscreen API, so **Esc** does not exit (close with **Alt+F4**).
- **Works offline** on LAN: serve files locally with `python -m http.server`.
- **Optional Grafana**: visualize the same CSV or ingest into a time-series DB for richer dashboards.

---

## Folder Structure
Recommended layout (you already have this):
```
D:\DBaasNow\Tasks\Grafana_Kiosk\
  ├─ index.html
  ├─ main.js
  ├─ sensor.csv
  ├─ simulate.ps1        (optional – PowerShell appender)
  ├─ simulate.py         (optional – Python appender)
  ├─ start_kiosk.bat     (optional – Edge kiosk launcher)
  └─ start_kiosk_chrome.bat (optional – Chrome kiosk launcher)
```

---

## Prerequisites
- **Windows 11**
- **Python 3.x** (for serving files and optional simulator)
- One of these browsers installed:
  - Microsoft **Edge**
  - Google **Chrome**
  - Mozilla **Firefox**
- (Optional) **Grafana** installed and running at `http://localhost:3000`

---

## Quick Start (Website)
1. Put `index.html`, `main.js`, and `sensor.csv` into `D:\DBaasNow\Tasks\Grafana_Kiosk\`.
2. Open a terminal and run:
   ```powershell
   cd D:\DBaasNow\Tasks\Grafana_Kiosk
   python -m http.server 8000
   ```
3. Visit `http://localhost:8000` in your browser. You should see the chart and a metric dropdown.
4. The page auto-refreshes every 30 seconds to pick up new CSV rows.

> If you open `index.html` directly via `file://`, `fetch()` may fail due to browser security. Always use an HTTP server.

---

## Run in Kiosk Mode (No Esc Exit)
We avoid the DOM Fullscreen API and instead launch the browser in **kiosk window** with a special flag in the URL (`?kiosk=1`). This removes browser chrome and fills the screen, while **Esc does nothing**. To close the window, use **Alt+F4**.

### Microsoft Edge
```bat
"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --kiosk "http://localhost:8000/?kiosk=1" --edge-kiosk-type=fullscreen
```
- Use this in a Run dialog, PowerShell, or a `.bat` file.

### Google Chrome
```bat
"C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk --app="http://localhost:8000/?kiosk=1"
```
If needed:
```bat
"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" --kiosk --app="http://localhost:8000/?kiosk=1"
```

### Mozilla Firefox
```bat
"C:\Program Files\Mozilla Firefox\firefox.exe" -kiosk "http://localhost:8000/?kiosk=1"
```
(For 32‑bit Firefox, use `C:\Program Files (x86)\Mozilla Firefox\firefox.exe`.)

> Tip: Create a `start_kiosk_*.bat` file to run the server and launch your preferred browser in one click.

---

## Live Data Simulation (Optional)
Append a new sensor row every minute to `sensor.csv` to simulate live data.

### PowerShell Simulator
Save as `simulate.ps1`:
```powershell
# simulate.ps1 — append a new sensor row every minute
# Run:  .\simulate.ps1   (Ctrl+C to stop)
$csvPath = "D:\DBaasNow\Tasks\Grafana_Kiosk\sensor.csv"

if (-not (Test-Path $csvPath)) {
  "timestamp,temperature_c,humidity_pct,moisture_adc,smoke_index,ldr_level" | Out-File -FilePath $csvPath -Encoding utf8
}

while ($true) {
  $now = (Get-Date).ToString("s")  # 2025-10-04T22:30:00
  $temp = [Math]::Round((20 + 10 * (Get-Random -Minimum 0.0 -Maximum 1.0)), 1)
  $hum  = [Math]::Round((40 + 30 * (Get-Random -Minimum 0.0 -Maximum 1.0)), 1)
  $mois = [Math]::Round((250 + 550 * (Get-Random -Minimum 0.0 -Maximum 1.0)))
  $smok = [Math]::Round((0.05 + 0.35 * (Get-Random -Minimum 0.0 -Maximum 1.0)), 3)
  $ldr  = [Math]::Round((300 + 700 * (Get-Random -Minimum 0.0 -Maximum 1.0)))
  $line = "$now,$temp,$hum,$mois,$smok,$ldr"
  Add-Content -Path $csvPath -Value $line -Encoding utf8
  Write-Host "Appended: $line"
  Start-Sleep -Seconds 60
}
```

### Python Simulator
Save as `simulate.py`:
```python
# simulate.py — append a new sensor row every minute
# Run:  python simulate.py   (Ctrl+C to stop)
import csv, os, random, time
from datetime import datetime

CSV_PATH = r"D:\DBaasNow\Tasks\Grafana_Kiosk\sensor.csv"

need_header = not os.path.exists(CSV_PATH) or os.path.getsize(CSV_PATH) == 0
with open(CSV_PATH, "a", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    if need_header:
        w.writerow(["timestamp","temperature_c","humidity_pct","moisture_adc","smoke_index","ldr_level"])

while True:
    now = datetime.now().strftime("%Y-%m-%dT%H:%M:%S")
    temperature_c = round(20 + 10 * random.random(), 1)
    humidity_pct  = round(40 + 30 * random.random(), 1)
    moisture_adc  = round(250 + 550 * random.random())
    smoke_index   = round(0.05 + 0.35 * random.random(), 3)
    ldr_level     = round(300 + 700 * random.random())

    row = [now, temperature_c, humidity_pct, moisture_adc, smoke_index, ldr_level]
    with open(CSV_PATH, "a", newline="", encoding="utf-8") as f:
        csv.writer(f).writerow(row)
    print("Appended:", row)
    time.sleep(60)
```

> You can run both the simulator and `python -m http.server 8000` in separate terminals.

---

## CSV Format
Header and example rows (35 days sample used earlier):
```csv
timestamp,temperature_c,humidity_pct,moisture_adc,smoke_index,ldr_level
2025-08-31,25.7,67.0,500,0.2,900
2025-09-01,29.1,64.7,660,0.343,812
2025-09-02,30.2,58.7,746,0.288,600
...
```
- `timestamp`: ISO-like date/time is preferred (`YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SS`).
- Other columns are numeric (float or int).

---

## indexhtml
> Minimal dark, kiosk-friendly layout with a small header and a single canvas.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Sensor Kiosk</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <style>
    :root { color-scheme: dark; }
    html, body {
      margin: 0; height: 100%;
      background: #0b0b0b; color: #e6e6e6;
      font-family: system-ui, Segoe UI, Arial, sans-serif;
      overflow: hidden;
    }
    header {
      position: fixed; inset: 0 0 auto 0; height: 56px; display: flex;
      align-items: center; gap: 12px; padding: 0 16px;
      background: rgba(0,0,0,0.55); backdrop-filter: blur(6px);
      border-bottom: 1px solid rgba(255,255,255,0.07);
      z-index: 5;
    }
    header h1 { font-size: 16px; font-weight: 600; margin: 0; opacity: 0.9; }
    header .spacer { flex: 1; }
    header select, header button {
      height: 32px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.12);
      background: rgba(255,255,255,0.06); color: #fff; padding: 0 10px;
    }
    header button:hover, header select:hover { background: rgba(255,255,255,0.12); }
    .stage { position: fixed; inset: 56px 0 0 0; display: grid; place-items: center; }
    canvas { width: 98vw; height: 88vh; }
    #hint {
      position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%);
      font-size: 12px; color: #bbb; opacity: 0.75;
      background: rgba(0,0,0,0.5); padding: 6px 10px; border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.08); z-index: 5;
    }
  </style>
</head>
<body>
  <header>
    <h1>Sensor Kiosk</h1>
    <div class="spacer"></div>

    <label for="metric" style="font-size:12px;opacity:.8;">Metric</label>
    <select id="metric">
      <option value="temperature_c">temperature_c</option>
      <option value="humidity_pct">humidity_pct</option>
      <option value="moisture_adc">moisture_adc</option>
      <option value="smoke_index">smoke_index</option>
      <option value="ldr_level">ldr_level</option>
    </select>

    <button id="reload" title="Reload CSV">Reload</button>
    <button id="kioskBtn" title="Enter Fullscreen (Esc to exit)">Enter Fullscreen</button>
  </header>

  <div class="stage">
    <canvas id="chart"></canvas>
  </div>

  <div id="hint">Tip: click “Enter Fullscreen” for kiosk mode • Press Esc to exit</div>

  <script src="main.js"></script>
</body>
</html>
```

---

## mainjs
> Supports both **normal browser** (DOM fullscreen allowed) and **hard kiosk** (`?kiosk=1`) where the fullscreen button/hint are hidden and Esc won’t exit.

```javascript
// main.js — CSV plotter + auto-refresh + kiosk window support (no DOM FS in hard kiosk)
const CSV_PATH = 'sensor.csv';
const AUTO_REFRESH_MS = 30000;

// Detect "hard kiosk" mode from URL: http://localhost:8000/?kiosk=1
const HARD_KIOSK = new URLSearchParams(location.search).has('kiosk');

let chart;

// -------- CSV + Chart --------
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

// -------- Fullscreen (only for normal browser mode) --------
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

  if (HARD_KIOSK) {
    // Hide FS controls; rely on browser's kiosk window
    if (kioskBtn) kioskBtn.style.display = 'none';
    if (hintEl) hintEl.style.display = 'none';
  } else {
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
```

---

## Grafana Integration (Optional)
You can visualize the same `sensor.csv` in Grafana using a CSV datasource or ingest the data into a time-series database.

**Option A: CSV Datasource plugin (quick)**
1. Install the plugin (PowerShell as Administrator):
   ```powershell
   grafana-cli.exe plugins install marcusolsson-csv-datasource
   ```
2. Enable local mode in `grafana.ini` (or `conf\custom.ini`):
   ```ini
   [plugin.marcusolsson-csv-datasource]
   allow_local_mode = true
   ```
3. Restart the Grafana service.
4. In Grafana → **Configuration → Data sources → Add data source → CSV**:
   - **URL**: `http://localhost:8000/sensor.csv`  (or a local path if using local mode)
   - **Time column**: `timestamp` (RFC 3339 / ISO-like)
5. Create a dashboard panel → choose the datasource → select fields (e.g., `temperature_c`) → set panel **Refresh** to `30s` or `1m`.

**Option B: Time-Series DB (robust)**
- Ingest CSV into **InfluxDB** (via Telegraf or `influx write`).
- Add InfluxDB as a Grafana datasource for advanced queries/alerts.

---

## Troubleshooting / FAQ
**Q: The page says it can’t fetch `sensor.csv`.**  
A: Don’t open `index.html` with `file://`. Run: `python -m http.server 8000` and browse `http://localhost:8000`.

**Q: Kiosk works in Edge/Chrome/Firefox, but how do I exit?**  
A: Use **Alt+F4** to close the kiosk window. (Esc only exits the DOM Fullscreen API, which we’re not using in `?kiosk=1` mode.)

**Q: Chrome didn’t open in kiosk.**  
A: Close Chrome first: `taskkill /IM chrome.exe /F`, then run the kiosk command again. Use the correct path to `chrome.exe`.

**Q: CSV types look wrong in Grafana.**  
A: Ensure header names match and `timestamp` is parseable (ISO format). Set types/format in the CSV datasource options if needed.

**Q: Port 8000 is in use.**  
A: Either close the other process or run `python -m http.server 8080` and update your kiosk URL to `http://localhost:8080/?kiosk=1`.

---

## Notes for Production / Security
- This repo is meant for **local demos / kiosks**. If exposed to a network, use a proper static server and restrict access.
- Consider Windows **Assigned Access** or a locked account profile for unattended kiosks.
- Use a time-series DB for **long-term storage** and Grafana for enterprise dashboards/alerts.

---

## License
No license specified. For open-source distribution, consider adding an SPDX identifier (e.g., MIT) and a `LICENSE` file.
