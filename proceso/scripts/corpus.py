# Junta todas las líneas etiquetadas en un corpus único con etiqueta de fuente y contexto previo.
import os,glob,re,json,datetime
R='/home/user/Google-/datos/transcripciones'; S='/tmp/claude-0/s/981758925047/scratchpad'
titles={}
for l in open('/home/user/Google-/datos/fuentes/kick_clips_lista.tsv'):
    p=l.rstrip('\n').split('\t')
    if len(p)>=5: titles[p[0]]=(p[3],p[4],p[2])
def ttdate(i):
    try: return datetime.datetime.utcfromtimestamp(int(i)>>32).strftime('%Y-%m-%d')
    except: return '?'
src=[]
for f in sorted(glob.glob(R+'/kick_clips_turbo/*.labeled.txt')):
    cid=os.path.basename(f).split('.')[0]; d,t,v=titles.get(cid,('?','?','0'))
    src.append((f,f'KC {d} · {t}',d,int(v or 0)))
for f in sorted(glob.glob(R+'/kick_directos_turbo/*.labeled.txt')): src.append((f,'DIR 2026-12','2026-12',0))
seen=set()
for d in (R+'/tiktok_turbo', S+'/tt3'):
    for f in sorted(glob.glob(d+'/*.labeled.txt')):
        i=os.path.basename(f).split('.')[0]
        if i in seen: continue
        seen.add(i); src.append((f,f'TT {ttdate(i)}',ttdate(i),0))
for f in glob.glob(R+'/youtube_videos_usuario/*.labeled.txt'):
    src.append((f,'RP' if 'recordando' in f else 'CTC','2026',0))
for f in glob.glob(R+'/clips_usuario_turbo/*.labeled.txt'): src.append((f,'UC','2026',0))
out=[]; nw=0
for f,tag,d,v in src:
    prev=''
    for l in open(f):
        m=re.match(r'\[(\d+:\d+)\]\s+(SAMULX|OTRO|\?\?)\s+(.*)',l.rstrip())
        if not m: continue
        ts,who,txt=m.groups()
        if who=='SAMULX':
            out.append({'tag':tag,'date':d,'views':v,'ts':ts,'ctx':prev[-160:],'t':txt}); nw+=len(txt.split())
        prev=f'{who}: {txt}'
json.dump(out,open(S+'/an/corpus.json','w'),ensure_ascii=False)
print(len(src),'archivos',len(out),'líneas SAMULX',nw,'palabras')
from collections import Counter
print(Counter(o['tag'].split()[0] for o in out))
