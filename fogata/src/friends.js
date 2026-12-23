// Los amigos. Cada función es una actuación propia de principio a fin.
import {K,ss,lerp,clamp,n1,E,BEAT} from './util.js';
import {INK,SKIN,O,mix,add,pol,D2R,ik,out2,limb,line,shape,ell,at,hand,eye,mouth,brow,blush,marsh,dot} from './draw.js';
const near=(t,c,w)=>Math.exp(-Math.pow((t-c)/w,2));

// ===== LUNA — ukelele. Toca con todo el cuerpo.
function uke(g,x,y,r,t,buzz){at(g,x,y,r,c=>{limb(c,[[10,0],[40,0]],4.6,'#7a4a26');for(let i=0;i<5;i++)line(c,[[16+i*5,-2.4],[16+i*5,2.4]],.7,'#e6cf9c');at(c,43,0,0,q=>shape(q,z=>z.roundRect(-2,-3.6,9,7.2,2),'#4d2c17',1.6));for(const s of[-1,1]){dot(c,[43.5,s*4.8],1.2,'#e6cf9c');dot(c,[47,s*4.8],1.2,'#e6cf9c')}
  shape(c,q=>{q.moveTo(12,0);q.bezierCurveTo(12,11,1,10,-1,7);q.bezierCurveTo(-5,14,-21,13,-21,0);q.bezierCurveTo(-21,-13,-5,-14,-1,-7);q.bezierCurveTo(1,-10,12,-11,12,0)},'#d98d3f');ell(c,2,0,4,4,0,'#3a1f10',1);line(c,[[-13,-4],[-13,4]],2,'#4d2c17');for(let i=-1;i<=1;i+=.67)line(c,[[-13,i*2],[14,i*2+Math.sin(t*90+i)*buzz],[42,i*1.6]],.45,'#fff6dc')})}
const JEAN='#40658a';
export function luna(g,t){
  const b=t/BEAT*Math.PI,play=t<11.86||t>19.2,fin=t>19.2,jump=t>=11.86&&t<14.6,watch=t>=14.6&&t<19.2;
  const sway=play?Math.sin(b/2)*(fin?6:4.2):0;
  let hy=46,air=0,stand=0;if(jump){stand=K(t,[[12.05,0],[12.12,-.15],[12.32,1,'out']]);air=t>12.24?Math.abs(Math.sin((t-12.24)*7.4))*20*Math.exp(-(t-12.24)*.55):0;hy=lerp(46,72,stand)+air}if(watch){stand=1;hy=66+Math.sin(t*2)*.7}
  const lean=sway+K(t,[[14.6,0],[15.0,12],[15.6,15],[15.78,-10,'out'],[16.1,8],[17.6,9],[17.8,17],[19.15,19]])*(watch?1:0)+(jump?Math.sin((t-12)*7.4)*4:0),hip=[watch?6:0,hy],a=(90-lean)*D2R,neck=pol(hip,a,48),hp=pol(neck,a+(play?Math.sin(b/2-.7)*.13:0),17.5);
  // pelo largo atrás, con inercia
  const hs=play?-Math.sin(b/2-1.1)*7:jump?-Math.cos((t-12.24)*7.4)*9:0,lift=jump?Math.max(0,Math.cos((t-12.24)*7.4))*16*Math.exp(-(t-12.24)*.5):watch?K(t,[[15.7,0],[15.8,13,'out'],[16.2,0]]):0;
  shape(g,c=>{c.moveTo(hp[0]-17,hp[1]+4);c.bezierCurveTo(hp[0]-25,hp[1]-20,hp[0]-24+hs*.6,hp[1]-38+lift,hp[0]-17+hs,hp[1]-60+lift);c.quadraticCurveTo(hp[0]-8+hs,hp[1]-55+lift,hp[0]-4+hs*.8,hp[1]-61+lift);c.quadraticCurveTo(hp[0]+4+hs*.8,hp[1]-54+lift,hp[0]+15+hs,hp[1]-59+lift);c.bezierCurveTo(hp[0]+24+hs*.5,hp[1]-36+lift,hp[0]+25,hp[1]-18,hp[0]+17,hp[1]+4)},'#2a2238');
  const tap=play?Math.max(0,Math.sin(b))*4.5:0,fy=air*.9;
  if(stand>.3){const k=Math.min(1,stand);limb(g,ik([hip[0]-4,hip[1]],[hip[0]-13,fy+8],35,34,-1),5,JEAN);limb(g,ik([hip[0]+4,hip[1]],[hip[0]+13,fy*1.1+8],35,34,1),5,JEAN);for(const s of[-1,1])shape(g,c=>c.roundRect(hip[0]+s*13-(s<0?9:4),fy*(s>0?1.1:1)-1,13,12,3),'#8c5a3a')}
  else{limb(g,[[-3,46],[-15,51],[-14,9]],5.4,JEAN);limb(g,[[3,46],[17,50],[16,9]],5.4,JEAN);shape(g,c=>c.roundRect(-22,-1,13,12,3),'#8c5a3a');at(g,12,0,tap*.055,c=>shape(c,q=>q.roundRect(-1,-1,14,12,3),'#8c5a3a'))}
  const raise=jump?ss(12.05,12.3,t):0,low=watch?1:0;
  let U=[neck[0]-1,neck[1]-24],ur=2.72+Math.sin(b/2)*.05;U=mix(U,[neck[0]+4,neck[1]+48],raise);ur=lerp(ur,Math.PI+Math.sin(t*15)*.22,raise);if(low){U=[neck[0]-20,neck[1]-38];ur=-1.9}
  // poncho
  const px=(u,v)=>[neck[0]+u,neck[1]+v],fl=jump?Math.cos((t-12.24)*7.4)*5:0;
  const poncho=()=>{const P=c=>{c.moveTo(...px(-6,3));c.lineTo(...px(6,3));c.quadraticCurveTo(...px(19,-16),...px(27+fl,-33+fl));c.lineTo(...px(9,-39));c.lineTo(...px(0,-45-fl));c.lineTo(...px(-9,-39));c.lineTo(...px(-27-fl,-33+fl));c.quadraticCurveTo(...px(-19,-16),...px(-6,3))};shape(g,P,'#c8553a');g.save();g.beginPath();P(g);g.clip();
    line(g,[px(-32,-24),px(-16,-29),px(0,-35),px(16,-29),px(32,-24)],4.5,'#f3dfb4');const z=[];for(let i=-7;i<=7;i++)z.push(px(i*4.2,-17-(7-Math.abs(i))*1.4+(i%2?3:0)));line(g,z,1.7,'#2f8f8b');line(g,[px(-14,-6),px(0,-11),px(14,-6)],2.6,'#f0b03a');g.restore();for(let i=-6;i<=6;i++){const u=i*4.2,v=-33-(1-Math.abs(i)/6.4)*11+fl*.5;line(g,[px(u,v),px(u-hs*.15,v-5)],1.1,'#f3dfb4')}};
  const kF=play?Math.floor(t/BEAT/2)%4:0,fret=[27,33,30,24][kF],neckP=pol(U,ur,fret),st=play?Math.sin(b*2+.4):0,strum=add(U,[Math.sin(ur)*st*8+2,Math.cos(ur)*-st*8]);
  if(raise>.2){limb(g,ik([neck[0]-9,neck[1]-7],pol(U,ur,18),24,24,1),5,SKIN);limb(g,ik([neck[0]+9,neck[1]-7],pol(U,ur,-14),24,24,-1),5,SKIN);poncho();uke(g,U[0],U[1],ur,t,0);hand(g,pol(U,ur,18));hand(g,pol(U,ur,-14))}
  else if(low){uke(g,U[0],U[1],ur,t,0);limb(g,ik([neck[0]-9,neck[1]-9],[U[0]+2,U[1]-13],24,24,-1),5,SKIN);poncho();const gasp=ss(15.68,15.8,t),h=mix([neck[0]+22,neck[1]-30],[hp[0]+9,hp[1]-13],gasp);limb(g,ik([neck[0]+10,neck[1]-10],h,24,24,-1),5,SKIN);hand(g,h)}
  else{poncho();uke(g,U[0],U[1],ur,t,play?.7:0);limb(g,ik([neck[0]-12,neck[1]-13],neckP,20,20,1),5,SKIN);hand(g,neckP);limb(g,ik([neck[0]+13,neck[1]-13],strum,20,20,-1),5,SKIN);hand(g,strum)}
  at(g,hp[0],hp[1],-(sway*1.3+(jump?Math.sin((t-12)*7.4)*7:0)+(watch?lean*.4:0))*D2R,c=>{ell(c,0,0,16.5,17,0,SKIN);const wide=t>11.86&&t<12.1,lx=wide?-6:jump?-5:watch?5:fin?3+Math.sin(b/4)*3:Math.sin(b/2)*2,sing=play?(Math.sin(b/2)*.5+.5)*(Math.floor(t/BEAT/2)%3?1:.25):0,gsp=watch&&t>15.7;
    blush(c,-9+lx,-5,.5);blush(c,9+lx,-5,.5);for(const s of[-1,1]){eye(c,s*6+lx,0,wide?1.45:gsp?1.3:1,{hap:play&&!(fin&&Math.sin(t*1.3)>.3)||jump&&!wide,rx:2.2,ry:3.4});for(const q of[-1,0,1])if(!play&&!jump)line(c,[[s*6+lx+q*1.8,3.4],[s*6+lx+q*2.8+s*.6,5.6]],.9)}
    mouth(c,lx*1.2,-7,play?3.6:jump&&!wide?6:3.2,play?sing*.75:jump&&!wide?.8:gsp?.8:.05,1.6,{round:play||wide||gsp});
    shape(c,q=>{q.moveTo(-17.5,-5);q.bezierCurveTo(-21,24,21,24,17.5,-5);q.quadraticCurveTo(15,8,9,9);q.quadraticCurveTo(2,10,-1,6);q.quadraticCurveTo(-5,11,-11,8);q.quadraticCurveTo(-15,6,-17.5,-5)},'#2a2238');
    const fw=[[-13,11,'#fff',4],[-6,15.5,'#f27a86',4.6],[2,17,'#fff',4.2],[10,14.5,'#f5bd3d',4.6],[15,9,'#fff',3.6]];for(const[x,y,k,s]of fw){for(let i=0;i<5;i++)ell(c,x+Math.cos(i*1.257)*s*.55,y+Math.sin(i*1.257)*s*.55,s*.42,s*.42,0,k,.8);dot(c,[x,y],s*.28,'#e8902a')}});
  if(play)for(let i=0;i<3;i++){const q=(t/BEAT/4+i/3)%1,x=hp[0]+26+q*20+Math.sin(q*7+i)*5,y=hp[1]-2+q*48,al=Math.sin(q*Math.PI);g.globalAlpha=al;at(g,x,y,Math.sin(q*8)*.3,c=>{ell(c,0,0,3,2.3,.4,'#ffd98a',.8);line(c,[[2.7,1],[2.7,12],...(i%2?[[7,9]]:[])],1.4,'#ffd98a')});g.globalAlpha=1}
}

