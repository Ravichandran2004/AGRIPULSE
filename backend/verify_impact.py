import os
import sys
import subprocess

# Maps files/directories to Django test labels
IMPACT_MAP = {
    # Authentication
    "apps/authentication/models.py": "apps.common.tests.AuthTests",
    "apps/authentication/views.py": "apps.common.tests.AuthTests",
    "apps/authentication/serializers.py": "apps.common.tests.AuthTests",
    "apps/authentication/services.py": "apps.common.tests.AuthTests",
    "apps/authentication/urls.py": "apps.common.tests.AuthTests",

    # Grower
    "apps/grower/models.py": ["apps.common.tests.GrowerTests", "apps.common.tests.LocationTests"],
    "apps/grower/views.py": ["apps.common.tests.GrowerTests", "apps.common.tests.LocationTests"],
    "apps/grower/serializers.py": ["apps.common.tests.GrowerTests", "apps.common.tests.LocationTests"],
    "apps/grower/services.py": "apps.common.tests.GrowerTests",
    "apps/grower/urls.py": ["apps.common.tests.GrowerTests", "apps.common.tests.LocationTests"],

    # Field
    "apps/field/models.py": "apps.common.tests.FieldTests",
    "apps/field/views.py": "apps.common.tests.FieldTests",
    "apps/field/serializers.py": "apps.common.tests.FieldTests",
    "apps/field/services.py": "apps.common.tests.FieldTests",
    "apps/field/urls.py": "apps.common.tests.FieldTests",

    # Variety
    "apps/variety/models.py": "apps.common.tests.VarietyTests",
    "apps/variety/views.py": "apps.common.tests.VarietyTests",
    "apps/variety/serializers.py": "apps.common.tests.VarietyTests",
    "apps/variety/services.py": "apps.common.tests.VarietyTests",
    "apps/variety/urls.py": "apps.common.tests.VarietyTests",

    # Asset
    "apps/asset/models.py": "apps.common.tests.AssetTests",
    "apps/asset/views.py": "apps.common.tests.AssetTests",
    "apps/asset/serializers.py": "apps.common.tests.AssetTests",
    "apps/asset/services.py": "apps.common.tests.AssetTests",
    "apps/asset/urls.py": "apps.common.tests.AssetTests",

    # Dashboard
    "apps/dashboard/views.py": "apps.common.tests.DashboardTests",
    "apps/dashboard/urls.py": "apps.common.tests.DashboardTests",

    # Reports
    "apps/reports/views.py": "apps.common.tests.ReportTests",
    "apps/reports/urls.py": "apps.common.tests.ReportTests",

    # Uploads
    "apps/uploads/services.py": ["apps.common.tests.GrowerTests", "apps.common.tests.FieldTests"],
    "apps/uploads/views.py": ["apps.common.tests.GrowerTests", "apps.common.tests.FieldTests"],
}


def get_git_modified_files():
    """Returns a list of git-modified or unstaged files in the repo."""
    try:
        # Run git status --porcelain to find modified files
        res = subprocess.run(
            ["git", "status", "--porcelain"],
            capture_output=True,
            text=True,
            check=True
        )
        files = []
        for line in res.stdout.splitlines():
            parts = line.strip().split(maxsplit=1)
            if len(parts) == 2:
                # Normal status outputs: e.g. " M apps/grower/views.py"
                filepath = parts[1].replace("\\", "/")
                files.append(filepath)
        return files
    except Exception as e:
        print(f"⚠️ Error running git status: {e}")
        return []


def analyze_and_run():
    modified = get_git_modified_files()
    if not modified:
        print("🌱 No modified files detected in Git. Running all 55 tests as regression check...")
        run_tests("apps.common")
        return

    test_targets = set()
    global_retest = False

    print("\n🔍 Modified Files Detected:")
    for filepath in modified:
        print(f"  - {filepath}")
        # If settings.py, urls.py, audit models or tests.py itself changes, we run the entire suite.
        if "settings.py" in filepath or "urls.py" in filepath or "audit" in filepath or "tests.py" in filepath:
            global_retest = True
            print("    💥 Core file changed! Triggering absolute regression run.")
        else:
            # Check impact mapping
            matched = False
            for mapped_file, target in IMPACT_MAP.items():
                if mapped_file in filepath:
                    matched = True
                    if isinstance(target, list):
                        test_targets.update(target)
                    else:
                        test_targets.add(target)
            if not matched and filepath.startswith("apps/"):
                print(f"    ℹ️ App file {filepath} has no direct mapping, running full regression.")
                global_retest = True

    if global_retest or not test_targets:
        print("\n🚀 Running entire test suite...")
        run_tests("apps.common")
    else:
        # Run only the targets that are impacted
        targets_str = " ".join(list(test_targets))
        print(f"\n⚡ Running targeted tests: {targets_str}")
        run_tests(targets_str)


def run_tests(targets):
    """Executes the Django python manage.py test command."""
    python_exe = os.path.join("venv", "Scripts", "python.exe")
    if not os.path.exists(python_exe):
        python_exe = "python"
    
    cmd = [python_exe, "manage.py", "test"] + targets.split() + ["--verbosity=2"]
    print(f"Executing: {' '.join(cmd)}\n")
    try:
        res = subprocess.run(cmd)
        sys.exit(res.returncode)
    except KeyboardInterrupt:
        print("\n🛑 Verification aborting...")
        sys.exit(1)


if __name__ == "__main__":
    analyze_and_run()
