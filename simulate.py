# simulate.py — append a new sensor row every minute
# Run:  python simulate.py   (Ctrl+C to stop)
import csv, os, random, time
from datetime import datetime

CSV_PATH = r"D:\DBaasNow\Tasks\Grafana_Kiosk\sensor.csv"

# Ensure header exists
need_header = not os.path.exists(CSV_PATH) or os.path.getsize(CSV_PATH) == 0
with open(CSV_PATH, "a", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    if need_header:
        w.writerow(["timestamp","temperature_c","humidity_pct","moisture_adc","smoke_index","ldr_level"])

while True:
    now = datetime.now().strftime("%Y-%m-%dT%H:%M:%S")  # 2025-10-04T22:30:00
    temperature_c = round(20 + 10 * random.random(), 1)          # 20–30
    humidity_pct  = round(40 + 30 * random.random(), 1)          # 40–70
    moisture_adc  = round(250 + 550 * random.random())           # 250–800
    smoke_index   = round(0.05 + 0.35 * random.random(), 3)      # 0.05–0.40
    ldr_level     = round(300 + 700 * random.random())           # 300–1000

    row = [now, temperature_c, humidity_pct, moisture_adc, smoke_index, ldr_level]
    with open(CSV_PATH, "a", newline="", encoding="utf-8") as f:
        csv.writer(f).writerow(row)
    print("Appended:", row)
    time.sleep(60)