// ===== BRUNO — el cirujano del malvavisco. Casi no se mueve; ese es el chiste.
export const brunoTip=t=>K(t,[[5.2,[-.36,.60,-.18]],[9.2,[-.33,.58,-.16]],[14.6,[-.36,.62,-.30]],[19.75,[-.38,.62,-.25]],[20.15,[-.46,1.06,-.95]],[20.9,[-.66,.70,-1.84]],[30,[-.66,.70,-1.84]]]);
export function bruno(g,t,out){
  const br=Math.sin(t*1.5)*.9,fin=t>19.2,given=t>21.1,hip=[0,46];
  const lean=K(t,[[5.2,5],[7,8],[9.2,9],[14.6,6],[15.7,6],[15.82,-5,'out'],[16.2,5],[19.2,6],[20.2,-4],[20.9,-11],[21.3,-9],[21.9,-3],[25,0]]),a=(90-lean)*D2R,neck=pol(hip,a,50+br),hp=pol(neck,a,18);
  limb(g,[[-8,46],[-24,52],[-23,9]],7,'#4a3c34');limb(g,[[8,46],[25,52],[25,9]],7,'#4a3c34');for(const s of[-1,1])shape(g,c=>c.roundRect(s*24-9,-1,18,12,4),'#2e2621');
  // camisa a cuadros
  const T=c=>{c.moveTo(neck[0]-9,neck[1]+3);c.quadraticCurveTo(neck[0]-25,neck[1]-1,neck[0]-26,neck[1]-14);c.quadraticCurveTo(-26,60,-22,40);c.lineTo(22,40);c.quadraticCurveTo(26,60,neck[0]+26,neck[1]-14);c.quadraticCurveTo(neck[0]+25,neck[1]-1,neck[0]+9,neck[1]+3)};
  shape(g,T,'#3f7d4e');g.save();g.beginPath();T(g);g.clip();for(let i=-3;i<=3;i++){line(g,[[i*9,36],[neck[0]+i*9,neck[1]+4]],3.2,'rgba(20,45,30,.55)');line(g,[[i*9+4,36],[neck[0]+i*9+4,neck[1]+4]],.8,'rgba(255,220,120,.6)')}for(let y=42;y<104;y+=10)line(g,[[-30,y],[0,y-1.5],[30,y]],3.2,'rgba(20,45,30,.55)');g.restore();line(g,[[0,41],[neck[0],neck[1]-3]],1.2);
  const roll=given?0:t*1.15;
  let H1=[neck[0]+4+Math.sin(roll*2)*.8,neck[1]-27],H2=[neck[0]+17+Math.sin(roll*2+1)*.8,neck[1]-20];
  if(fin){H1=K(t,[[19.2,H1],[20.15,[neck[0]-6,neck[1]-22]],[20.9,[neck[0]-22,neck[1]-26]],[21.2,[neck[0]-22,neck[1]-26]],[21.8,[-18,60]]]);H2=K(t,[[19.2,H2],[20.15,[neck[0]+8,neck[1]-18]],[20.9,[neck[0]-6,neck[1]-22]],[21.2,[neck[0]-6,neck[1]-22]],[21.8,[24,60]],[25,[24,60]]])}
  const wait=ss(11.95,12.12,t)*(1-ss(13.9,14.3,t))*(t<14.6?1:0);const up=[neck[0]-31,neck[1]+22];const LH=mix(H1,up,E.back(clamp(wait)));
  limb(g,ik([neck[0]-22,neck[1]-9],LH,25,25,wait>.5||fin?-1:1),8,'#3f7d4e');hand(g,LH,4.6);if(wait>.3)limb(g,[LH,[LH[0]-.5,LH[1]+10*wait]],3.4,SKIN,1.1);
  limb(g,out2([neck[0]+22,neck[1]-9],H2,25,25,1),8,'#3f7d4e');hand(g,H2,4.6);
  out.hand=H2;out.hand2=H1;
  // cabeza: cuadrada, barba, moño, lentes en la punta de la nariz
  const tk=near(t,12.88,.05),tilt=K(t,[[5.2,-5],[7.5,-9],[9.2,-9],[14.6,-5],[19.2,-6],[20.3,3],[20.9,9],[21.6,8],[23,2],[25,1]]);
  at(g,hp[0]+tk*-3,hp[1],(tilt+tk*6)*D2R,c=>{const lx=K(t,[[5.2,3.5],[14.6,3.5],[15.72,3.5],[15.84,-3],[17.55,-3],[17.7,-1.5],[19.2,3],[20.1,0],[20.6,-6],[21.8,-5],[23.2,1]]);ell(c,1,24,7,6.4,0,'#5b3a26');shape(c,q=>q.roundRect(-18,-15,36,34,12),SKIN);shape(c,q=>{q.moveTo(-18.5,4);q.bezierCurveTo(-18,24,18,24,18.5,4);q.bezierCurveTo(14,15,-14,15,-18.5,4)},'#5b3a26');
    const sm=ss(21.0,21.6,t),beardY=sm*1.5;shape(c,q=>{q.moveTo(-19,4);q.quadraticCurveTo(-13,-3,-6+lx,-3.5);q.quadraticCurveTo(lx,-1,6+lx,-3.5);q.quadraticCurveTo(13,-3,19,4);q.bezierCurveTo(22,-22,10,-31+br*.4,1,-31+br*.4);q.bezierCurveTo(-10,-31,-22,-22,-19,4)},'#5b3a26');for(const[x,y]of[[-9,-17],[-3,-23],[5,-21],[11,-14],[0,-15]])line(c,[[x,y],[x+1.2,y-5]],1,'#3a2416');
    if(sm>.05){mouth(c,lx,-9.5,5*sm,.0,2.4);}else if(t<11.4&&t>5.8){c.fillStyle='#e8776f';c.strokeStyle=INK;c.lineWidth=1.2;c.beginPath();c.ellipse(lx+3,-9.5,2.4,3,0,Math.PI,0);c.quadraticCurveTo(lx+5.6,-14,lx+3,-14);c.quadraticCurveTo(lx+.6,-14,lx+.6,-9.5);c.fill();c.stroke();line(c,[[lx-2.5,-9],[lx+6,-9]],1.4)}else line(c,[[lx-3,-9.5],[lx+3,-9.5]],1.6);
    const look=near(t,13.35,.33)*(t<14.6?1:0),shock=t>15.72&&t<19.2;for(const s of[-1,1]){const ex=s*7+lx;ell(c,ex,1,6,5,0,'rgba(255,255,255,.55)',1.6);if(sm>.3)eye(c,ex,1,1,{hap:1});else eye(c,ex+look*3.4+(shock?0:-.0),1+(shock?0:-.6),shock?1.25:.62,{rx:1.8,ry:3});brow(c,ex,shock?11.5:7.4+(look*1),s*(shock?-.12:sm>.3?-.2:.26),5.4,3.6,'#4a2d1c')}line(c,[[lx-1,1.4],[lx+1,1.4]],1.4);limb(c,[[lx-.5,-1],[lx+2.5,-4],[lx-.5,-4.6]],2.4,SKIN,.9);
    if(t>6.4&&t<9.2){const q=clamp((t-6.4)/2.4);c.fillStyle='rgba(160,210,255,.95)';c.beginPath();c.ellipse(-13-q*2,11-q*17,1.7,2.7,0,0,7);c.fill()}});
}

