# Grafana Embedded Dashboard Lockdown Guide

## 🧩 Problem Statement
When embedding Grafana dashboards via `<iframe>` using query parameters such as `&kiosk`, `&kiosk=tv`, or `&kiosk=full`, users can still press **Esc** to exit kiosk mode and navigate to other dashboards. This behavior prevents a truly locked-down, view-only display for public or controlled environments (e.g., TV displays, kiosk screens, or embedded monitoring sites).

## 🔍 Source of Investigation
We reviewed the following official and community sources:
- [Grafana GitHub Issue #13706](https://github.com/grafana/grafana/issues/13706) – *"IFrame dashboard and prevent any navigation"*
- Discussion thread (June 2024): users suggested **Externally Shared Dashboards (Public Dashboards)** as the modern solution.
- Linked issue [#67346](https://github.com/grafana/grafana/issues/67346) – *Public dashboards: template variable support*.
- Grafana official documentation for feature toggles and dashboard sharing.

## 🧠 Approach and Findings
### 1. Old Kiosk Mode Limitation
- The parameters `&kiosk`, `&kiosk=tv`, and `&kiosk=full` remove Grafana UI elements but **do not disable keyboard escape**.
- Pressing **Esc** exits kiosk mode, allowing navigation to other dashboards or settings.

### 2. Community Alternatives
- Disabling shortcuts or intercepting Esc key manually (unsupported hacks).
- Restricting user permissions (Viewer role only) – still doesn’t prevent Esc behavior.

### 3. Verified Modern Solution
Grafana introduced **Externally Shared Dashboards (Public Dashboards)** feature (Grafana ≥9.3).  
This provides a secure, read-only, embeddable dashboard link that cannot be navigated away from or exited.

## 🚀 Final Solution – Using Public Dashboards

### ✅ Benefits
- No navigation UI (locked view)
- No login or authentication required
- Safe for embedding in websites, TV monitors, or public pages

### ⚠️ Limitations
| Feature | Status |
|----------|--------|
| Template variables | ❌ Not supported (tracked in issue #67346) |
| Prometheus datasource | ⚠️ May not load in some setups |
| Mixed datasources | ⚠️ Partial support |
| Graphite datasource | ✅ Works fine |

---

## ⚙️ Setup Instructions

### Step 1 — Enable Public Dashboards
For **self-hosted Grafana**, edit your `grafana.ini`:
```ini
[feature_toggles]
publicDashboards = true
```
Restart Grafana.

For **Grafana Cloud / Enterprise**, navigate to:  
**Administration → Settings → Feature Toggles → Enable “Public Dashboards”**.

### Step 2 — Share a Dashboard Publicly
1. Open the desired dashboard.
2. Click **Share** (top-right corner).
3. Select the **Public dashboard** tab.
4. Click **Enable public access**.
5. Copy the generated public URL.

### Step 3 — Embed in Your Website
```html
<iframe
  src="https://your-grafana-url/public-dashboards/abcd1234"
  width="100%"
  height="800"
  frameborder="0">
</iframe>
```

This URL will load a **read-only**, **non-navigable** dashboard view that users cannot escape or alter.

---

## 🧾 Summary of Findings
| Aspect | Description |
|--------|--------------|
| **Problem** | Users could exit kiosk mode in embedded Grafana dashboards using Esc. |
| **Root Cause** | Kiosk mode (`&kiosk`, `&kiosk=tv`, etc.) hides UI but doesn’t disable keyboard shortcuts. |
| **Investigated Sources** | GitHub issue #13706, #67346, Grafana docs, June 2024 discussion thread. |
| **Proposed Fixes Tested** | Kiosk params, permission lockdowns, iframe restrictions – all insufficient. |
| **Final Solution** | Enable and use Grafana’s **Externally Shared (Public) Dashboards** feature. |
| **Result** | A secure, read-only, embeddable dashboard with no navigation or Esc exit. |

---

## 📅 Last Updated
October 11, 2025

---

**Author:** DBaasNow Internal Notes  
**Purpose:** Resolve Grafana kiosk exit and navigation issue using official Grafana Public Dashboard feature.
