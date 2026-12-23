// Reparto: medidas y vestuario. Metros. Los mismos valores en TODAS las escenas.
// Dibujo 2D a tinta: cada quien con su tipo de rostro.
const P={piel:'#e0ab84',tinta:'#15100e'};
const SACO={saco:'#363d4c',puno:'#2a303d',pant:'#565962',zap:'#201e20',suela:'#d9d5cc',cuello:'#ebe8e1'};
const PROM={saco:'#672733',manga_c:'#ddd3bf',puno:'#421720',pant:'#565962',zap:'#ded9cf',suela:'#f1ede4',cuello:'#ebe8e1',prom:1};
const CASA={cuello:'#d8d0c4',ropa:'casa'};
const DEL={hem:.130,cint:.124,pecho:.140,fc:.082,fp:.090,bc:.076,bp:.084};
// Uniforme del colegio nuevo y variantes: mismas proporciones, otra gente
const VERDE={somS:'#1e3a2f',somP:'#3c3b36',jean:undefined,saco:'#2f5546',puno:'#24443a',pant:'#5b5a52',zap:'#242222',suela:'#d9d5cc',cuello:'#ebe8e1'},AZUL={...SACO};
const DERIVA=R=>{const v=(b,o)=>({...R[b],celular:undefined,celularD:undefined,bolsa:undefined,gafas:undefined,...o,torso:{...R[b].torso,...(o.torso||{})},cab:{...R[b].cab,...(o.cab||{})}});const st=(b,o)=>{const c=v(b,o);c.torso={...c.torso};delete c.torso.celular;delete c.torso.prom;return c;};
 return{
 duvan:st('samuel',{...VERDE,saco:'#37614f',manga_c:undefined,prom:undefined,rostro:'corazon',piel:'#c08a62',pelo:'tazon',cpelo:'#241c18',ojo:{w:.0215,h:.0165,sep:.0365},ceja:.0044,manga:[.047,.040,.035],pierna:[.056,.045,.041],torso:{hem:.126,cint:.122,pecho:.130,fc:.082,fp:.086,bc:.074,bp:.078},cab:{h:.226,w:.084,d:.098}}),
 celadora:st('helena',{rostro:'redondo',piel:'#c48f68',saco:'#34405a',puno:'#28324a',pant:'#22262f',cuello:'#34405a',cpelo:'#1f1917',torso:{hem:.156,cint:.146,pecho:.148,fc:.104,fp:.110}}),
 brayan_n:{...R.brayan,ropa:'camiseta',saco:'#a9b4bd',puno:'#98a3ad',cuello:'#a3aeb8',somS:'#7f8b9a',pant:'#55606f',somP:'#3b4452',jean:'#66717f',zap:'#dba57c',suela:'#c98f68',desc:1,brazo:[.068,.070,.064,.056,.050,.054,.046,.034],manga:[.078,.066,.052],gafas:undefined},
 brayan_p:{...R.brayan_h,saco:'#a9b4bd',puno:'#98a3ad',cuello:'#a3aeb8',somS:'#7f8b9a',pant:'#55606f',somP:'#3b4452',jean:'#66717f',zap:'#e2ae86',suela:'#cf9870',desc:1,torso:{...R.brayan_h.torso,hem:.214,cint:.200,fc:.128,bc:.118},manga:[.068,.060,.050]},
 brayan_u:{...R.brayan_h,...VERDE,ropa:'colegio',manga:[.062,.052,.043],torso:{...R.brayan_h.torso,hem:.180}},
 est1:st('tomas',{...AZUL,rostro:'cuadrado',piel:'#cf9a72',pelo:'rapado',cpelo:'#241b17'}),
 est2:st('luciana',{...AZUL,rostro:'redondo',piel:'#d29b72',pelo:'cola',cpelo:'#1d1512'}),
 est3:st('martin',{...AZUL,manga_c:undefined,prom:undefined,rostro:'largo',piel:'#e6b48e',pelo:'copete',cpelo:'#2a1f1a'}),
 est4:st('luciana',{...AZUL,rostro:'corazon',piel:'#b67f58',pelo:'mona',cpelo:'#17110f'}),
 est5:st('tomas',{...AZUL,rostro:'redondo',piel:'#f0cba9',pelo:'volumen',cpelo:'#7a5232'}),
 nue1:st('tomas',{...VERDE,rostro:'triangular',piel:'#dca67e',pelo:'volumen',cpelo:'#2b1e18'}),
 nue2:st('luciana',{...VERDE,rostro:'corazon',piel:'#e9bf9c',pelo:'cola',cpelo:'#5a3826'}),
 nue3:st('martin',{...VERDE,manga_c:undefined,prom:undefined,rostro:'cuadrado',piel:'#b07a54',pelo:'rapado',cpelo:'#1a1412'}),
 nue4:st('luciana',{...VERDE,rostro:'redondo',piel:'#c99068',pelo:'largo',cpelo:'#231815'}),
 pas1:st('wilmer',{saco:'#5a4a3e',puno:'#46392f',pant:'#33363d',pelo:'copete',cpelo:'#2a211c',bigote:0,arrugas:0,piel:'#c79069'}),
 pas2:st('marleny',{saco:'#4d6470',puno:'#3c505b',piel:'#dba982',pelo:'largo',cpelo:'#2b1e19'}),
 pas3:st('peaton',{saco:'#7a3e3a',puno:'#612f2c',piel:'#b27c56',pelo:'rapado',cpelo:'#161110'})};};