// ===== TEO — larguirucho; su malvavisco se incendia. Dos veces.
export function teo(g,t,out){
  const fin=t>19.2,watch=t>=14.6&&t<19.2,lit=fin?t>22.45:t>5.75&&t<14.6,panic=ss(5.95,6.2,t)*(1-ss(11.7,11.85,t))*(fin||watch?0:1);
  const hop=panic*Math.abs(Math.sin(t*10.5))*9,side=panic*Math.sin(t*5.25)*8;
  let hip=[side+K(t,[[11.7,0],[11.88,12,'out'],[12.1,-10,'out'],[12.6,-3],[14.6,0]]),86+hop+K(t,[[11.7,0],[11.86,-10],[12.05,6,'out'],[12.4,0],[12.9,-4],[13.45,2]])],lean=(fin?K(t,[[19.2,-6],[22.4,-7],[22.7,2],[25,3]]):watch?K(t,[[14.6,-4],[15.2,-13],[15.68,-15],[15.82,10,'out'],[16.2,-6],[17.6,-7],[17.8,-15]]):K(t,[[5.2,-3],[5.9,-6],[6.1,8,'out'],[11.7,2],[11.88,17,'out'],[12.1,-19,'out'],[12.7,-6],[14.6,-3]])+panic*Math.sin(t*10.5)*7);
  if(watch)hip=[0,85];const a=(90-lean)*D2R,neck=pol(hip,a,46),sh=pol(hip,a,41);
  const st=panic*Math.sin(t*10.5);const fL=[-11+K(t,[[11.85,0],[12.1,-15,'out'],[14.6,-9]])*(fin||watch?0:1),Math.max(0,st)*20],fR=[12,Math.max(0,-st)*20];
  for(const[f,s]of[[fL,-1],[fR,1]]){const k=ik([hip[0]+s*3,hip[1]],[f[0],f[1]+7],41,41,s);limb(g,k,4.6,SKIN);limb(g,[mix(k[1],k[2],.35),k[2]],5,'#fff');line(g,[add(mix(k[1],k[2],.4),[-2.4,0]),add(mix(k[1],k[2],.4),[2.4,0])],1.6,'#e14b3b');shape(g,c=>{c.moveTo(f[0]-5*s,f[1]+8);c.lineTo(f[0]+3*s,f[1]+8);c.quadraticCurveTo(f[0]+13*s,f[1]+5,f[0]+13*s,f[1]-1);c.lineTo(f[0]-5*s,f[1]-1)},'#e14b3b');limb(g,[[hip[0]+s*3,hip[1]],mix([hip[0]+s*3,hip[1]],k[1],.62)],10,'#e2b23c')}
  // suéter a rayas
  const N=7;for(let i=0;i<N;i++)limb(g,[mix(hip,neck,i/N*.95),mix(hip,neck,(i+1)/N*.95)],16,'#f4efe4');for(let i=0;i<N;i++)line(g,[mix(hip,neck,.04+i/N*.92),mix(hip,neck,.07+(i+.45)/N*.92)],15.6,i%2?'#f4efe4':'#2d6fb3');
  // palito y brazos
  let H=[neck[0]-24,neck[1]-22],an=2.85;if(!fin&&!watch){H=K(t,[[5.2,[-27,102]],[5.85,[-28,100]],[6.1,[-22,126],'out'],[6.5,[-24,120]],[11.7,[-24,120]],[11.9,[20,140],'out'],[12.04,[-20,158],'out'],[12.3,[-40,120],'out'],[12.9,[-26,112]],[14.6,[-24,114]]]);H=add(H,[side,hop]);an=K(t,[[5.2,2.95],[5.9,2.9],[6.15,2.25],[11.7,2.3],[11.9,.75,'out'],[12.04,2.0,'lin'],[12.3,3.3,'out'],[12.9,2.5],[14.6,2.45]])+panic*Math.sin(t*21)*.24}
  if(watch){H=[neck[0]-20,neck[1]-30];an=1.95}if(fin){H=K(t,[[19.2,[-28,104]],[22.4,[-29,105]],[22.7,[-24,118]],[25,[-24,117]]]);an=K(t,[[19.2,3.0],[22.4,2.98],[22.75,2.2],[25,2.15]])}
  const tip=pol(H,an,62);out.tip=tip;out.lit=lit&&!(t>12.04&&t<14.6);out.has=!(t>12.04&&t<19.2);out.toast=fin?ss(19.4,22.4,t):t>6?1:ss(5.2,5.8,t);out.flame=fin?ss(22.45,22.6,t):K(t,[[5.75,0],[6.0,.8,'back'],[8,1.1],[9.2,1.3],[11.9,1.4]]);
  const h2=fin?K(t,[[19.2,[neck[0]+19,hip[1]+6]],[22.8,[neck[0]+19,hip[1]+6]],[23.2,[neck[0]+15,neck[1]+13]],[25,[neck[0]+15,neck[1]+13]]]):watch?mix([neck[0]+14,hip[1]+2],[neck[0]+30,neck[1]+30],ss(15.7,15.82,t)*(1-ss(16.4,16.8,t))):t<5.9?[neck[0]+16,hip[1]+6]:t<11.7?[neck[0]+28+Math.sin(t*23)*9,neck[1]+18+Math.cos(t*19)*12]:K(t,[[11.7,[neck[0]+28,neck[1]+18]],[11.9,[neck[0]+32,neck[1]+34]],[12.15,[neck[0]-26,neck[1]+20]],[12.9,[neck[0]+10,neck[1]+36]],[13.4,[neck[0]+10,neck[1]+37]],[13.9,[neck[0]+15,neck[1]+10]],[14.6,[neck[0]+15,neck[1]+10]]]);
  limb(g,ik([sh[0]+6,sh[1]],h2,26,26,-1),6.4,'#2d6fb3');hand(g,h2);
  line(g,[pol(H,an,-12),tip],3.6,INK);line(g,[pol(H,an,-12),tip],1.9,'#9a6a3c');limb(g,ik([sh[0]-6,sh[1]],H,26,26,1),6.4,'#2d6fb3');hand(g,H);
  const hp=pol(neck,a,20),deadpan=fin&&t>22.9;
  at(g,hp[0],hp[1],(-lean*.3+panic*Math.sin(t*10.5+1)*9+(fin?K(t,[[22.5,0],[22.8,8],[23.3,-4],[25,-5]]):0))*D2R,c=>{limb(c,[[0,-16],[0,-22]],5,SKIN);ell(c,0,0,14,18.5,0,SKIN);const blow=panic>.5&&(t*1.35%1)<.45,lx=fin?K(t,[[19.2,-4.5],[22.5,-5],[22.75,-6],[23.0,-6],[23.25,0]]):watch?-5:t<11.7?K(t,[[5.2,3],[5.8,3],[5.95,-5]]):K(t,[[11.7,-5],[11.88,-6],[12.1,-3],[12.35,0],[13.3,1.5],[13.6,-5],[14.2,-5]]),ly=t>12.1&&t<13.4?3.5:t>13.5&&t<14.6?-2:0;
    for(const s of[-1,1]){eye(c,s*5.6+lx,3+ly*.6,1,{white:deadpan?4.6:panic>.3||t>11.7&&t<14.6?5.4:4.8,rx:deadpan?1.7:panic>.3?1.4:1.8,ry:3,px:deadpan?0:lx*.28,py:ly*.5});if(deadpan){c.fillStyle=SKIN;c.fillRect(s*5.6+lx-5.6,4.4,11.2,4.6);line(c,[[s*5.6+lx-5,4.4],[s*5.6+lx+5,4.4]],1.5)}brow(c,s*5.8+lx,deadpan?9.6:11.5+panic*1.5,deadpan?0:s*(panic>.3?-.5:-.15),3.8,2,'#b4521e')}
    dot(c,[lx*1.2-.5,-2.2],1.1,'#d98c6c');for(const[x,y]of[[-8,-3],[-5,-4.6],[8,-3],[5,-4.6]])dot(c,[x+lx*.8,y],.7,'#e09a72');
    if(blow){ell(c,lx*1.3-1,-8.5,2.2,2.2,0,'#5a1a22',1.4)}else mouth(c,lx*1.2,-7.5,deadpan?4:panic>.3?5:4,panic>.3?.8:t>11.75&&t<12.3?.9:t>13.4&&t<14.6?.02:watch&&t>15.7&&t<16.6?.8:0,deadpan?0:t>13.4&&t<14.6?-1.2:1.6,{round:panic<.3,teeth:panic>.3});
    const cu=[[-15,8],[-16,1],[-13,15],[-7,20],[0,22],[7,20],[13,15],[15,8],[16,1],[-9,14],[9,14],[0,17]];cu.forEach(([x,y],i)=>ell(c,x+Math.sin(t*10.5+i)*panic*1.3,y+Math.cos(t*10.5+i*2)*panic*1.5,5.6,5.4,0,'#e2702a',1.7));for(const[x,y]of[[-9,16],[0,18],[9,16],[-5,19],[5,19]])dot(c,[x,y],5,'#e2702a')});
  if(panic>.5&&(t*1.35%1)<.45){const q=(t*1.35%1)/.45;for(let i=0;i<3;i++){const p=mix([hp[0]-13,hp[1]-6],tip,.15+q*.55+i*.08);line(g,[p,mix(p,tip,.16)],1.2,`rgba(235,245,255,${.65*(1-q)})`)}}
  if(fin&&t>23.4){const q=clamp((t-23.4)/1.1);g.fillStyle=`rgba(225,232,245,${.4*(1-q)})`;g.beginPath();g.arc(hp[0]-14-q*13,hp[1]-9-q*3,3+q*6,0,7);g.fill()}
}

