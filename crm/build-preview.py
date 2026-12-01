"""Package a review copy without modifying any shared source files."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

crm = Path(__file__).resolve().parent
root = crm.parent
files = [crm / name for name in (
    "index.html", "crm.css", "crm.js", "seed-data.js", "README.md",
    "TEST-RESULTS.md", "test-crm.cjs", "build-preview.py",
    "preview-desktop.png", "preview-mobile.png",
)]
files += [root / "brand" / name for name in ("brand.css", "logo.svg")]
destination = crm / "profitlane-crm-preview.zip"
with ZipFile(destination, "w", ZIP_DEFLATED) as archive:
    for file in files:
        archive.write(file, "ProfitLane-CRM/" + file.relative_to(root).as_posix())
with ZipFile(destination) as archive:
    assert archive.testzip() is None
    for file in files:
        assert archive.read("ProfitLane-CRM/" + file.relative_to(root).as_posix()) == file.read_bytes()
print(f"Verified review package: {destination.name} ({destination.stat().st_size:,} bytes)")