export const REPARTO=((R)=>{Object.assign(R,DERIVA(R));for(const c of Object.values(R)){c.cab={...c.cab,h:c.cab.h*1.07,w:c.cab.w*1.10,d:c.cab.d*1.08};}return R;})({
 brayan:{rostro:'redondo',lunar:1,acne:1,narizA:1.25,ojo:{w:.0185,h:.0128,sep:.0390},labioG:1.15,gafas:'#1b1a1e',gafaW:.0300,gafaH:.0225,gafaE:.55,gordo:1,ng:1.22,...P,piel:'#dba57c',...SACO,saco:'#6a7380',puno:'#575f6c',suela:'#8f8a82',ropa:'colegio',cab:{h:.238,w:.101,d:.107,mand:3.1,papada:.012,nariz:.014},pelo:'tazon',cpelo:'#2b2321',iris:'#4a2f1a',ceja:.0072,
   torso:{hem:.222,cint:.262,pecho:.214,fc:.205,fp:.150,bc:.136,bp:.126},manga:[.074,.060,.048],pierna:[.104,.076,.060],palo:1.10,pulsera:1},
 // la versión hermosa: otro cuerpo, los mismos ojos, el mismo lunar, la misma pulsera
 brayan_h:{rostro:'perfecto',lunar:1,narizA:.84,narizL:.0085,ojo:{w:.0246,h:.0102,fijo:1,iris:1.06,inc:.0050,sep:.0362,lin:1.35,ceja:-.0105,recta:.85},bocaW:.0232,labioG:1.35,labios:'#d98f80',...P,piel:'#e3b18a',saco:'#f4f2f1',somS:'#cdbcc4',puno:'#e4e0e0',cuello:'#f1eeee',pant:'#3b363d',somP:'#231f28',jean:'#5a535c',zap:'#e6e2da',suela:'#f4f1ea',ropa:'camiseta',cab:{h:.232,w:.081,d:.097,mand:2.4,papada:0,nariz:.018},pelo:'hermoso',cpelo:'#17161b',brillo:'#565a6a',iris:'#4a2f1a',ceja:.0070,ng:1.0,
   torso:{hem:.176,cint:.166,pecho:.184,fc:.100,fp:.112,bc:.092,bp:.102},manga:[.060,.049,.041],brazo:[.050,.052,.049,.043,.038,.0425,.036,.0265],pierna:[.080,.062,.056],palo:1.0,pulsera:1},
 martin:{rostro:'cuadrado',ojo:{w:.0205,h:.0122,inc:.0022,lin:1.1},bocaW:.026,...P,piel:'#f0c8a6',...PROM,ropa:'colegio',cab:{h:.236,w:.091,d:.104,mand:3.0,papada:0,nariz:.016},pelo:'volumen',cpelo:'#6b4428',iris:'#3a4632',ceja:.0062,
   torso:{hem:.156,cint:.160,pecho:.182,fc:.104,fp:.114,bc:.094,bp:.104},manga:[.064,.054,.044],pierna:[.076,.058,.050],palo:1.08},
 samuel:{rostro:'triangular',narizL:.004,ojo:{w:.0190,h:.0145,sep:.0360},bocaW:.027,...P,piel:'#c98f66',...PROM,ropa:'colegio',cab:{h:.230,w:.082,d:.099,mand:2.1,papada:0,nariz:.018},pelo:'copete',cpelo:'#3a2a22',iris:'#33241a',ceja:.0048,
   torso:{...DEL,hem:.140,cint:.140,pecho:.150,fc:.092,fp:.096},manga:[.054,.046,.040],pierna:[.062,.049,.045],palo:.92},
 tomas:{rostro:'largo',narizA:1.1,gafaE:1,gafaW:.0255,gafaH:.0235,ojo:{w:.0180,h:.0135},...P,piel:'#e8bb94',...SACO,ropa:'colegio',cab:{h:.230,w:.090,d:.100,mand:2.3,papada:.003,nariz:.013},pelo:'crespo',cpelo:'#33241e',iris:'#33241a',ceja:.0052,gafas:'#1c1a1a',
   torso:{hem:.138,cint:.136,pecho:.146,fc:.090,fp:.094,bc:.080,bp:.086},manga:[.050,.041,.035],pierna:[.066,.052,.047],palo:.95,celular:1},
 luciana:{rostro:'corazon',ojo:{w:.0225,h:.0185,inc:.002},...P,piel:'#f1caaa',...SACO,ropa:'falda',cab:{h:.226,w:.083,d:.098,mand:2.1,papada:0,nariz:.011},pelo:'largo',cpelo:'#4a2c22',iris:'#4a3020',ceja:.0042,pest:1,
   torso:{hem:.122,cint:.106,pecho:.126,fc:.076,fp:.092,bc:.070,bp:.076},manga:[.042,.035,.031],pierna:[.05,.04,.036],palo:.85,falda:'#3d4358'},
 marleny:{rostro:'redondo',ojo:{w:.0200,h:.0145},...P,piel:'#d19c74',...CASA,saco:'#8a5a4c',puno:'#734a3e',pant:'#4a4550',zap:'#5a463c',suela:'#c9beb0',cab:{h:.228,w:.090,d:.100,mand:2.1,papada:.004,nariz:.013},pelo:'mona',cpelo:'#3a2a24',iris:'#4a2f1a',ceja:.0042,pest:.6,ojeras:1,
   torso:{hem:.160,cint:.146,pecho:.148,fc:.108,fp:.112,bc:.092,bp:.090},manga:[.052,.044,.038],pierna:[.070,.054,.047],palo:.95,delantal:'#d8cfae'},
 wilmer:{rostro:'cuadrado',narizA:1.35,ojo:{w:.0180,h:.0115},...P,piel:'#b8825c',...CASA,saco:'#3f4a42',puno:'#313a34',pant:'#2b2f36',zap:'#1c1b1b',suela:'#2c2a2a',cab:{h:.234,w:.096,d:.104,mand:2.5,papada:.006,nariz:.018},pelo:'rapado',cpelo:'#6f6a66',iris:'#33241a',ceja:.0062,ojeras:1,arrugas:1,bigote:1,
   torso:{hem:.172,cint:.182,pecho:.172,fc:.140,fp:.118,bc:.100,bp:.100},manga:[.060,.050,.043],pierna:[.076,.058,.052],palo:1.05},
 senora:{rostro:'largo',narizA:1.1,ojo:{w:.0185,h:.0130},bolsaC:'#7a4a30',...P,piel:'#dcae88',...CASA,saco:'#7a6a80',puno:'#64566a',pant:'#3f4450',zap:'#4a3a34',suela:'#8a8078',cab:{h:.226,w:.092,d:.100,mand:2.0,papada:.005,nariz:.013},pelo:'mona',cpelo:'#7d7570',iris:'#33241a',ceja:.004,arrugas:1,
   torso:{hem:.165,cint:.158,pecho:.154,fc:.118,fp:.116,bc:.096,bp:.092},manga:[.054,.045,.039],pierna:[.070,.055,.050],palo:.95,bolsa:1},
 helena:{rostro:'corazon',narizL:.002,gafaW:.0270,gafaH:.0170,ojo:{w:.0205,h:.0140,inc:.001},...P,piel:'#efc7a6',...CASA,saco:'#5b6470',puno:'#4b535e',pant:'#2f333b',zap:'#2a2526',suela:'#1d1a1a',cuello:'#efe9dc',cab:{h:.230,w:.085,d:.099,mand:2.3,papada:.002,nariz:.014},pelo:'mona',cpelo:'#4a382c',iris:'#33403a',ceja:.0044,pest:.8,gafas:'#5a2f2a',
   torso:{hem:.142,cint:.128,pecho:.138,fc:.090,fp:.098,bc:.080,bp:.082},manga:[.050,.042,.037],pierna:[.062,.050,.046],palo:.92},
 sofi:{rostro:'redondo',ojo:{w:.0225,h:.0200,y:-.006},nino:1,...P,piel:'#dba57c',...CASA,saco:'#c99a4a',puno:'#a87e3a',pant:'#5a6a86',zap:'#a8434a',suela:'#e8e2d6',cuello:'#c99a4a',cab:{h:.208,w:.084,d:.094,mand:2.0,papada:0,nariz:.009},pelo:'cola',cpelo:'#1f1713',iris:'#4a2f1a',ceja:.0042,pest:1,
   torso:{hem:.112,cint:.104,pecho:.104,fc:.074,fp:.072,bc:.062,bp:.062},manga:[.038,.033,.030],pierna:[.046,.040,.038],palo:.72},
 peaton:{rostro:'largo',...P,piel:'#c99068',...CASA,saco:'#6f7f7a',puno:'#5a6864',pant:'#2f3a4e',zap:'#c9c4ba',suela:'#e8e4da',cuello:'#6f7f7a',cab:{h:.230,w:.086,d:.100,mand:2.3,papada:0,nariz:.014},pelo:'copete',cpelo:'#1f1814',iris:'#33241a',ceja:.005,
   torso:{hem:.140,cint:.136,pecho:.150,fc:.090,fp:.094,bc:.080,bp:.086},manga:[.052,.044,.038],pierna:[.064,.052,.047],palo:.92,celularD:1}
});
