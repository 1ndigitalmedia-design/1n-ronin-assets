import os,hashlib,json,collections,subprocess
os.chdir('/home/user/1n-ronin-assets')
files=subprocess.run(['git','ls-files'],capture_output=True,text=True).stdout.splitlines()
files=[f for f in files if not f.startswith('production-security-v1/')]  # yeni çalışma klasörü hariç
by_hash=collections.defaultdict(list); ext_count=collections.Counter(); ext_size=collections.Counter(); dir_size=collections.Counter(); total=0
for f in files:
    try: data=open(f,'rb').read()
    except: continue
    h=hashlib.sha256(data).hexdigest(); sz=len(data); total+=sz
    by_hash[h].append((f,sz))
    e=os.path.splitext(f)[1].lower() or '(none)'; ext_count[e]+=1; ext_size[e]+=sz
    top=f.split('/')[0]; dir_size[top]+=sz
dups={h:v for h,v in by_hash.items() if len(v)>1}
dup_files=sum(len(v) for v in dups.values()); dup_waste=sum(sum(s for _,s in v[1:]) for v in dups.values())
out={'total_files':len(files),'total_bytes':total,'dup_groups':len(dups),'dup_files':dup_files,'dup_wasted_bytes':dup_waste,
 'by_ext':[{'ext':e,'n':ext_count[e],'bytes':ext_size[e]} for e in sorted(ext_count,key=lambda x:-ext_size[x])],
 'by_topdir':[{'dir':d,'bytes':dir_size[d]} for d in sorted(dir_size,key=lambda x:-dir_size[x])],
 'dup_examples':[[f for f,_ in v] for v in sorted(dups.values(),key=lambda v:-sum(s for _,s in v[1:]))[:25]]}
json.dump(out,open('production-security-v1/inventory/dedup.json','w'),indent=1)
mb=lambda b:round(b/1048576,2)
print('dosya:',len(files),'| toplam:',mb(total),'MB')
print('tekrar grubu:',len(dups),'| tekrar dosya:',dup_files,'| israf:',mb(dup_waste),'MB')
print('--- tür bazında (ilk 12, boyuta göre)')
for e in out['by_ext'][:12]: print('  %-8s %5d dosya  %8.2f MB'%(e['ext'],e['n'],mb(e['bytes'])))
print('--- en çok yer kaplayan tekrar grupları')
for g in out['dup_examples'][:8]: print('  =',' | '.join(g))
