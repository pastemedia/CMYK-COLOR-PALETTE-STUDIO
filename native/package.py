from pathlib import Path
Path("assets").mkdir(exist_ok=True)
from base64 import b64encode
html=Path('../Chroma.html').read_text()
icon=b64encode(Path('res/drawable-nodpi/icon.png').read_bytes()).decode()
html=html.replace('</head>',f'<style>.logo{{background:url(data:image/png;base64,{icon}) center/cover}}.logo i{{display:none}}</style></head>')
Path('assets/Chroma.html').write_text(html)
