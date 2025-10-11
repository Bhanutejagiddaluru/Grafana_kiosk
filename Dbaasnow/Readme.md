# Grafana Solution to Kiosk Mode

## 🧬 Problem Statement
We are currently using Grafana dashboards to show information related to monitoring and visualization data. In these dashboards, only the **DBaasNow admin** should have permission to control, modify, or edit any dashboard settings.  

In our **version 1** and **version 2** releases, we used the concept of **kiosk mode {full screen} mode** — this makes the dashboard display in full screen and hides all modification or navigation options from the end user.  

This was our initial solution to prevent normal users from editing or changing anything. However, there was one major issue: Grafana has a few built‑in keyboard shortcuts that allow users to exit kiosk mode {full screen} mode. By pressing the **Esc** key, anyone could exit full screen mode and gain access to modify or navigate the dashboard — which completely breaks the purpose of kiosk mode {full screen} mode.

So the issue with Grafana dashboard kiosk mode (full screen) mode is that **any user can change or edit the dashboard by pressing Esc**. This became a serious concern, and there was no option inside Grafana itself to disable or block this behavior.

We tried multiple ways to fix it:
- Remove Grafana UI elements but **do not disable keyboard escape**, Hides UI but doesn’t disable keyboard shortcuts. ❌ did not work
- Keeping kiosk mode {full screen} mode as `tv` or `full` — ❌ did not work.
- Tried using custom JavaScript and iframe restrictions — ❌ not supported.

Then, after searching further, we found the related GitHub discussions and official comments explaining that this is a known issue and that the only real solution is to use a newer feature called **Externally Shared Dashboards (Public Dashboards)**.

---