// ===== MILA — cachetes de hámster.
const EAT=[5.55,6.35,7.1,7.8,8.45];
export function mila(g,t,out){
  const fin=t>19.2,watch=t>=14.6&&t<19.2;let n=0;for(const e of EAT)n+=ss(e,e+.12,t);
  const cheek=fin?lerp(4.2,1.2,ss(20,23,t)):watch?5:t>11.4?K(t,[[11.4,5],[12.5,6.4],[12.6,4.4,'out'],[14.6,4.4]]):n;
  const slp=fin?ss(21.8,23.6,t):0,exc=t>11.8&&t<14.6?1:0,hy=(watch?58:44)+(exc?Math.abs(Math.sin(t*11))*7:0);
  const lean=fin?lerp(2,-17,E.io(slp))+Math.sin(t*1.4)*1.5:watch?K(t,[[14.6,-5],[15.3,-16],[15.7,-18],[15.82,9,'out'],[16.2,-13],[19.2,-15]]):Math.sin(t*2.3)*2,hip=[watch?-4:0,hy],a=(90-lean)*D2R,neck=pol(hip,a,37),hp=pol(neck,a,18.5);
  if(watch){limb(g,ik([hip[0]-4,hip[1]],[-12,7],29,29,-1),5,'#f7f2ea');limb(g,ik([hip[0]+4,hip[1]],[10,7],29,29,1),5,'#f7f2ea');for(const x of[-13,10])shape(g,c=>c.roundRect(x-6,-1,14,10,4),'#7a57c9')}
  else{const k=exc?Math.sin(t*22)*6:Math.sin(t*3.1)*3.5;limb(g,[[hip[0]-4,hy],[-12,47],[-13+k,14]],5,'#f7f2ea');limb(g,[[hip[0]+4,hy],[13,47],[13+(exc?-k:k),14]],5,'#f7f2ea');shape(g,c=>c.roundRect(-20+k,5,14,10,4),'#7a57c9');shape(g,c=>c.roundRect(7+(exc?-k:k),5,14,10,4),'#7a57c9')}
  // overol rosado
  limb(g,[mix(hip,neck,.6),neck],15,'#f7f2ea');shape(g,c=>{const p=pol(hip,a+Math.PI/2,14),q=pol(hip,a-Math.PI/2,14),r=pol(mix(hip,neck,.72),a-Math.PI/2,8.5),s=pol(mix(hip,neck,.72),a+Math.PI/2,8.5);c.moveTo(...p);c.lineTo(...q);c.lineTo(...r);c.lineTo(...s)},'#ef7f98');for(const s of[-1,1]){line(g,[pol(mix(hip,neck,.72),a+s*Math.PI/2,7),pol(neck,a+s*Math.PI/2,6)],3,'#ef7f98');dot(g,pol(mix(hip,neck,.70),a+s*Math.PI/2,6.6),1.4,'#ffd35a')}ell(g,...mix(hip,neck,.5),4,3.2,a-1.57,'#ffd35a',1.1);
  // manos
  const mth=[hp[0]+2,hp[1]-8],bag=[14,58];let hR=bag,hL=[-12,60],carry=null;
  if(t<11.4)for(let i=0;i<EAT.length;i++){const e=EAT[i];if(t>e-.42&&t<e+.2){const hnd=i%2;const p=K(t,[[e-.42,bag],[e-.04,mth],[e+.07,mth],[e+.2,bag]]);if(hnd){hL=K(t,[[e-.42,[-2,58]],[e-.04,[mth[0]-4,mth[1]]],[e+.07,[mth[0]-4,mth[1]]],[e+.2,[-12,60]]]);if(t<e)carry=[hL[0]+4,hL[1]+3]}else{hR=p;if(t<e)carry=[p[0]-3,p[1]+3]}}}
  if(exc){hL=[neck[0]-24+Math.sin(t*22)*4,neck[1]+20+Math.sin(t*22)*15];hR=[neck[0]+24-Math.sin(t*22+1)*4,neck[1]+20+Math.sin(t*22+1.4)*15]}
  if(watch){const u=ss(15.7,15.85,t);hL=mix([neck[0]-15,neck[1]-22],[hp[0]-17,hp[1]-8],u);hR=mix([neck[0]+13,neck[1]-24],[hp[0]+17,hp[1]-8],u)}
  if(fin){hR=[11+lean*.2,59];hL=[-9,59]}
  if(!watch){shape(g,c=>{c.moveTo(4,46);c.lineTo(28,46);c.quadraticCurveTo(31,58,27,69);c.lineTo(23,66);c.lineTo(19,70);c.lineTo(14,66);c.lineTo(9,70);c.lineTo(5,67);c.quadraticCurveTo(2,57,4,46)},'#8fd0e6');for(const[x,y]of[[10,69],[16,71],[22,69]])marsh(g,x,y,x,.8);shape(g,c=>c.roundRect(8,51,16,8,3),'#fff',1.2);line(g,[[11,55],[21,55]],1.6,'#ef7f98')}
  limb(g,out2([neck[0]-8,neck[1]-5],hL,18,18,-1),4.6,'#f7f2ea');limb(g,out2([neck[0]+8,neck[1]-5],hR,18,18,1),4.6,'#f7f2ea');
  const chew=t<11.4?Math.sin(t*15)*Math.min(1,n)*.8:fin?Math.sin(t*9)*(1-slp)*.8:Math.sin(t*12)*.5;
  at(g,hp[0],hp[1],-(lean*.55-slp*9+(exc?Math.sin(t*11)*7:0))*D2R,c=>{const q=cheek*1.75,lx=exc?-4:watch?-4:fin?-2*slp:Math.sin(t*.9)*2.5;for(const s of[-1,1]){ell(c,s*13,15,8,8,0,'#3aa7a0');line(c,[[s*9,14],[s*13,18],[s*17,14]],1,'rgba(10,70,70,.6)')}
    shape(c,z=>{z.moveTo(0,18);z.bezierCurveTo(13,18,18,9,17,0);z.bezierCurveTo(19+q*1.25,-3+chew,16+q,-15-q*.35,4,-16.5);z.lineTo(-4,-16.5);z.bezierCurveTo(-16-q,-15-q*.35,-19-q*1.25,-3-chew,-17,0);z.bezierCurveTo(-18,9,-13,18,0,18)},SKIN);
    for(const s of[-1,1])blush(c,s*(11+q*.8),-6,.35+cheek*.07,3.6+cheek*.45);
    shape(c,z=>{z.moveTo(-17.5,1);z.bezierCurveTo(-19,22,19,22,17.5,1);z.quadraticCurveTo(12,11,0,10);z.quadraticCurveTo(-12,11,-17.5,1)},'#3aa7a0');
    for(const s of[-1,1])eye(c,s*6.2+lx,2,slp>.4?0:exc||watch&&t>15.7?1.35:1,{hap:t<11.4&&EAT.some(e=>t>e+.05&&t<e+.45)||fin&&slp<.4,rx:2.3,ry:3.5});if(cheek>3.4&&!fin)for(const s of[-1,1])brow(c,s*6.5+lx,8,s*-.35,3,1.5);
    const op=t<11.4?EAT.reduce((m,e)=>Math.max(m,near(t,e-.03,.07)),0):exc&&t>12.45&&t<12.66?.9:0;if(slp>.6)mouth(c,lx,-7,2,.3+.2*Math.sin(t*3),1,{round:1});else if(op>.1)mouth(c,lx,-6,4,op,1,{round:1});else{line(c,[[lx-2.8,-6+chew*.8],[lx,-9-chew*.6],[lx+2.8,-6+chew*.8]],1.6);if(cheek>4&&!fin)marsh(c,lx+1,-8.6,.2,.55)}});
  if(carry)marsh(g,carry[0],carry[1],t*5,.95);hand(g,hL,3.2);hand(g,hR,3.2);
  if(slp>.7)for(let i=0;i<2;i++){const q=((t-23.2)*.5+i*.5)%1;if(q<0)continue;g.globalAlpha=Math.sin(q*Math.PI);at(g,hp[0]+18+q*12,hp[1]+18+q*24,.1,c=>line(c,[[-3,4],[3,4],[-3,-4],[3,-4]].map(p=>[p[0]*(.6+q*.5),p[1]*(.6+q*.5)]),1.6,'#dfe8ff'));g.globalAlpha=1}
}

