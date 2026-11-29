import os,re,json,subprocess
os.chdir('/home/user/1n-ronin-assets')
# başlangıç: canlı ağ + ana sayfa/hizmet JS'lerinin kendileri
live=json.load(open('production-security-v1/inventory/live-resources.json'))['repo_live']
# güncel (V2.2) sayfa+modül JS'leri
seed=set(live)
# transitif: her JS/CSS içindeki @sha/path ve B.x + 'rel' referanslarını çöz
# baz eşlemeleri (kod okumasıyla doğrulandı):
BASES={
 'home':'wix-home-v656/','code':'wix-full-v1/','assets':'wix-full-v1/aktarim-medya/','ronin':'wix-v647/media/',
}
GH=re.compile(r'@[0-9a-f]{7,40}/(wix-[a-z0-9-]+/[A-Za-z0-9_./-]+?\.(?:js|css|webp|png|jpg|mp4|bin|svg|woff2?))')
STILL=re.compile(r"still[s]?[^'\"]{0,40}['\"]([a-z0-9./_-]+\.(?:webp|jpg))")
def read(p):
    try: return open(p,encoding='utf-8',errors='ignore').read()
    except: return ''
# tüm güncel sayfa+modül dosyaları
cur=[f for f in subprocess.run(['git','ls-files'],capture_output=True,text=True).stdout.splitlines()
     if re.match(r'wix-global-shell-v1/(sites|pages)/|wix-full-v1/modules/|wix-home-v656/modules/',f) and f.endswith('.js')]
refs=set()
for f in set(list(seed)+cur):
    if not f.endswith(('.js','.css')) or not os.path.exists(f): continue
    t=read(f)
    for m in GH.finditer(t): refs.add(m.group(1))
    # B.home + 'modules/x.js' türü
    for base,folder in BASES.items():
        for m in re.finditer(r"B\.%s *\+ *['\"]([A-Za-z0-9_./-]+?\.(?:js|css|webp|png|mp4|bin))"%base,t):
            refs.add(folder+m.group(1))
# bilinen mobil ana sayfa dosyaları
for x in ['modules/n1-m5-build.js','modules/n1-home-m5.js','site/n1-home-m5.css','media/ronin-m5-film.mp4','media/ronin-m5-film-2x.mp4','media/ronin-m5-poster.webp']:
    refs.add('wix-home-v656/'+x)
# mobil hizmet kareleri: wix-mobile-performance-v14/media/stills altındaki tüm webp (canlı still kaynağı)
for f in subprocess.run(['git','ls-files','wix-mobile-performance-v14/media/stills'],capture_output=True,text=True).stdout.splitlines():
    if f.endswith('.webp'): refs.add(f)
allpaths=sorted(set(list(seed)+[r for r in refs if os.path.exists(r)]))
miss=sorted(r for r in refs if not os.path.exists(r))
js=[p for p in allpaths if p.endswith('.js')]; css=[p for p in allpaths if p.endswith('.css')]
media=[p for p in allpaths if re.search(r'\.(bin|webp|png|jpg|jpeg|mp4|woff2?|svg)$',p)]
json.dump({'js':sorted(js),'css':sorted(css),'media':sorted(media)},open('production-security-v1/build/allowlist.json','w'),indent=1)
print('KAPANIŞ → JS:%d CSS:%d medya:%d | çözülemeyen ref:%d'%(len(js),len(css),len(media),len(miss)))
import collections
fam=collections.Counter(p.split('/')[0] for p in allpaths)
print('klasör dağılımı:',dict(fam))
mb=sum(os.path.getsize(p) for p in media)/1048576
print('medya toplam: %.1f MB (%d dosya)'%(mb,len(media)))
if miss: print('çözülemeyen (ilk 8):',miss[:8])
