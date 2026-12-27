"""Baut aus den Quellen in diesem Ordner die fertige App in den Hauptordner (GitHub Pages)."""
import hashlib, json, pathlib, re, shutil
Q = pathlib.Path(__file__).resolve().parent; M = Q; A = Q.parent
APP = ['art.js', 'art2.js', 'art3.js', 'app.js', 'pwa.js', 'gabarito.woff2', 'OFL.txt', 'icon-180.png', 'icon-192.png', 'icon-512.png']
for f in APP: shutil.copy(Q / f, A / f)
css = "@font-face{font-family:Gabarito;font-weight:400 700;font-display:swap;src:url(gabarito.woff2) format('woff2')}\n" + (M / 'style.css').read_text() + "#inst{margin:0;padding:16px max(16px,5vw);background:var(--soft)}\n"
(A / 'style.css').write_text(css)
h = (M / 'index.html').read_text()
def r(p, n):
    global h
    h, k = re.subn(p, lambda m: n, h); assert k == 1, p
r(r'<meta name="claude:search"[^>]*>\n', ''); r(r'<claude-share></claude-share>', '')
r(r'<link rel="stylesheet" href="https://fonts[^>]*>\n', '''<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="robots" content="noindex"><meta name="theme-color" content="#ffc629">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Malbuch">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">
''')
r(r'<script src="app\.js"></script>', '<script src="app.js"></script><script src="pwa.js"></script>')
(A / 'index.html').write_text(h)
(A / 'manifest.webmanifest').write_text(json.dumps({'name': 'Mein Malbuch', 'short_name': 'Malbuch', 'lang': 'de', 'id': './', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#ffc629', 'theme_color': '#ffc629', 'icons': [{'src': f'icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (192, 512)]}, ensure_ascii=False, indent=1))
files = sorted([f for f in APP if f != 'OFL.txt'] + ['style.css', 'index.html', 'manifest.webmanifest']); v = hashlib.sha256(b''.join((A / f).read_bytes() for f in files) + (Q / 'sw.js').read_bytes()).hexdigest()[:10]
(A / 'sw.js').write_text((Q / 'sw.js').read_text().replace('@@V@@', v).replace('@@F@@', json.dumps(['./' if f == 'index.html' else f for f in files])))
print('Version', v)
