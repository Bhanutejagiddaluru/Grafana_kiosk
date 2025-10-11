# Create the requested HTML and README files and save them for download.
html_content = """<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Server Resource Dashboard</title>
  <style>
    body {
      margin: 0;
      font-family: Arial, sans-serif;
      background: #0b0b0b;
      color: #eaeaea;
    }
    h1, h2 {
      text-align: center;
      margin: 20px 0;
    }
    iframe {
      width: 100%;
      height: 400px;
      border: none;
      border-radius: 12px;
      background: #111;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      padding: 12px 24px;
    }
    .grid iframe {
      height: 220px;
    }
  </style>
</head>
<body>

  <!-- Title -->
  <h1>Summary</h1>

  <!-- Section 1 -->
  <h2>Server Resource Overview</h2>
  <iframe
    id="grafanaFrame"
    src="http://dndev.dbaasnow.com/grafana/d-solo/mFOLSvH7z/host-metrics-summary?orgId=1&panelId=23&from=now-15m&to=now&kiosk&refresh=30s"
    allowfullscreen>
  </iframe>

  <!-- Section 2 -->
  <h2>CPU Busy</h2>
  <div class="grid">
    <iframe
      src="http://dndev.dbaasnow.com/grafana/d-solo/mFOLSvH7z/host-metrics-summary?orgId=1&panelId=52&from=now-15m&to=now&refresh=30s&timezone=browser&kiosk&theme=light&var-clustnm=409C062C3D36C0ABE063410E10AC0A21&var-srvrnm=dndevdb01.dbaasnow.com&var-diskdevices=%5Ba-z%5D%2B%7Cnvme%5B0-9%5D%2Bn%5B0-9%5D%2B">
    </iframe>

    <iframe
      src="http://dndev.dbaasnow.com/grafana/d-solo/mFOLSvH7z/host-metrics-summary?orgId=1&panelId=52&from=now-15m&to=now&refresh=30s&timezone=browser&kiosk&theme=light&var-clustnm=409C062C3D36C0ABE063410E10AC0A21&var-srvrnm=dndevdb05.dbaasnow.com&var-diskdevices=%5Ba-z%5D%2B%7Cnvme%5B0-9%5D%2Bn%5B0-9%5D%2B">
    </iframe>

    <iframe
      src="http://dndev.dbaasnow.com/grafana/d-solo/mFOLSvH7z/host-metrics-summary?orgId=1&panelId=52&from=now-15m&to=now&refresh=30s&timezone=browser&kiosk&theme=light&var-clustnm=409C062C3D36C0ABE063410E10AC0A21&var-srvrnm=dndevdb10.dbaasnow.com&var-diskdevices=%5Ba-z%5D%2B%7Cnvme%5B0-9%5D%2Bn%5B0-9%5D%2B">
    </iframe>
  </div>

  <!-- Section 3 -->
  <h2>Memory Usage</h2>
  <div class="grid">
    <iframe
      src="http://dndev.dbaasnow.com/grafana/d-solo/mFOLSvH7z/host-metrics-summary?orgId=1&panelId=48&from=now-15m&to=now&refresh=30s&timezone=browser&kiosk&theme=light&var-clustnm=409C062C3D36C0ABE063410E10AC0A21&var-srvrnm=dndevdb01.dbaasnow.com&var-diskdevices=%5Ba-z%5D%2B%7Cnvme%5B0-9%5D%2Bn%5B0-9%5D%2B">
    </iframe>

    <iframe
      src="http://dndev.dbaasnow.com/grafana/d-solo/mFOLSvH7z/host-metrics-summary?orgId=1&panelId=48&from=now-15m&to=now&refresh=30s&timezone=browser&kiosk&theme=light&var-clustnm=409C062C3D36C0ABE063410E10AC0A21&var-srvrnm=dndevdb05.dbaasnow.com&var-diskdevices=%5Ba-z%5D%2B%7Cnvme%5B0-9%5D%2Bn%5B0-9%5D%2B">
    </iframe>

    <iframe
      src="http://dndev.dbaasnow.com/grafana/d-solo/mFOLSvH7z/host-metrics-summary?orgId=1&panelId=48&from=now-15m&to=now&refresh=30s&timezone=browser&kiosk&theme=light&var-clustnm=409C062C3D36C0ABE063410E10AC0A21&var-srvrnm=dndevdb10.dbaasnow.com&var-diskdevices=%5Ba-z%5D%2B%7Cnvme%5B0-9%5D%2Bn%5B0-9%5D%2B">
    </iframe>
  </div>

</body>
</html>
"""

readme_md = """# Public Panel Embedding – Notes

**Short answer:** yes — more `d-solo` iframes = more load (on the browser, Grafana, and your data sources). The method works, but here are the trade-offs and how to mitigate them.

## What’s happening under the hood

- **Each iframe runs its own queries.** If you have *N* iframes and each panel runs *Q* queries every *R* seconds, you trigger roughly **(N × Q) / R** queries per second.  
  **Example:** 9 iframes × 3 queries × refresh 30s ≈ **27 queries / 30s** → **54/min**.
- **Grafana backend load:** more concurrent queries, more CPU/mem on Grafana, and higher fan-out to data sources (Prometheus, Loki, SQL, etc.).
- **Data source load:** every refresh hits the source again (unless you have caching). Spikes if many viewers open the page.
- **Browser cost:** each iframe is an independent app view (JS execution, DOM, rendering). Many iframes can cause jank on modest devices/TVs.
- **Network overhead:** request duplication (auth, cookies, TLS handshakes). Caching helps, but queries still execute.
- **Coordination limits:** you can’t truly “share” state across iframes (time range, variables) except via URL params; every iframe still refreshes separately.

## When it becomes a problem

- Typically fine for **3–9** iframes updating every **15–60s**.  
- Starts hurting at **>12–16** iframes or **refresh < 10s**, or if panels are heavy (long lookback, complex PromQL/SQL, transformations).

## Mitigations (keep it snappy & safe)

1. **Use relative time + sane refresh:** `from=now-15m&to=now&refresh=30s` (you’re already doing this). Avoid hard timestamps.
2. **Nudge heavy work to sources:** enable/lean on **result caching** (Grafana Enterprise query caching, Prometheus query range caching, DB caching/proxy).
3. **Reduce query cost:**
   - Shorter lookback (e.g., `now-5m` for sparkline tiles).
   - Use recording rules/materialized views.
   - Avoid per-panel transformations that re-scan big ranges.
4. **Stagger refreshes:** don’t make all iframes refresh at the same instant.  
   - Remove `&refresh=30s` from the URL and let your **host page** reload each iframe on an offset.
5. **Lazy-load below the fold:** only load panels once scrolled into view.
6. **Consolidate panels:** where possible, put multiple metrics on one Grafana panel (or a row) and embed fewer iframes.
7. **Front with a reverse proxy cache:** short-TTL caching (e.g., 5–15s) on the `/d-solo/…` path can dramatically cut burst load for many viewers.
8. **Cap FPS:** avoid very fast refreshes (<10s) for public pages.

## Drop-in tweaks for your page

### A) Lazy loading (zero code change to Grafana)
```html
<iframe
  loading="lazy"
  src=".../d-solo/...&from=now-15m&to=now&kiosk&refresh=30s"
  width="100%" height="220" frameborder="0">
</iframe>
