from motor import Body
CUERPO=dict(
 brayan=Body(1.70,sho=.106,hip=.064,rad=.185),
  brayan_h=Body(1.83,sho=.115,hip=.050,rad=.115), martin=Body(1.80,sho=0.113,hip=.052,rad=.115), samuel=Body(1.70,sho=0.099,rad=.10), tomas=Body(1.71,sho=0.098,rad=.10),
 luciana=Body(1.63,sho=0.09,rad=.088), marleny=Body(1.58,sho=0.096,hip=.06,rad=.115), wilmer=Body(1.69,sho=0.109,hip=.06,rad=.14), senora=Body(1.57,sho=0.095,hip=.06,rad=.115), helena=Body(1.66,sho=0.095,hip=.055,rad=.10), sofi=Body(1.19,sho=0.094,hip=.055,rad=.075), peaton=Body(1.73,sho=0.098,rad=.097))

_B=lambda H,sho,rad,hip=.052:Body(H,sho=sho,rad=rad,hip=hip)
CUERPO.update(duvan=_B(1.60,.094,.09),celadora=_B(1.62,.095,.11,.058),brayan_n=CUERPO['brayan'],brayan_p=CUERPO['brayan_h'],est1=_B(1.72,.098,.10),est2=_B(1.61,.09,.088),est3=_B(1.76,.112,.112),est4=_B(1.59,.09,.088),est5=_B(1.69,.098,.10),
 nue1=_B(1.73,.098,.10),nue2=_B(1.62,.09,.088),nue3=_B(1.78,.112,.112),nue4=_B(1.60,.09,.088),pas1=_B(1.68,.108,.13,.06),pas2=_B(1.60,.096,.11,.06),pas3=_B(1.74,.098,.10))
