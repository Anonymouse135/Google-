"""Pared de medidas para la hoja de personajes: rayas cada 10 cm, más gruesas cada 50."""
from parqueadero import *
def construir(spp=48):
    concreto(); pintura(1024,'panete',(.80,.76,.66)); liso('negro',(.03,.03,.032))
    S=Set('estudio'); m=S.material; m('concreto','concreto',.45,.55,.05,bump=.3,tinte=(.62,.62,.62)); m('pared','panete',.5,.85,.025,bump=.3,tinte=(.92,.93,.95)); m('negro','negro',1,.9,.02,tinte=(6,6,6)); m('zocalo','negro',1,.6,.04,tinte=(4,4,4.2))
    S.panel('piso','concreto',(-5,0,8),(10,0,0),(0,0,-8.75),.05); S.panel('pared','pared',(-5,0,-.75),(10,0,0),(0,3.4,0),.05); S.add('zoc','zocalo',Malla().caja((0,.045,-.735),(10,.09,.03),sub=.3)); L=Malla()
    for i in range(1,21): g=.007 if i%5==0 else .0028; L.caja((0,i*.1,-.748),(10,g,.003),sub=.3)
    S.add('rayas','negro',L,sin_sombra=1); S.cielo=dict(cenit=(.62,.64,.68),horizonte=(.58,.59,.61),suelo=(.2,.2,.2),dir=(-.55,.62,.56),clave=(.85,.80,.72),ang=.16,brillo=.3,niebla=dict(col=(.5,.5,.5),d=400)); S.hornear(spp,sondas=((-4,4,9),(.15,2.4,5),(-.6,5,7)),env=(0,1.2,2))
if __name__=='__main__': construir(int(sys.argv[1]) if len(sys.argv)>1 else 48)
