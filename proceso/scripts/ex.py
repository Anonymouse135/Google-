import json,re,sys,random
C=json.load(open('an/corpus.json'))
pat=re.compile(sys.argv[1],re.I); n=int(sys.argv[2]) if len(sys.argv)>2 else 40; w=int(sys.argv[3]) if len(sys.argv)>3 else 170
hits=[]
for o in C:
    for m in pat.finditer(o['t']):
        s=max(0,m.start()-w); e=min(len(o['t']),m.end()+w)
        hits.append((o['tag'][:60],o['t'][s:e].replace('\n',' '))); break
random.seed(1); random.shuffle(hits)
print(len(hits),'hits')
for t,x in hits[:n]: print(f'[{t}] …{x}…')
