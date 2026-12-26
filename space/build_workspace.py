"""Package the public UI for the Space. Run from a GitHub checkout."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

here = Path(__file__).resolve().parent
root = here.parent
ui = root / "ui"
if not (ui / "runs.js").is_file():
    raise SystemExit("Build in the full repository before copying space/ to Hugging Face.")
with ZipFile(here / "workspace.zip", "w", ZIP_DEFLATED) as archive:
    for path in sorted(ui.rglob("*")):
        if path.is_file() and not path.is_symlink():
            archive.write(path, path.relative_to(root).as_posix())
