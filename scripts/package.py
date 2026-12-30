"""Build the same Desktop plugin folder as Hermes Market's Git installer."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
folder = 'hermes-winxp-theme'
with ZipFile(root / 'hermes-xp.zip','w') as archive:
    for item in ['desktop/plugin.js', 'XP.css-LICENSE.txt']:
        entry = ZipInfo(f'{folder}/{Path(item).name}', (2026, 1, 1, 0, 0, 0))
        entry.external_attr = 0o100644 << 16
        entry.create_system = 3
        archive.writestr(entry, (root / item).read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
