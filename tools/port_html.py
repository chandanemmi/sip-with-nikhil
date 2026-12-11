#!/usr/bin/env python3
"""
Regenerates the Next.js site content from source/site.html.

  python3 tools/port_html.py            # uses source/site.html

Outputs
  public/site.css          all <style> blocks (head + body), in original order
  public/js/NN-*.js        each inline <script>, same order, one file each
  public/images/inline-*   data: images pulled out of the HTML/CSS/JS
  src/content/body.html    page markup (no <script>/<style>)
  src/content/scripts.json ordered list of scripts the browser must load
"""
import re, os, sys, json, base64, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'source', 'site.html')
s = open(SRC, encoding='utf-8').read()

# ── clean old outputs ──
for f in glob.glob(os.path.join(ROOT, 'public', 'js', '*.js')): os.remove(f)
for f in glob.glob(os.path.join(ROOT, 'public', 'images', 'inline-*')): os.remove(f)

# ── 1. pull out data: images ──
n_img = [0]
def img_repl(m):
    mime, b64 = m.group(1), m.group(2)
    ext = {'png': 'png', 'jpeg': 'jpg', 'jpg': 'jpg', 'webp': 'webp', 'gif': 'gif', 'svg+xml': 'svg'}.get(mime, 'bin')
    n_img[0] += 1
    name = f'inline-{n_img[0]}.{ext}'
    open(os.path.join(ROOT, 'public', 'images', name), 'wb').write(base64.b64decode(b64))
    return '/images/' + name
s = re.sub(r'data:image/([a-z+]+);base64,([A-Za-z0-9+/=]{2000,})', img_repl, s)

# ── 2. split head / body ──
he = s.index('</head>'); bs = s.index('<body'); be = s.index('>', bs) + 1
head, body = s[:he], s[be:s.rindex('</body>')]

# ── 3. cloudflare email obfuscation -> real address ──
def cf_decode(h):
    k = int(h[:2], 16)
    return ''.join(chr(int(h[i:i+2], 16) ^ k) for i in range(2, len(h), 2))
def mail_repl(m):
    a = cf_decode(m.group(1)); return f'<a href="mailto:{a}">{a}</a>'
body = re.sub(r'<a href="/cdn-cgi/l/email-protection"[^>]*data-cfemail="([0-9a-f]+)"[^>]*>.*?</a>', mail_repl, body, flags=re.S)

# ── 4. extract scripts (body only; head has none) and styles ──
css_parts = [m.group(1) for m in re.finditer(r'<style[^>]*>(.*?)</style>', head, re.S)]
scripts = []   # list of dict(src|code, name)
def script_repl(m):
    attrs, code = m.group(1), m.group(2)
    src = re.search(r'src="([^"]+)"', attrs)
    if src:
        u = src.group(1)
        if 'email-decode' in u: return ''
        scripts.append({'src': u})
    else:
        idm = re.search(r'id="([^"]+)"', attrs)
        scripts.append({'code': code, 'id': idm.group(1) if idm else ''})
    return ''
# walk body: split by script blocks first so '<style>' text inside JS strings is never touched
out = []; pos = 0
for m in re.finditer(r'<script([^>]*)>(.*?)</script>', body, re.S):
    out.append(('html', body[pos:m.start()])); out.append(('script', m)); pos = m.end()
out.append(('html', body[pos:]))
html_only = []
for kind, v in out:
    if kind == 'html':
        html_only.append(v)
    else:
        script_repl(v)
        html_only.append('\x00SCRIPT\x00')   # keep order marker (no output)
# styles in body markup (outside scripts) -> css, in order
html_joined = ''.join(html_only)
def style_repl(m):
    css_parts.append(m.group(1)); return ''
html_joined = re.sub(r'<style[^>]*>(.*?)</style>', style_repl, html_joined, flags=re.S)
html_joined = html_joined.replace('\x00SCRIPT\x00', '')

# ── 5. vendor libs served locally instead of CDN ──
VENDOR = {
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js': '/vendor/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js': '/vendor/html2canvas.min.js',
}
manifest = []
for i, sc in enumerate(scripts, 1):
    if 'src' in sc:
        manifest.append(VENDOR.get(sc['src'], sc['src']))
    else:
        name = f"{i:02d}-{sc['id'] or 'inline'}.js"
        open(os.path.join(ROOT, 'public', 'js', name), 'w', encoding='utf-8').write(sc['code'])
        manifest.append('/js/' + name)

# ── 6. print rules that assumed <body> > .page ──
css = '\n'.join(css_parts)
css = css.replace('body.fmto-printing>*:not(.page)', 'body.fmto-printing>*:not(#site-root)')
css = css.replace('body.fmto-printing>.page', 'body.fmto-printing>#site-root>.page')
open(os.path.join(ROOT, 'public', 'site.css'), 'w', encoding='utf-8').write(css)

os.makedirs(os.path.join(ROOT, 'src', 'content'), exist_ok=True)
open(os.path.join(ROOT, 'src', 'content', 'body.html'), 'w', encoding='utf-8').write(html_joined.strip() + '\n')
json.dump(manifest, open(os.path.join(ROOT, 'src', 'content', 'scripts.json'), 'w'), indent=1)

print('css', len(css), 'bytes | body', len(html_joined), 'bytes | scripts', len(manifest), '| images', n_img[0])
for m in manifest: print('  ', m)
left = re.findall(r'cdn-cgi|\[email', html_joined)
print('leftover email/cf refs in markup:', left)
