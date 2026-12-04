"""Builds docs/ for GitHub Pages from prototype/index.html (run from the repo root: python3 prototype/make_pages.py)."""
import json, os, re, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(root, 'prototype', 'index.html'), encoding='utf-8').read()
docs = os.path.join(root, 'docs'); os.makedirs(docs, exist_ok=True)
head = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
 '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
 '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
 '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Scan4Me">'
 '<meta name="theme-color" content="#12151B"><link rel="manifest" href="manifest.webmanifest">'
 '<link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="icon" href="icon-192.png"></head><body>')
open(os.path.join(docs, 'index.html'), 'w', encoding='utf-8').write(head + src + '</body></html>')
open(os.path.join(docs, '.nojekyll'), 'w').write('')
json.dump({"name": "Scan4Me", "short_name": "Scan4Me", "start_url": "./", "scope": "./", "display": "standalone",
 "background_color": "#12151B", "theme_color": "#12151B",
 "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}]},
 open(os.path.join(docs, 'manifest.webmanifest'), 'w'), indent=1)
# icons: scan glyph on the app gradient
m = re.search(r'^IC\.scan=("(?:[^"\\]|\\.)*");', src, re.M)
glyph = json.loads(m.group(1)).replace('class="f"', 'fill="#fff"')
tmp = os.path.join(docs, '_icons.js')
script = """const {chromium}=require('playwright');
const glyph=%s;
const page=n=>`<body style="margin:0"><div style="width:${n}px;height:${n}px;background:linear-gradient(135deg,#3FE0F2,#2F7BFF);display:grid;place-items:center"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${n*.6}" height="${n*.6}">${glyph}</svg></div>`;
(async()=>{const b=await chromium.launch();for(const [n,f] of [[180,'apple-touch-icon.png'],[192,'icon-192.png'],[512,'icon-512.png']]){const p=await b.newPage({viewport:{width:n,height:n}});await p.setContent(page(n));await p.screenshot({path:%s+f});await p.close()}await b.close()})()
""" % (json.dumps(glyph), json.dumps(docs + '/'))
open(tmp, 'w').write(script)
subprocess.run(['node', tmp], check=True, cwd=os.environ.get('PW_DIR', '/tmp'))
os.remove(tmp)
print('docs/ built')
