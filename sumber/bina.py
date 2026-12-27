# Bina laman daripada src.html. "artifak" = halaman claude.ai, "app" = fail dalam APK dan untuk hosting (luar talian).
import re,shutil,os,sys,hashlib,json
A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def bina(jenis,ke,mod=''):
    os.makedirs(ke,exist_ok=True); s=open(f'{A}/sumber/src.html').read(); app=jenis=='app'
    fon='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Red+Hat+Display:wght@700;800&family=Red+Hat+Text:wght@400;500;600;700&display=swap">'
    kepala='''<meta name="robots" content="noindex"><meta name="theme-color" content="#0b4f8a"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="ikon-192.png"><link rel="apple-touch-icon" href="ikon-180.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Mimbar">
<style>@font-face{font-family:"Red Hat Display";font-weight:300 900;font-display:swap;src:url(fon/rh-display.woff2) format("woff2")}@font-face{font-family:"Red Hat Text";font-weight:300 700;font-display:swap;src:url(fon/rh-text.woff2) format("woff2")}@font-face{font-family:Amiri;font-weight:700;font-display:swap;src:url(fon/amiri.woff2) format("woff2")}</style>'''
    s=s.replace('@@HEAD@@',kepala if app else fon).replace('@@COVER@@',',viewport-fit=cover' if app else '')
    # Pelayar lama tanpa light-dark(): beri nilai cerah, dan gelap ikut tetapan telefon
    v=re.findall(r'(--\w+):light-dark\((#\w+),(#\w+)\)',s)
    s=s.replace('@@LAMA@@','@supports not (color:light-dark(#000,#fff)){:root{'+';'.join(f'{a}:{b}' for a,b,_ in v)+'}@media(prefers-color-scheme:dark){:root{'+';'.join(f'{a}:{c}' for a,_,c in v)+'}}}')
    s=re.sub(r'\{\{(.*?)\|\|(.*?)\}\}',lambda m:f'<span class="ms">{m[1]}</span><span class="en">{m[2]}</span>',s,flags=re.S)
    if app: s=s.replace('</body>','<script>if("serviceWorker" in navigator&&!/androidplatform/.test(location.host))navigator.serviceWorker.register("sw.js").catch(()=>{})</script>\n</body>')
    assert '{{' not in s and '@@' not in s
    open(f'{ke}/index.html','w').write(s)
    # Data: satu sumber sahaja (projek/data/*.json); data.js ialah salinan untuk kegunaan tanpa internet
    D2=f'{A}/data'; baca=lambda n:json.dumps(json.load(open(f'{D2}/{n}.json')),ensure_ascii=False,separators=(',',':'))
    open(f'{ke}/data.js','w').write('// Dibina daripada data/syariah.json data/saham.json dan data/dana.json. Jangan ubah di sini.\nconst DATA_ASAL = {syariah: '+baca('syariah')+',\nsaham: '+baca('saham')+',\ndana: '+baca('dana')+'};\n')
    p=open(f'{A}/sumber/pilih.src.js').read(); assert p.count("'@@MOD@@'")==1
    open(f'{ke}/pilih.js','w').write(p.replace('@@MOD@@',mod).replace('@@SUMBER@@',os.environ.get('MIMBAR_SUMBER','faizazhar0526') if mod=='apk' else ''))
    if app:
        for f in ['model','tathir','mahir','dana','pelajaran','app']: shutil.copy(f'{A}/sumber/{f}.js',ke)
        os.makedirs(f'{ke}/fon',exist_ok=True)
        if ke!=f'{A}/web': shutil.copytree(f'{A}/web/fon',f'{ke}/fon',dirs_exist_ok=True)
        for n in (180,192,512): shutil.copy(f'{A}/sumber/ikon/ikon-{n}.png',ke)
        shutil.copy(f'{A}/sumber/ikon/ikon-maskable-512.png',ke)
        json.dump({"name":"Mimbar","short_name":"Mimbar","description":"Panduan pelaburan patuh syariah / Shariah-compliant investing guide","lang":"ms","start_url":"./index.html","scope":"./","display":"standalone","background_color":"#0b4f8a","theme_color":"#0b4f8a","icons":[{"src":"ikon-192.png","sizes":"192x192","type":"image/png"},{"src":"ikon-512.png","sizes":"512x512","type":"image/png"},{"src":"ikon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},open(f'{ke}/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
        L=['index.html','data.js','pilih.js','model.js','tathir.js','mahir.js','dana.js','pelajaran.js','app.js','fon/rh-display.woff2','fon/rh-text.woff2','fon/amiri.woff2','ikon-180.png','ikon-192.png','ikon-512.png','manifest.webmanifest']
        h=hashlib.sha256(b''.join(open(f'{ke}/{x}','rb').read() for x in L)).hexdigest()[:10]
        open(f'{ke}/sw.js','w').write(f'''const V='mimbar-{h}',F={json.dumps(['./']+L)};
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mimbar-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request,{{ignoreSearch:true}}).then(r=>r||fetch(e.request)))}});
''')
if __name__=='__main__':
    # Tanpa pilihan: web/ dan sumber/android/web/. Dengan folder: juga bina versi claude.ai di situ.
    bina('app',f'{A}/web','./data/'); bina('app',f'{A}/sumber/android/web','apk')
    if len(sys.argv)>1:
        bina('artifak',sys.argv[1])
        for f in ['model','tathir','mahir','dana','pelajaran','app']: shutil.copy(f'{A}/sumber/{f}.js',sys.argv[1])
    print('siap')
