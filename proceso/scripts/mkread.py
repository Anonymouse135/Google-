import os,re,sys,json
T={}
for l in open('kc2/list.tsv'):
    p=l.rstrip('\n').split('\t'); T[p[0]]=p
done=set(json.load(open('exag/read_done.json'))) if os.path.exists('exag/read_done.json') else set()
rows=[]
for cid,p in T.items():
    f=f'kc2/{cid}.tb.labeled.txt'
    if not os.path.exists(f) or cid in done: continue
    done.add(cid)
    L=[]
    for l in open(f):
        m=re.match(r"\[(\d\d:\d\d)\] (SAMULX|OTRO|\?\?)\s+(.*)",l.strip())
        if not m or m.group(2)!='SAMULX' or len(m.group(3).split())<4: continue
        L.append(m.group(3))
    if L: rows.append((p[3],p[4],int(p[2] or 0),' / '.join(L)))
rows.sort()
open(sys.argv[1],'w').write('\n'.join(f"## {d} | {t[:40]} | {v}v\n{x[:650]}" for d,t,v,x in rows))
json.dump(sorted(done),open('exag/read_done.json','w'))
print(len(rows),'clips con su voz')