// ===== SOL — envuelta en su saco. No tiene brazos, tiene actitud.
export const solX=t=>t<11.4?-1.12:t<14.6?K(t,[[12.35,-1.12],[12.62,-1.42,'lin'],[12.82,-1.42],[13.1,-1.75,'lin'],[13.3,-1.75],[13.58,-2.02,'lin']]):t<19.2?-1.2:-1.98;
export function sol(g,t){
  const fin=t>19.2,watch=t>=14.6&&t<19.2,H=[[12.35,12.62],[12.82,13.1],[13.3,13.58]];let y=0,sq=1,ln=0;
  for(const[a,b]of H){if(t>a-.16&&t<a)sq=1-.24*ss(a-.16,a-.02,t);if(t>=a&&t<b){const u=(t-a)/(b-a);y=Math.sin(u*Math.PI)*27;sq=1+.17*Math.sin(u*Math.PI);ln=-11*Math.cos(u*Math.PI)}if(t>=b&&t<b+.3){const q=t-b;sq=1-.2*Math.exp(-q*13)*Math.cos(q*26);ln=9*Math.exp(-q*8)*Math.cos(q*15)}}
  const b=t/BEAT*Math.PI;if(t<11.4)ln=Math.sin(b/2)*7;if(fin)ln=K(t,[[19.2,Math.sin(b/2)*5],[21.4,3],[22.3,17],[25,19]])+Math.sin(b/2)*1.6;if(watch)ln=K(t,[[14.6,0],[15.5,7],[15.72,-10,'out'],[16.1,5],[17.7,6],[17.85,11]]);
  const len=112*sq,w=1/Math.sqrt(sq),ang=(90-ln)*D2R,top=[Math.cos(ang)*len*1.0,y+Math.sin(ang)*len],c1=[0,y+len*.42];
  const ax=u=>{const m=1-u;return[2*m*u*c1[0]+u*u*top[0],m*m*(y+4)+2*m*u*c1[1]+u*u*top[1]]},nr=u=>{const p=ax(Math.max(0,u-.02)),q=ax(Math.min(1,u+.02)),d=Math.hypot(q[0]-p[0],q[1]-p[1]);return[-(q[1]-p[1])/d,(q[0]-p[0])/d]};
  const wd=u=>w*(lerp(17,23.5,ss(0,.45,u))-ss(.55,.75,u)*1.5)*Math.sqrt(clamp(1.03-Math.pow(u,9)));
  const body=c=>{const L=[],R=[];for(let i=0;i<=26;i++){const u=i/26,p=ax(u),n=nr(u),d=wd(u);L.push([p[0]+n[0]*d,p[1]+n[1]*d]);R.unshift([p[0]-n[0]*d,p[1]-n[1]*d])}[...L,...R].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p))};
  shape(g,body,'#6a4fc4');g.save();g.beginPath();body(g);g.clip();for(let i=0;i<7;i++){const u=.09+i*.098,p=ax(u),n=nr(u),d=wd(u);line(g,[[p[0]+n[0]*d,p[1]+n[1]*d+2],[p[0],p[1]-3],[p[0]-n[0]*d,p[1]-n[1]*d+2]],1.5,'rgba(35,18,85,.6)')}for(const[u,k,s]of[[.13,.5,2.6],[.24,-.4,3.2],[.35,.35,2.4],[.45,-.55,2.8],[.55,.6,2.6],[.31,-.75,2]]){const p=ax(u),n=nr(u),d=wd(u)*k;at(g,p[0]+n[0]*d,p[1]+n[1]*d,u*9,c=>{c.fillStyle='#ffd873';c.beginPath();for(let i=0;i<10;i++){const a=i*.6283,r=i%2?s*.45:s;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill()})}g.restore();
  const hc=ax(.80),hr=Math.atan2(top[1]-c1[1],top[0]-c1[0])-Math.PI/2;
  at(g,hc[0],hc[1],hr,c=>{ell(c,0,0,17.6,17,0,'#f2e4ff');ell(c,0,-.5,14.6,14.6,0,SKIN,1.8);c.save();c.beginPath();c.ellipse(0,-.5,14,14,0,0,7);c.clip();for(let i=-3;i<=3;i++)limb(c,[[i*4.4,15],[i*4.6+1,7.5-Math.abs(i)*1.2]],4.6,'#7b4a2a',.8);c.restore();
    limb(c,[[-14,8.5],[0,12.5],[14,8.5]],6.5,'#ff8fb0');line(c,[[-8,10],[-5,8.8],[-2,10.4]],1.2);line(c,[[2,10.6],[5,9],[8,10]],1.2);
    const sip=t<11.4&&t%2.6<1.5,lx=t<11.4?(sip?4.5:Math.sin(t)*2):t<14.6?-4:watch?4.5:K(t,[[19.2,3],[22.3,1]]),up=y>4,gasp=watch&&t>15.7;for(const s of[-1,1]){blush(c,s*8+lx,-5,.45,3);eye(c,s*5.2+lx,0,gasp?1.4:t>11.4&&t<12.2?1.4:sip?.5:1,{hap:up||fin&&t>21.6||t<11.4&&!sip&&Math.sin(t*2)>0,rx:1.9,ry:3})}
    if(sip)ell(c,lx+3,-7,1.7,1.7,0,'#5a1a22',1.3);else mouth(c,lx,-6.4,up?4.4:3.2,up?.8:gasp?.7:t>11.4&&t<12.2?.6:0,1.5,{round:gasp})});
  if(t<11.4){const m=[37,44];const sip=t%2.6<1.5,mp=[hc[0]+Math.cos(hr)*9+4,hc[1]-8];const pts=[[m[0]+1,m[1]+4],[m[0]+1,m[1]+24],[m[0]-2,m[1]+37],[mp[0]+7,mp[1]+2],mp];if(sip){line(g,pts,3.6,INK);line(g,pts,2,'#ff6f7d')}else{const q=[[m[0]+1,m[1]+4],[m[0]+2,m[1]+24],[m[0]-6,m[1]+33]];line(g,q,3.6,INK);line(g,q,2,'#ff6f7d')}
    limb(g,[[m[0]+8,m[1]+11],[m[0]+15,m[1]+7],[m[0]+8,m[1]+3]],2.6,'#f4efe4');shape(g,c=>c.roundRect(m[0]-9,m[1]-1,18,15,3),'#f4efe4');at(g,m[0],m[1]+6.5,0,c=>shape(c,z=>{z.moveTo(0,-4);z.bezierCurveTo(-7,1,-3,6,0,2);z.bezierCurveTo(3,6,7,1,0,-4)},'#e14b3b',0));for(let i=0;i<2;i++){const q=(t*.5+i*.5)%1;g.strokeStyle=`rgba(235,240,255,${.45*Math.sin(q*Math.PI)})`;g.lineWidth=2;g.beginPath();for(let k=0;k<8;k++)g.lineTo(m[0]-3+i*7+Math.sin(k*.8+t*3)*2,m[1]+17+q*8+k*2);g.stroke()}}
}

