"""Entry point on Vercel.

The deployed files are read-only, so the demo database and its files are copied to
/tmp first. Changes made in the demo last until the server is recycled.
"""
import os
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
WORK = Path(os.environ.get("METRA_WORK_DIR", "/tmp/metra"))

if not WORK.exists():
    fresh = WORK.with_name(WORK.name + ".new")
    shutil.rmtree(fresh, ignore_errors=True)
    shutil.copytree(HERE / "uploads", fresh / "uploads")
    shutil.copyfile(HERE / "nawi_smarttest.db", fresh / "nawi_smarttest.db")
    fresh.rename(WORK)

os.environ.setdefault("DATABASE_URL", f"sqlite:///{(WORK / 'nawi_smarttest.db').as_posix()}")
os.environ.setdefault("UPLOAD_FOLDER", str(WORK / "uploads"))
os.environ.setdefault("EVIDENCE_FOLDER", str(WORK / "uploads" / "evidence"))
os.environ.setdefault("REPORTS_FOLDER", str(WORK / "uploads" / "reports"))

from app.main import app  # noqa: E402,F401
