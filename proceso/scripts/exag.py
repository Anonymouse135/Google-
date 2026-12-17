# Detector de posibles exageraciones: marca líneas con patrones de hipérbole y guarda contexto
import re,sys,glob,os,json
P={
 'numero':r"\b(\d{2,}[\d.,]*|mil|miles|millón|millones|cien|cientos|veinte|treinta|cincuenta|mil millones)\b",
 'aprox':r"\b(como (unos?|unas?|cinco|diez|veinte|mil|\d+)|más de \d+|por lo menos)\b",
 'literal':r"\bliteralmente\b",
 'total':r"\b(siempre|nunca|más nunca|jamás|todo el mundo|toda la gente|todos los días|toda la vida|toda la noche|todo el día|nadie|ninguno|en la vida)\b",
 'hasta':r"\bhasta (mi|el|la|los|las|para|pa'|un|una|en|cuando)\b",
 'super':r"\b(histórico|bestia|imposible|demasiado|súper|muy,? muy|el mejor|la mejor|el peor|la peor|del mundo|de la historia|gigante|enorme|poderos[oa]s?|brutal|increíble|infinit[oa])\b",
 'comp':r"\b(como (un|una|si)|más que (tú|usted|mi|un|una)|parece(s)? (un|una))\b",
 'drama':r"\b(manden ayuda|por favor|me muero|me morí|me mata|matando|no puedo más|ya no aguanto|sigo triste|no todo es un chiste)\b",
 'repe':r"\b(\w{3,}(?: \w+){0,3})[,.!?]? \1[,.!?]? \1\b",
}
R={k:re.compile(v,re.I) for k,v in P.items()}
out=[]
for f in sys.argv[1:]:
    L=[l.rstrip('\n') for l in open(f,encoding='utf-8',errors='ignore')]
    for i,l in enumerate(L):
        m=re.match(r"\[(\d\d:\d\d)\] (SAMULX|OTRO|\?\?)\s+(.*)",l)
        if m: t,who,txt=m.groups()
        else: t,who,txt='','?',l
        if who=='OTRO': continue
        cats=[k for k,r in R.items() if r.search(txt)]
        if not cats: continue
        ctx=' / '.join(x.split(']',1)[-1].strip()[:110] for x in L[max(0,i-2):i])
        out.append(dict(f=os.path.basename(f),t=t,who=who,cats=cats,txt=txt,ctx=ctx))
json.dump(out,open(os.environ.get('OUT','cands.json'),'w'),ensure_ascii=False)
from collections import Counter
print(len(out)); print(Counter(c for o in out for c in o['cats']))
print(Counter(o['who'] for o in out))
