import {HAIR} from './chars.js'; import {rng} from './tex.js';
const S=[[0,.150,.115],[.2,.148,.112],[.6,.150,.108],[.86,.166,.105],[.96,.130,.088],[1.03,.052,.05]];
export const CAST={
  yo:{leg:.77,tor:.45,r:.185,sh:.158,hair:HAIR.wolf(),glasses:{},pods:1,pack:{c:'#26262b',c2:'#4c4c55',c3:'#b9b9c2'},pants:'#3f5273',shoe:'#f3f1ec',sole:'#ffffff',top:{k:'hoodie',c:'#4f8f8b',c2:'#3b6f6c',hood:1,len:.03,fat:1.05}},
  papa:{leg:.86,tor:.52,r:.18,sh:.185,hair:HAIR.short('#3a302b',{s:5}),pants:'#4a4239',shoe:'#5a3a26',sole:'#2b211b',top:{k:'chaqueta',c:'#7d5a3c',c2:'#5b3f29',in:'#dfe6ea',len:.03,fat:1.12}},
  hermana:{leg:.78,tor:.45,r:.175,sh:.15,hair:HAIR.largo('#2f1e17'),pants:'#2f3444',shoe:'#6b4a33',sole:'#3b2a1e',boot:1,glove:'#f0e6d6',top:{k:'puffer',c:'#b8446a',c2:'#8c2f4e',len:.10,fat:1.18},scarf:{c:'#f0e0c0',c2:'#c9a97a'},hat:{k:'gorro',c:'#f0e6d6',c2:'#d9c9ae',pom:'#fff',el:35}},
  novio:{leg:.88,tor:.52,r:.18,sh:.185,hair:HAIR.short('#5b3c28',{s:8}),beard:'#6b4a33',pants:'#3a3a3f',shoe:'#4a4038',sole:'#25201c',boot:1,glove:'#2a2a30',top:{k:'puffer',c:'#2f5d50',c2:'#1f4038',len:.09,fat:1.2},scarf:{c:'#a33a35',c2:'#e9d9c5'},hat:{k:'gorro',c:'#33373f',c2:'#23262c',el:34}},
  migracion:{leg:.84,tor:.52,r:.18,sh:.182,hair:HAIR.short('#1f1a18',{s:12}),pants:'#23293a',shoe:'#1c1a1a',sole:'#111',top:{k:'oficial',c:'#e9edf1',c2:'#9aa3ad',tie:'#26324f',badge:'#c9a94a',len:-.03,fat:1.05}},
  mostrador:{leg:.80,tor:.47,r:.175,sh:.155,hair:HAIR.mono('#241a16'),pants:'#5b5d63',skirt:{l:.42,c:'#6a6c72',w:.15},legW:.055,bare:0,shoe:'#1d1a1a',sole:'#111',top:{k:'sueter',c:'#c8202f',c2:'#8f1420',len:-.03}},
  auxiliar:{leg:.81,tor:.47,r:.175,sh:.155,hair:HAIR.mono('#3b241a'),pants:'#4a4b50',skirt:{l:.42,c:'#66686e',w:.15},legW:.055,shoe:'#1d1a1a',sole:'#111',scarf:{c:'#c8202f',c2:'#2a4b8d'},top:{k:'sueter',c:'#c8202f',c2:'#8f1420',len:-.03}},
  cbsa:{leg:.87,tor:.53,r:.182,sh:.190,hair:HAIR.short('#6a4a30',{s:21}),pants:'#1b2338',shoe:'#17171a',sole:'#0c0c0c',boot:1,sleeve:'#26345a',top:{k:'oficial',c:'#26345a',c2:'#18213c',vest:'#141a2b',pouch:'#1f2740',tag:'#dfe3ea',belt:'#0e0f14',len:-.02,fat:1.1}},
  pista:{leg:.84,tor:.51,r:.18,sh:.18,hair:HAIR.short('#241c18',{s:31}),pants:'#2c3854',shoe:'#3a2f28',sole:'#1b1613',boot:1,sleeve:'#2c3854',top:{k:'x',c:'#2c3854',c2:'#1d2740',vest:'#e5ee2f',ref:'#e8ecef',sleeveRef:1,len:.02,fat:1.12},hat:{k:'casco',c:'#f4f4f0',c2:'#d8452f'}},
};
const TOP=['#7b3f61','#2f5f8a','#d08a2e','#4f6f4a','#8a8f98','#b34a3c','#39424e','#c9b28f','#5c4b8a','#dfe3e6','#2d7f86','#a8475b','#6e7f3a','#e2b23c'],PAN=['#2e3850','#3b3b40','#59626f','#6b5a45','#22252c','#7a7f88'],HC=['#1c1715','#2b1f1a','#46301f','#6b4a2c','#3a2a22','#8a6236'];
export function passenger(i,o={}){const r=rng(i*977+13);for(let k=0;k<4;k++)r();const p=a=>a[r()*a.length|0],fem=r()<.5,old=r()<.16,kid=o.kid??r()<.08,h=(kid?.72:.94+r()*.13);const hc=old?'#c4bfb6':p(HC);
  const hk=fem?p(['largo','bob','cola','rizo','mono','largo']):p(['short','short','short','rizo','calvo','short']);const hair=hk==='short'?HAIR.short(hc,{s:i+2}):HAIR[hk](hc);const k=p(['hoodie','chaqueta','puffer','camisa','sueter','chaqueta','abrigo']);const c=p(TOP),xmas=o.xmas??r()<.26;
  const dk=a=>'#'+[1,3,5].map(j=>Math.round(parseInt(a.slice(j,j+2),16)*.68).toString(16).padStart(2,'0')).join('');
  const D={leg:.81*h,tor:.485*h,r:.177*(kid?.95:1),sh:(fem?.152:.178)*h,hair,pants:p(PAN),shoe:p(['#eceae5','#3a2f28','#1f1f22','#8a4b3a','#c9c4ba']),sole:p(['#ffffff','#2a2320']),top:{k,c,c2:dk(c),hood:k==='hoodie',in:k==='chaqueta'||k==='abrigo'?p(['#e6e2d8','#c8d2da','#3a3f47']):0,len:k==='abrigo'?.22:k==='camisa'?-.02:.03,fat:k==='puffer'?1.16:1+r()*.14}};
  if(r()<.22)D.glasses={};if(!fem&&!kid&&r()<.3)D.beard=hc;if(r()<.25)D.pack={c:p(['#3d4f6b','#6b3d3d','#3f5a45','#55524e']),c2:'#8a8a8a'};if(fem&&r()<.22){D.skirt={l:.40,c:p(PAN),w:.19};D.legW=.055;}
  if(r()<.2)D.scarf={c:p(TOP),c2:'#fff'};
  if(xmas){const q=r();if(q<.4)D.hat={k:'santa',c:'#c9252f',el:32};else if(q<.8){D.top={k:'navidad',c:p(['#b3272f','#2c6b44','#27406b']),c2:'#f3efe4',len:.02,fat:1.05};}else D.hat={k:'gorro',c:'#2c6b44',c2:'#b3272f',pom:'#fff',el:34};}
  else if(r()<.12)D.hat={k:'gorra',c:p(TOP),c2:'#2b2b2f'};return D;}