// ===== MAPACHE — el verdadero protagonista.
function racHead(g,x,y,r,o={}){at(g,x,y,r,c=>{for(const s of[-1,1]){ell(c,s*10,11,5.2,5.8,s*-.3,'#6d6a74');ell(c,s*10,11,2.6,3.2,s*-.3,'#2c2833',0)}shape(c,q=>{q.moveTo(-17,-2);q.quadraticCurveTo(-13,14,0,14);q.quadraticCurveTo(13,14,17,-2);q.quadraticCurveTo(9,-6,5,-10);q.quadraticCurveTo(0,-13,-5,-10);q.quadraticCurveTo(-9,-6,-17,-2)},'#8d8a96');const lx=o.lx||0;
    for(const s of[-1,1]){at(c,s*7+lx*.5,1.5,s*-.35,q=>ell(q,0,0,6.6,4.6,0,'#2c2833',0));line(c,[[s*2.5+lx*.5,8],[s*9+lx*.5,7.4]],2.6,'#f4efe4')}ell(c,lx,-6,5.4,4.2,0,'#f4efe4',0);const ch=o.chew||0;if(o.full)for(const s of[-1,1])ell(c,s*6+lx,-7+s*ch,4.4,4,0,'#f4efe4',1);
    for(const s of[-1,1]){if(o.blink){line(c,[[s*6.4+lx-2,2],[s*6.4+lx+2,2]],1.3,'#fff')}else{dot(c,[s*6.4+lx,2],2.7,'#fff');dot(c,[s*6.4+lx+(o.px||0),2+(o.py||0)],1.6,INK);dot(c,[s*6.4+lx+(o.px||0)+.6,2.7+(o.py||0)],.55,'#fff')}}ell(c,lx,-3.4,2.3,1.7,0,INK,0);line(c,[[lx-3.2,-6.6+ch*.7],[lx,-9.4],[lx+3.2,-6.6+ch*.7]],1.2);for(const s of[-1,1])for(const k of[0,1])line(c,[[s*5+lx,-5-k*1.6],[s*14+lx,-4-k*4]],.6,'rgba(255,255,255,.6)')})}