## 🔍 Source of Investigation
- Externally shared dashboards --> https://grafana.com/docs/grafana/latest/dashboards/share-dashboards-panels/shared-dashboards/
- [Grafana GitHub Issue #13706](https://github.com/grafana/grafana/issues/13706) – *IFrame dashboard and prevent any navigation* → confirmed this issue with kiosk mode {full screen} mode and Esc key.
- [Grafana GitHub Issue #67346](https://github.com/grafana/grafana/issues/67346) – *Public dashboards: template variable support* → introduced the new **Externally Shared Dashboards (Public Dashboards)** feature as a solution.
- Grafana documentation on feature toggles and dashboard sharing.

---

## 🧠 Approach and Findings
| Step | Description | Result |
|------|--------------|--------|
| 1 | Tried kiosk mode {full screen} modes (`tv`, `full`, etc.) | ❌ Esc key still exits fullscreen |
| 2 | Tried disabling keyboard shortcuts via custom JS | ❌ Not supported |
| 3 | Tried restricting permissions to only admin | ⚠️ Partial control but UI still accessible after Esc |
| 4 | Discovered **Externally Shared Dashboards** | ✅ Works perfectly; secure, read‑only dashboard |

---

## 🚀 Final Solution – Externally Shared Dashboards (Public Dashboards)
The only stable and official solution to prevent users from exiting or modifying the Grafana dashboard is by using **Externally Shared Dashboards**.  

### What are Public Dashboards?
Externally Shared Dashboards (also called Public Dashboards) allow you to share a **read‑only**, **non‑editable**, and **non‑navigable** version of a dashboard through a unique public URL.

This ensures:
- End users cannot edit or change the dashboard.
- No navigation or sidebar is visible.
- The Esc key and keyboard shortcuts have no effect.
- Perfect for embedding in websites or TV displays.

---

## ⚙️ How to Enable Public Dashboards
1. **Enable the feature:**
   Edit your `grafana.ini` file and add:
   ```ini
   [feature_toggles]
   publicDashboards = true
   ```
   Restart Grafana.

   *(Grafana Cloud users can enable this under Administration → Settings → Feature Toggles → “Public Dashboards.”)*

2. **Share your dashboard:**
   - Open the dashboard.
   - Click the **Share** icon (top right).
   - Select the **Public dashboard** tab.
   - Click **Enable public access**.
   - Copy the public share link.

3. **Embed it safely:**
   ```html
   <iframe
     src="https://your-grafana-url/public-dashboards/abcd1234"
     width="100%"
     height="800"
     frameborder="0">
   </iframe>
   ```

---

## ✅ Benefits
- Read‑only and secure view.
- No authentication required.
- Esc key disabled — cannot exit view.
- Ideal for kiosk mode {full screen}, TV, and wall display setups.

---

## ⚠️ Known Issues – Grafana Externally Shared Dashboards

> **Source:** [Grafana Docs – Shared Dashboards](https://grafana.com/docs/grafana/latest/dashboards/share-dashboards-panels/shared-dashboards/)

### 🚨 Limitations & Risks

1. **Public Exposure**
   - Anyone with the link can view the dashboard (no login required).
   - Risk of leaking sensitive or internal metrics.

2. **Read-Only, Non-Interactive**
   - External users cannot change filters, variables, or time ranges.
   - Dashboards are static — no live exploration.

3. **Backend Load**
   - Each external view runs dashboard queries.
   - Heavy public sharing can overload data sources.

4. **Data Freshness**
   - Relies on cached snapshots; data may lag behind live dashboards.

5. **Limited Compatibility**
   - Only works with backend-capable data sources.
   - Some plugins or custom data sources are unsupported.

6. **Feature Restrictions**
   - Some controls (share expiration, user restriction, insights) require Grafana Cloud or Enterprise edition.

7. **Variables & Alerts Unsupported**
   - Dashboard variables, annotations, and alert state editing are not available externally.

8. **Cache Persistence**
   - Revoked links stop new access, but cached/embedded iframes may still display stale data.

---
✅ **Recommendation:**  
Use externally shared dashboards **only for non-sensitive or public data**, and apply caching or rate-limiting to avoid backend strain.

---

## 🧾 Summary
| Aspect | Description |
|--------|--------------|
| **Problem** | Grafana kiosk mode {full screen} mode allows users to exit with Esc key and modify dashboards. |
| **Root Cause** | No built‑in Grafana option to disable Esc or lock kiosk mode {full screen} mode. |
| **Tested Fixes** | Kiosk parameters, JS interception, iframe sandboxing – failed. |
| **Final Solution** | Use **Externally Shared Dashboards (Public Dashboards)**. |
| **Result** | Dashboard fully locked; users cannot edit or navigate away. |

---

> **🟩 SOLUTION – Externally Shared Dashboards (Public Dashboards)**
>
> The only **stable and official** solution to prevent users from exiting or modifying the Grafana dashboard  
> is by using **Externally Shared Dashboards (Public Dashboards)**.

---

## Public Display Options in Grafana

| Feature                | Externally Shared Dashboard (Public) | Shared Panel Embed (`d-solo`) |
|------------------------|--------------------------------------|-------------------------------|
| Live data              | ❌ Cached / not truly live            | ✅ Live queries                |
| Requires login         | ❌ No (public link)                   | ⚠️ Depends (login or anonymous) |
| UI editable by viewer  | ❌ No                                 | ❌ No                          |
| Kiosk compatible       | ✅ Yes                                | ✅ Yes                         |
| Multiple widgets       | ✅ Full dashboard                     | 🚫 One per iframe             |
| Variables / filters    | ❌ Not supported                      | ⚠️ Limited (generally not interactive) |
| Data-source load       | ✅ Throttled via caching              | ⚠️ Higher (each view runs queries) |
| Security surface       | ✅ Minimal (readonly renderer)        | ⚠️ Wider (serves live Grafana) |
| Best for               | Public, non-sensitive, static-ish     | Single live metric/graph on a page |

> **Docs:** https://grafana.com/docs/grafana/latest/dashboards/share-dashboards-panels/shared-dashboards/



---
**Author:** DBaasNow Internal Notes  
**Last Updated:** October 2025  
**Purpose:** Explains the Grafana kiosk mode {full screen} issue and its final working solution using Public Dashboards.
