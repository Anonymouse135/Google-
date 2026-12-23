// Reparto: medidas y vestuario. Metros. Los mismos valores en TODAS las escenas.
// Todos comparten la misma piel de papel: sólo cambian ropa, pelo y cuerpo.
const P={piel:'#efe6d6',tinta:'#15110f'};
const SACO={saco:'#363d4c',puno:'#2a303d',pant:'#565962',zap:'#201e20',suela:'#d9d5cc',cuello:'#ebe8e1'};
const PROM={saco:'#672733',manga_c:'#ddd3bf',puno:'#421720',pant:'#565962',zap:'#ded9cf',suela:'#f1ede4',cuello:'#ebe8e1',prom:1};
const CASA={cuello:'#d8d0c4',ropa:'casa'};
const DEL={hem:.130,cint:.124,pecho:.140,fc:.082,fp:.090,bc:.076,bp:.084};
export const REPARTO={
 brayan:{...P,...SACO,saco:'#6a7380',puno:'#575f6c',suela:'#8f8a82',ropa:'colegio',cab:{h:.236,w:.086,d:.100,mand:2.35,papada:0,nariz:.014},pelo:'ondas',cpelo:'#1b1512',iris:'#4a2f1a',ceja:.0072,
   torso:{hem:.146,cint:.138,pecho:.152,fc:.092,fp:.096,bc:.084,bp:.090},manga:[.052,.044,.040],pierna:[.062,.050,.045],palo:.95,pulsera:1},
 // versión alterna, por si el protagonista es gordo: misma cara, misma ropa, misma dignidad
 brayan_g:{...P,...SACO,saco:'#6a7380',puno:'#575f6c',suela:'#8f8a82',ropa:'colegio',cab:{h:.238,w:.101,d:.107,mand:3.1,papada:.012,nariz:.014},pelo:'ondas',cpelo:'#1b1512',iris:'#4a2f1a',ceja:.0072,
   torso:{hem:.226,cint:.240,pecho:.206,fc:.200,fp:.146,bc:.132,bp:.122},manga:[.074,.060,.048],pierna:[.104,.076,.060],palo:1.10,pulsera:1},
 martin:{...P,...PROM,ropa:'colegio',cab:{h:.236,w:.091,d:.104,mand:3.0,papada:0,nariz:.016},pelo:'volumen',cpelo:'#5a3a22',iris:'#3a4632',ceja:.0062,
   torso:{hem:.156,cint:.160,pecho:.182,fc:.104,fp:.114,bc:.094,bp:.104},manga:[.064,.054,.044],pierna:[.076,.058,.050],palo:1.08},
 samuel:{...P,...PROM,ropa:'colegio',cab:{h:.230,w:.082,d:.099,mand:2.1,papada:0,nariz:.018},pelo:'copete',cpelo:'#33231a',iris:'#33241a',ceja:.0048,
   torso:{...DEL,hem:.140,cint:.140,pecho:.150,fc:.092,fp:.096},manga:[.054,.046,.040],pierna:[.062,.049,.045],palo:.92},
 tomas:{...P,...SACO,ropa:'colegio',cab:{h:.230,w:.090,d:.100,mand:2.3,papada:.003,nariz:.013},pelo:'crespo',cpelo:'#2a1c15',iris:'#33241a',ceja:.0052,gafas:'#1c1a1a',
   torso:{hem:.138,cint:.136,pecho:.146,fc:.090,fp:.094,bc:.080,bp:.086},manga:[.050,.041,.035],pierna:[.066,.052,.047],palo:.95,celular:1},
 luciana:{...P,...SACO,ropa:'falda',cab:{h:.226,w:.083,d:.098,mand:2.1,papada:0,nariz:.011},pelo:'largo',cpelo:'#2b1a12',iris:'#4a3020',ceja:.0042,pest:1,
   torso:{hem:.122,cint:.106,pecho:.126,fc:.076,fp:.092,bc:.070,bp:.076},manga:[.042,.035,.031],pierna:[.05,.04,.036],palo:.85,falda:'#3d4358'},
 marleny:{...P,...CASA,saco:'#8a5a4c',puno:'#734a3e',pant:'#4a4550',zap:'#5a463c',suela:'#c9beb0',cab:{h:.228,w:.090,d:.100,mand:2.1,papada:.004,nariz:.013},pelo:'mona',cpelo:'#2e211b',iris:'#4a2f1a',ceja:.0042,pest:.6,ojeras:1,
   torso:{hem:.160,cint:.146,pecho:.148,fc:.108,fp:.112,bc:.092,bp:.090},manga:[.052,.044,.038],pierna:[.070,.054,.047],palo:.95,delantal:'#d8cfae'},
 wilmer:{...P,...CASA,saco:'#3f4a42',puno:'#313a34',pant:'#2b2f36',zap:'#1c1b1b',suela:'#2c2a2a',cab:{h:.234,w:.096,d:.104,mand:2.5,papada:.006,nariz:.018},pelo:'rapado',cpelo:'#6f6a66',iris:'#33241a',ceja:.0062,ojeras:1,bigote:1,
   torso:{hem:.172,cint:.182,pecho:.172,fc:.140,fp:.118,bc:.100,bp:.100},manga:[.060,.050,.043],pierna:[.076,.058,.052],palo:1.05},
 senora:{...P,...CASA,saco:'#7a6a80',puno:'#64566a',pant:'#3f4450',zap:'#4a3a34',suela:'#8a8078',cab:{h:.226,w:.092,d:.100,mand:2.0,papada:.005,nariz:.013},pelo:'mona',cpelo:'#7d7570',iris:'#33241a',ceja:.004,
   torso:{hem:.165,cint:.158,pecho:.154,fc:.118,fp:.116,bc:.096,bp:.092},manga:[.054,.045,.039],pierna:[.070,.055,.050],palo:.95,bolsa:1},
 helena:{...P,...CASA,saco:'#5b6470',puno:'#4b535e',pant:'#2f333b',zap:'#2a2526',suela:'#1d1a1a',cuello:'#efe9dc',cab:{h:.230,w:.085,d:.099,mand:2.3,papada:.002,nariz:.014},pelo:'mona',cpelo:'#4a382c',iris:'#33403a',ceja:.0044,pest:.8,gafas:'#5a2f2a',
   torso:{hem:.142,cint:.128,pecho:.138,fc:.090,fp:.098,bc:.080,bp:.082},manga:[.050,.042,.037],pierna:[.062,.050,.046],palo:.92},
 sofi:{...P,...CASA,saco:'#c99a4a',puno:'#a87e3a',pant:'#5a6a86',zap:'#a8434a',suela:'#e8e2d6',cuello:'#c99a4a',cab:{h:.208,w:.084,d:.094,mand:2.0,papada:0,nariz:.009},pelo:'cola',cpelo:'#1f1713',iris:'#4a2f1a',ceja:.0042,pest:1,
   torso:{hem:.112,cint:.104,pecho:.104,fc:.074,fp:.072,bc:.062,bp:.062},manga:[.038,.033,.030],pierna:[.046,.040,.038],palo:.72},
 peaton:{...P,...CASA,saco:'#6f7f7a',puno:'#5a6864',pant:'#2f3a4e',zap:'#c9c4ba',suela:'#e8e4da',cuello:'#6f7f7a',cab:{h:.230,w:.086,d:.100,mand:2.3,papada:0,nariz:.014},pelo:'copete',cpelo:'#1f1814',iris:'#33241a',ceja:.005,
   torso:{hem:.140,cint:.136,pecho:.150,fc:.090,fp:.094,bc:.080,bp:.086},manga:[.052,.044,.038],pierna:[.064,.052,.047],palo:.92,celularD:1}
};