const paw=(g,p)=>ell(g,p[0],p[1],3.6,3,0,'#3b3642',1.8);
export function raccoon(g,t){
  if(t<11.4){ // detrás del tronco: espía, estira la pata, roba, se esconde
    const y=K(t,[[5.4,8],[5.9,48,'back'],[7.4,48],[7.55,44],[8.1,50],[8.45,52],[8.62,6,'in'],[9.2,6]]),px=K(t,[[5.9,0],[6.2,-2.4],[6.7,-2.4],[6.9,2.4],[7.3,2.4],[7.5,-2]]);const rr=ss(7.5,7.95,t)*(1-ss(8.05,8.35,t)),h=[lerp(-8,-40,rr),lerp(47,54,rr)];
    if(y>10){limb(g,[[0,y-34],[0,y-12]],22,'#8d8a96');racHead(g,0,y+4,Math.sin(t*3)*.05-rr*.18,{px,py:-.4,lx:px*.8,blink:t>6.75&&t<6.85,full:t>8.35,chew:Math.sin(t*20)});limb(g,[[-8,y-14],mix([-8,y-14],h,.5),h],5,'#6d6a74');paw(g,h);if(y>40)paw(g,[9,47]);if(t>8.0&&t<8.62)marsh(g,h[0]-1,h[1]+4,.4,1.05)}return}
  if(t>=14.6&&t<19.2){ // sale de la montaña de malvaviscos
    const y=K(t,[[17.32,-10],[17.5,46,'back'],[19.2,44]]);if(t<17.32)return;const px=K(t,[[17.55,0],[17.8,-2.3],[18.15,-2.3],[18.3,2.3],[18.6,2.3],[18.72,0]]),ch=t>17.6&&(t<17.85||t>18.72);limb(g,[[0,y-38],[0,y-12]],24,'#8d8a96');racHead(g,0,y+4,K(t,[[17.4,.2],[17.6,-.06],[18.7,0],[18.9,.09],[19.1,-.05]]),{px,lx:px*1.1,full:true,chew:ch?Math.sin(t*17)*1.3:0,blink:t>18.62&&t<18.72});
    for(const s of[-1,1]){const p=[s*7,y-13+Math.sin(t*17)*(ch?.8:0)];limb(g,[[s*12,y-22],[s*15,y-17],p],5,'#6d6a74');paw(g,p)}marsh(g,0,y-10,.15,1.5);const hx=Math.sin(t*5);marsh(g,-8,y+18+hx*.3,.5,.95);return}
  if(t>=19.2){ // instalado en la maleta como en un trono; come y mira la estrella
    const st=ss(22.9,23.15,t),b=Math.sin(t*2.2),bob=Math.sin(t*4)*.6*(1-st);const tl=[];for(let i=0;i<=8;i++){const u=i/8;tl.push([14+u*30,14+Math.sin(u*2.6)*22+Math.sin(t*2.4-u*3)*5*u])}for(let i=0;i<8;i++)limb(g,[tl[i],tl[i+1]],10-i*.5,i%2?'#2c2833':'#8d8a96');
    ell(g,0,19,17,19+b*.4,0,'#8d8a96');ell(g,0,17,10.5,13,0,'#cfcad2',0);const cy=(t*.62)%1,ea=t<22.8,hy=ea?K(cy,[[0,17],[.35,35],[.7,36],[1,17]]):lerp(35,20,st);
    racHead(g,0,47+bob,K(t,[[22.8,0],[23.1,.24],[24.2,-.1]]),{px:st*1.0*K(t,[[23,-1],[24,1.6]]),py:st*1.5,lx:st*-2,full:ea,chew:ea?Math.sin(t*18):0,blink:t%2.1<.09});for(const s of[-1,1]){const p=[s*6,hy];limb(g,[[s*13,30],[s*17,23],p],5,'#6d6a74');paw(g,p)}if(!(ea&&cy>.72))marsh(g,0,hy+3,.1,1.25);for(const s of[-1,1])ell(g,s*12,3,6,4,0,'#3b3642')}
}

