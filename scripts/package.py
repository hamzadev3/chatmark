"""Create a store-ready ZIP with manifest.json at its root."""
from pathlib import Path
import json, zipfile
root=Path(__file__).resolve().parents[1]
source=root/'extension'
version=json.loads((source/'manifest.json').read_text())['version']
(root/'dist').mkdir(exist_ok=True)
output=root/'dist'/f'chatmark-v{version}.zip'
with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted(source.rglob('*')):
        if p.is_file(): z.write(p,p.relative_to(source))
print(output)
