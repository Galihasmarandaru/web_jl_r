import os, json, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
WEB_ROOT = os.path.dirname(HERE)
PORTAL_ROOT = os.path.dirname(WEB_ROOT)
KNOWLEDGE_ROOT = os.path.join(PORTAL_ROOT, "knowledge")

def write_empty_report_ts(tenant_dir):
    out_ts = os.path.join(tenant_dir, "reportData.ts")
    if os.path.exists(out_ts):
        return
    payload = {
        "defaultPeriod": "",
        "periods": [],
        "instagram": {},
        "tiktok": {}
    }
    with open(out_ts, "w", encoding="utf-8") as f:
        f.write("// AUTO-GENERATED FROM data_referensi/ — DO NOT EDIT MANUALLY\n")
        f.write("export const REPORT_DATA = ")
        f.write(json.dumps(payload, ensure_ascii=False, indent=2))
        f.write(";\n")
    print(f"Initialized empty reportData.ts for knowledge/{os.path.basename(tenant_dir)}")

def main():
    if not os.path.exists(KNOWLEDGE_ROOT):
        return
    for name in sorted(os.listdir(KNOWLEDGE_ROOT)):
        t_dir = os.path.join(KNOWLEDGE_ROOT, name)
        if not os.path.isdir(t_dir) or name.startswith("."):
            continue
        custom_sync = os.path.join(t_dir, "sync_data.py")
        if os.path.exists(custom_sync):
            subprocess.run([sys.executable, custom_sync], check=True)
        else:
            write_empty_report_ts(t_dir)

if __name__ == "__main__":
    main()