// ===== MALETA acostada, a punto de reventar
export function caseOpen(g,t){
  const op=K(t,[[15.6,0],[15.72,1.25,'out'],[15.9,.95],[16.1,1.03],[16.3,1]]),sw=ss(14.7,15.55,t)*(1-op),jit=sw*Math.sin(t*61)*1.3,bul=sw*4;
  if(op>.02){const h=54*op;shape(g,c=>c.roundRect(-40,22,80,h,6),'#1b8880');shape(g,c=>c.roundRect(-36,26,72,Math.max(2,h-8),4),'#f0cfa0',1.6);for(let i=-2;i<=2;i++)line(g,[[i*14,28],[i*14,18+h]],1,'rgba(150,100,60,.5)');shape(g,c=>c.roundRect(-20,30,40,Math.max(1,h*.32),3),'#e3b98a',1.2)}
  if(op>.02){shape(g,c=>c.roundRect(-38,15,76,11,3),'#4a2f24',1.2)}
  shape(g,c=>{c.moveTo(-40-bul*.3,2);c.lineTo(40+bul*.3,2);c.quadraticCurveTo(43+bul,13,40,24);c.lineTo(-40,24);c.quadraticCurveTo(-43-bul,13,-40-bul*.3,2)},'#22a39a');for(let i=-4;i<=4;i++)line(g,[[i*8.6,6],[i*8.6,20]],1,'rgba(8,70,70,.5)');ell(g,-27,13,5,5,0,'#ffcf4a',1.2);at(g,25,13,.2,c=>shape(c,q=>q.roundRect(-6,-3.6,12,7.2,1.5),'#f2684d',1.2));
  if(op<=.02){shape(g,c=>{c.moveTo(-40,25+jit*.3);c.lineTo(40,25-jit*.3);c.quadraticCurveTo(43,32,39,38+bul+jit);c.quadraticCurveTo(0,41+bul*2.4+jit,-39,38+bul-jit);c.quadraticCurveTo(-43,32,-40,25)},'#1f968e');}
  for(const x of[-13,13]){const o=t>(x<0?15.2:15.4);at(g,x,24,o?.0:0,c=>{shape(c,q=>q.roundRect(-3.5,o?-7:-3,7,8,1.5),'#e6e2d6',1.4)})}
}
