// Montaje. id, escena, plano, desde, hasta (s de cada plano), fi/fo: fundido de entrada/salida
const T=(id,esc,pl,ini,fin,o)=>({id,esc,pl,ini,fin,...o});
export const FILM=[
  T('01a','hayuelos','a',.2,5.0,{fi:.9}),T('01b','hayuelos','b',0,2.2),T('01c','hayuelos','c',.1,2.5),
  T('02a','calle26','a',.4,3.8),T('02b','calle26','b',0,3.6),
  T('03a','eldorado','a',.3,6.0),T('04a','eldorado','m',0,3.6),
  T('05a','salidas','d',.4,5.0),T('05b','salidas','a',.9,4.7),T('05c','salidas','e',0,2.7),T('05d','salidas','x',.1,2.8),
  T('06a','migracion','a',0,3.4),T('06b','migracion','b',0,2.9),T('06c','migracion','c',0,1.1),T('06d','migracion','d',0,1.2),T('06e','migracion','e',0,1.3),T('06f','migracion','f',0,1.6),T('06g','migracion','g',-.12,.6),T('06h','migracion','h',0,2.6),
  T('07a','tiendas','a',.3,2.9),T('07b','tiendas','b',0,1.8),T('07c','tiendas','c',.2,1.7),T('07d','tiendas','w',0,2.4),T('07e','tiendas','e',0,3.9),
  T('08a','pista','c',0,2.0),T('08b','pista','a',.9,3.1),T('08c','cabina','w',.2,2.9),T('08d','pista','b',0,3.2),
  T('09a','cabina','s',0,4.2),T('09b','cabina','p',0,2.9),T('09c','cabina','a',0,4.4),
  T('10a','montreal','a',.6,4.2),
  T('11a','yul','j',0,1.5),T('11b','yul','k',1.5,3.2),T('11c','yul','n',0,3.0),
  T('12a','yul','a',0,1.3),T('12b','yul','c',0,1.4),T('12c','yul','m',0,1.4),T('12d','yul','a',1.9,4.7),T('12e','yul','b',.2,5.3),T('12f','yul','d',0,2.3),
  T('13a','llegadas','m',.3,3.3),T('13b','llegadas','a',0,2.9),T('13c','llegadas','b',0,3.9),
  T('14a','nieve','a',0,3.4),T('14b','nieve','b',0,3.0),T('14c','nieve','c',0,5.2,{fo:1.6}),
];
