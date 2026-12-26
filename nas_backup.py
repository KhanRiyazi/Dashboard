"""Copy your dashboard data from Google Sheet to your NAS. Run on your laptop (same Wi-Fi as the NAS)."""
import csv, json, os, sys, urllib.request
from datetime import date
from getpass import getpass
from pathlib import Path

API_URL = "PASTE_YOUR_EXEC_URL"                  # CHANGE: same /exec link as in sync.js
NAS_FOLDER = r"\\YOUR-NAS-NAME\share\MindIgnite"  # CHANGE: your NAS shared folder


def fetch(key):
    body = json.dumps({"key": key, "action": "load"}).encode()
    with urllib.request.urlopen(API_URL, data=body, timeout=60) as reply:
        result = json.load(reply)
    if not result.get("ok"):
        sys.exit("Sheet error: " + str(result.get("error")))
    return result


def safe(value):  # stop spreadsheet apps reading a title as a formula
    text = str(value)
    return "'" + text if text.startswith(("=", "+", "-", "@")) else text


def save(result, folder):
    rows = [(kind, x) for kind, items in result["data"].items() for x in items]
    if not rows:
        sys.exit("The Sheet has no entries. Nothing was written.")
    folder.mkdir(parents=True, exist_ok=True)
    today = date.today().isoformat()
    (folder / f"backup-{today}.json").write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
    with open(folder / f"earnings-{today}.csv", "w", newline="", encoding="utf-8-sig") as f:
        out = csv.writer(f)
        out.writerow(["type", "title", "progress", "earned", "done", "month"])
        for kind, x in rows:
            year, month = x["month"].split("-")[:2]   # the website counts months from 0
            out.writerow([kind, safe(x["title"]), x["progress"], x["earned"], x["done"], f"{year}-{int(month) + 1:02d}"])
    print(f"Saved {len(rows)} entries to {folder}")


if __name__ == "__main__":
    save(fetch(os.environ.get("MI_API_KEY") or getpass("API key: ")), Path(NAS_FOLDER))
