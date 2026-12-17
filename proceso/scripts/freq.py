import re,sys
txt=open(sys.argv[1],encoding='utf-8').read().replace('\n',' ').lower()
txt=txt.replace('&nbsp;',' ')
terms=["bro","brother","hermano","mano","marico","marica","huevón","güevón","verga","coño","pana","panas","chamo","vale","me entiendes","entiendes","sabes","o sea","tipo","literal","literalmente","la verdad","de verdad","papi","muchachos","chat","stream","okay","ok","dale","te lo juro","qué lo que","hablen claro","loco","obviamente","realmente","básicamente","pues","fino","burda","arrecho","ladilla","chimbo","parce","gonorrea","smoke","humo","beef","random","clip","clips","fake","real","hater","haters","ajá","bueno","mira","miren","oye","nada","vaina","chico","cónchale","épale","epa","ahorita","full","cool","fan","fans","team","drama","contenido","chévere","sin exagerar","yo qué sé","tal","un montón","por privado","privado","comunidad","[ __ ]","what the fuck","fuck","shit","money","business","respect","cringe","hate","streamer","streamers","live","dm","story","following","followers","chill","flow","date","fifa","bet","apuestas","casino","sponsor","break","link","clout","manager","wey","güey","men","brother","vergación","mierda","puta","carajo","joder","mamagüevo","mmgv","pendejo","gafo","pajúo","becerro","malandro","sapo","rata","jeva","rumba","bochinche","peo","coroto","corotos","pelabola","chalequear","chalequeo","echar los perros","naguará","na guará","nojoda","no joda"]
for t in terms:
    n=len(re.findall(r'(?<![\wáéíóúñ])'+re.escape(t)+r'(?![\wáéíóúñ])',txt))
    if n: print(n,t)
print("words",len(txt.split()))
