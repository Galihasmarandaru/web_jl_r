import os, json, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
WEB_ROOT = os.path.dirname(HERE)
PORTAL_ROOT = os.path.dirname(WEB_ROOT)
KNOWLEDGE_ROOT = os.path.join(PORTAL_ROOT, "knowledge")
MIRROR_ROOT = os.path.join(WEB_ROOT, "knowledge")

ALLOWED_STATIC_EXTS = (".png", ".jpg", ".jpeg", ".webp", ".svg")


def write_empty_report_ts(tenant_dir):
    out_ts = os.path.join(tenant_dir, "reportData.ts")
    if os.path.exists(out_ts):
        return
    payload = {
        "defaultPeriod": "",
        "periods": [],
        "instagram": {},
        "tiktok": {},
    }
    with open(out_ts, "w", encoding="utf-8") as f:
        f.write("// AUTO-GENERATED FROM data_referensi/ — DO NOT EDIT MANUALLY\n")
        f.write("export const REPORT_DATA = ")
        f.write(json.dumps(payload, ensure_ascii=False, indent=2))
        f.write(";\n")
    print(f"Initialized empty reportData.ts for knowledge/{os.path.basename(tenant_dir)}")


def should_mirror_file(filename):
    if filename.startswith("."):
        return False
    if filename == "CONTEXT.md":
        return True
    if filename.endswith(".ts"):
        return True
    if filename.lower().endswith(ALLOWED_STATIC_EXTS):
        return True
    return False


def mirror_runtime_knowledge():
    os.makedirs(MIRROR_ROOT, exist_ok=True)
    active_tenants = set()

    for name in sorted(os.listdir(KNOWLEDGE_ROOT)):
        src_dir = os.path.join(KNOWLEDGE_ROOT, name)
        if not os.path.isdir(src_dir) or name.startswith("."):
            continue
        active_tenants.add(name)
        dst_dir = os.path.join(MIRROR_ROOT, name)
        os.makedirs(dst_dir, exist_ok=True)

        copied_files = set()
        for entry in sorted(os.listdir(src_dir)):
            src_file = os.path.join(src_dir, entry)
            if not os.path.isfile(src_file) or not should_mirror_file(entry):
                continue
            dst_file = os.path.join(dst_dir, entry)
            copied_files.add(entry)

            if entry.endswith(".ts"):
                with open(src_file, "r", encoding="utf-8") as f:
                    content = f.read()
                content = content.replace(
                    '"../../web/src/types/knowledge"', '"../../src/types/knowledge"'
                ).replace(
                    "'../../web/src/types/knowledge'", "'../../src/types/knowledge'"
                )
                if not os.path.exists(dst_file) or open(dst_file, "r", encoding="utf-8").read() != content:
                    with open(dst_file, "w", encoding="utf-8") as f:
                        f.write(content)
            else:
                shutil.copy2(src_file, dst_file)

        # Remove stale files inside mirrored tenant dir
        for existing in os.listdir(dst_dir):
            if existing not in copied_files:
                target = os.path.join(dst_dir, existing)
                if os.path.isdir(target):
                    shutil.rmtree(target)
                else:
                    os.remove(target)

    # Remove stale tenant dirs inside MIRROR_ROOT
    for existing_dir in os.listdir(MIRROR_ROOT):
        if existing_dir not in active_tenants:
            target = os.path.join(MIRROR_ROOT, existing_dir)
            if os.path.isdir(target):
                shutil.rmtree(target)
            else:
                os.remove(target)

    print(f"Mirrored runtime knowledge bundles -> web/knowledge/ ({len(active_tenants)} tenants)")


def main():
    if not os.path.exists(KNOWLEDGE_ROOT):
        print("Parent ../knowledge directory not found; using bundled web/knowledge/")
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

    mirror_runtime_knowledge()


if __name__ == "__main__":
    main()
