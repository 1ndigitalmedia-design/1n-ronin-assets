import os,json,hashlib,collections,subprocess,re
os.chdir('/home/user/1n-ronin-assets')
live=set(json.load(open('production-security-v1/inventory/live-resources.json'))['repo_live'])
try:
    lm=json.load(open('production-security-v1/inventory/live-mobile.json'))
    for v in lm.values():
        for u in v:
            m=re.search(r'1n-ronin-assets@[0-9a-f]+/(.+)$',u)
            if m: live.add(m.group(1))
except FileNotFoundError: pass
files=[f for f in subprocess.run(['git','ls-files'],capture_output=True,text=True).stdout.splitlines() if not f.startswith('production-security-v1/')]
# hash
h2f=collections.defaultdict(list); fsz={}; fh={}
for f in files:
    try: d=open(f,'rb').read()
    except: continue
    hh=hashlib.sha256(d).hexdigest(); h2f[hh].append(f); fsz[f]=len(d); fh[f]=hh
# canlı dosyaların hash'i (aynı içerik başka yoldaysa KEEP SHARED sayılır)
live_hashes=set(fh[f] for f in live if f in fh)
# güncel aktif paket kökleri (V2.2 kaynak + canlı modül klasörleri)
ACTIVE_DIRS=('wix-global-shell-v1/','wix-full-v1/','wix-studyo-v1/','wix-global-stability-v13/','wix-v647/','wix-mobile-performance-v14/')
cat=collections.OrderedDict((k,[]) for k in ['A_KEEP_ACTIVE','B_KEEP_SHARED','C_ARCHIVE','D_DUPLICATE','E_DELETE_CANDIDATE','F_REVIEW'])
reason={}
def is_regen(f):
    return bool(re.search(r'/(qa|screenshots|tests?)/|\.log$|/test-old/|/raw/|cdn-.*\.log|\.output$',f))
dups_noncanon=set()
for hh,group in h2f.items():
    if len(group)>1:
        # canonical: canlı olan ya da en kısa/aktif yol; diğerleri DUPLICATE (ikinci+)
        canon=sorted(group,key=lambda x:(x not in live, not x.startswith('wix-global-shell-v1/'), len(x)))[0]
        for g in group:
            if g!=canon and g not in live: dups_noncanon.add(g)
for f in files:
    if f in live: cat['A_KEEP_ACTIVE'].append(f); reason[f]='canlı sitede yükleniyor'; continue
    if fh.get(f) in live_hashes: cat['B_KEEP_SHARED'].append(f); reason[f]='içerik canlı bir dosyayla özdeş (ortak kaynak)'; continue
    if f.startswith('n1-intelligence/'): cat['F_REVIEW'].append(f); reason[f]='Intelligence Dashboard kaynağı — KAPSAM DIŞI, dokunulmadı'; continue
    if f in dups_noncanon: cat['D_DUPLICATE'].append(f); reason[f]='SHA-256 özdeş kopya (kanonik başka yolda)'; continue
    if re.search(r'\.zip$',f): cat['C_ARCHIVE'].append(f); reason[f]='eski teslimat ZIP paketi'; continue
    if is_regen(f): cat['E_DELETE_CANDIDATE'].append(f); reason[f]='yeniden üretilebilir test/QA/log/ekran çıktısı'; continue
    # eski sürüm klasörü mü? (aktif değil, canlı değil)
    top=f.split('/')[0]
    if top.startswith('wix-') and not f.startswith(ACTIVE_DIRS): cat['C_ARCHIVE'].append(f); reason[f]='eski sürüm/klasör (geri dönüş için arşiv)'; continue
    if re.search(r'\.(md)$',f): cat['C_ARCHIVE'].append(f); reason[f]='eski rapor/belge (arşiv)'; continue
    if re.match(r'(ronin-[dm](-v3)?\.bin|poster-[dm]\.webp)$',f): cat['C_ARCHIVE'].append(f); reason[f]='kök Ronin denemesi (canlı değil; wix-v647 kullanılıyor)'; continue
    # aktif klasörde ama canlı değil (eski sürüm dosyası / ara çıktı)
    if f.startswith('wix-global-shell-v1/'):
        if is_regen(f): cat['E_DELETE_CANDIDATE'].append(f); reason[f]='aktif pakette yeniden üretilebilir çıktı'
        else: cat['C_ARCHIVE'].append(f); reason[f]='aktif pakette eski sürüm dosyası (geri dönüş)'
        continue
    cat['F_REVIEW'].append(f); reason[f]='sınıflandırılamadı — elle inceleme'
mb=lambda b:round(sum(fsz.get(x,0) for x in b)/1048576,2)
summary={k:{'files':len(v),'MB':mb(v)} for k,v in cat.items()}
out={'summary':summary,'total_files':len(files),'total_MB':round(sum(fsz.values())/1048576,2),'live_files':len(live&set(files)),
 'categories':{k:[{'f':f,'MB':round(fsz.get(f,0)/1048576,4),'why':reason[f]} for f in sorted(v,key=lambda x:-fsz.get(x,0))] for k,v in cat.items()}}
json.dump(out,open('production-security-v1/inventory/classification.json','w'),ensure_ascii=False,indent=1)
print('toplam %d dosya / %.2f MB | canlı: %d dosya'%(len(files),out['total_MB'],out['live_files']))
for k,s in summary.items(): print('  %-18s %4d dosya  %8.2f MB'%(k,s['files'],s['MB']))
# aktif (A+B) tahmini production boyutu ve en büyük silme/arşiv adayları
print('--- aktif çekirdek (A+B): %.2f MB'%(summary['A_KEEP_ACTIVE']['MB']+summary['B_KEEP_SHARED']['MB']))
print('--- en büyük ARŞİV/SİL adayları:')
for f in sorted(cat['C_ARCHIVE']+cat['E_DELETE_CANDIDATE'],key=lambda x:-fsz.get(x,0))[:12]: print('   %7.2f MB  %s'%(fsz.get(f,0)/1048576,f))
