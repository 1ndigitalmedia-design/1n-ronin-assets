import json,glob,os
os.chdir('/home/user/1n-ronin-assets')
man=json.load(open('production-security-v1/dist/v1/manifest.json'))
have=set(man['files'].keys())
allreq=set()
cap={}
for f in sorted(glob.glob('production-security-v1/qa-vr-*.json')):
    d=json.load(open(f)); cap[os.path.basename(f)]={'reqs':d['reqs'],'r404':d.get('r404'),'ronin':d['ronin']}
    for r in d['reqs']: allreq.add(r)
# yalnız depo yollarına çözülenler (üçüncü taraf/wixstatic hariç — onlar Worker'da değil)
repo_like=lambda r: r.startswith(('wix-','n1-')) and '://' not in r and any(r.endswith(e) for e in ('.js','.css','.bin','.webp','.png','.jpg','.jpeg','.mp4','.svg','.woff2','.json'))
needed=set(r for r in allreq if repo_like(r))
missing=sorted(n for n in needed if n not in have)
# depoda var mı?
present=lambda p: os.path.exists(p)
print('toplam çalışma-zamanı istek (depo yolu):',len(needed))
print('MANİFEST EKSİĞİ:',len(missing))
for m in missing: print('  %-55s %s'%(m,'(depoda VAR)' if present(m) else '(DEPODA YOK!)'))
json.dump({'missing':missing,'needed':sorted(needed),'captures':{k:{'tier':v['ronin'].get('tier'),'canvas':v['ronin'].get('canvas'),'r404':v['r404']} for k,v in cap.items()}},open('production-security-v1/qa-vr-missing.json','w'),indent=1)
