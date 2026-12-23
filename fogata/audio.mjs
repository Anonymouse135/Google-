// Banda sonora 100% sintetizada: música, ambiente y efectos sincronizados con la acción.
import fs from 'fs';
const SR=48000,DUR=25,N=SR*DUR,B=60/112,TAU=Math.PI*2;let sd=7;const rnd=()=>{sd=sd*16807%2147483647;return sd/2147483647},nz=()=>rnd()*2-1;
const bus=()=>[new Float32Array(N),new Float32Array(N)],dry=bus(),wet=bus(),far=bus();const mt=m=>440*2**((m-69)/12);
function put(b,t,x,g=1,p=0){const o=Math.round(t*SR),l=g*Math.cos((p+1)*Math.PI/4),r=g*Math.sin((p+1)*Math.PI/4);for(let i=0;i<x.length;i++){const k=o+i;if(k<0||k>=N)continue;b[0][k]+=x[i]*l;b[1][k]+=x[i]*r}}
const both=(t,x,g,p,w=.25)=>{put(dry,t,x,g,p);put(wet,t,x,g*w,p)};
const gen=(d,f)=>{const n=Math.round(d*SR),x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=f(i/SR,i/n);const e=Math.min(200,n>>2);for(let i=0;i<e;i++)x[n-1-i]*=i/e;return x};
const lp=(x,f)=>{const a=1-Math.exp(-TAU*f/SR);let y=0,z=0;return x.map(v=>{y+=a*(v-y);z+=a*(y-z);return z})},hp=(x,f)=>{const l=lp(x,f);return x.map((v,i)=>v-l[i])},bp=(x,a,b)=>hp(lp(x,b),a);
function pluck(f,d,br=.5,dec=.996){const L=SR/f,n=Math.floor(L),fr=L-n,b=new Float32Array(n+2);let p=0;for(let i=0;i<n;i++){p+=(nz()-p)*(.25+br*.7);b[i]=p}let k=0,q=0;const x=new Float32Array(d*SR);for(let i=0;i<x.length;i++){const a=b[k],c=b[(k+1)%n];x[i]=a+(c-a)*0;const v=(a*(1-.5*(1-br*.35))+c*.5*(1-br*.35))*dec;b[k]=v;k=(k+1)%n}return hp(x.map((v,i)=>v*Math.min(1,(x.length-i)/2000)),90)}
const sine=(f0,f1,d,dec=6)=>{let ph=0;return gen(d,(t,u)=>{ph+=TAU*(f0+(f1-f0)*u)/SR;return Math.sin(ph)*Math.exp(-t*dec)})};
const noise=(d,a,b,env)=>{const x=bp(gen(d,()=>nz()),a,b);return x.map((v,i)=>v*env(i/SR,i/x.length))};
const bell=(m,d=1.6)=>{const f=mt(m);return gen(d,t=>(Math.sin(TAU*f*t)+.45*Math.sin(TAU*f*2.76*t)*Math.exp(-t*7)+.2*Math.sin(TAU*f*5.4*t)*Math.exp(-t*16))*Math.exp(-t*3.2)*Math.min(1,t*600))};
const thud=(g=1,f=95)=>{const a=sine(f,f*.42,.32,13),n=noise(.12,60,900,t=>Math.exp(-t*45));return a.map((v,i)=>g*(v+(n[i]||0)*1.6))};
const pop=(f=420,d=.09)=>sine(f,f*2.5,d,26);
const whoosh=(d,a,b,pk=.5)=>{const x=gen(d,()=>nz());let y=0,z=0;return x.map((v,i)=>{const u=i/x.length,f=a+(b-a)*u,k=1-Math.exp(-TAU*f/SR);y+=k*(v-y);z+=.3*k*(y-z);const e=u<pk?u/pk:(1-u)/(1-pk);return (y-z)*e*e*1.7})};
const boing=(f=150,d=.3)=>gen(d,(t,u)=>Math.sin(TAU*(f*t+18*Math.sin(TAU*9*t)*t*Math.exp(-t*5)+f*.8*t*t))*Math.exp(-t*8)*.8);
const wood=f=>gen(.12,t=>(Math.sin(TAU*f*t)+.5*Math.sin(TAU*f*2.7*t))*Math.exp(-t*45));
const click=()=>noise(.03,1800,9000,t=>Math.exp(-t*190));
function vox(m0,m1,d,F1,F2,g=1){let ph=0,a=[0,0],b=[0,0],c=[0,0];const res=(s,x,f,q)=>{const w=TAU*f/SR,r=Math.exp(-w/(2*q)),y=(1-r*r)*x+2*r*Math.cos(w)*s[0]-r*r*s[1];s[1]=s[0];s[0]=y;return y};return gen(d,(t,u)=>{const m=m0+(m1-m0)*Math.sin(Math.min(1,u*1.6)*1.57)-u*u*1.5;ph=(ph+mt(m+.18*Math.sin(t*35))/SR)%1;const s=(1-2*ph)+nz()*.06,k=Math.min(1,u*2.2);const y=res(a,s,F1[0]+(F1[1]-F1[0])*k,8)+.7*res(b,s,F2[0]+(F2[1]-F2[0])*k,10)+.25*res(c,s,2900,9);return .5*g*y*Math.min(1,t*30)*Math.pow(1-u,.6)})}
// ---------- ambiente
{const w=lp(gen(DUR,()=>nz()),420);for(let i=0;i<N;i++){const t=i/SR,g=.05+.03*Math.sin(t*.7)+.02*Math.sin(t*1.9);dry[0][i]+=w[i]*g;dry[1][i]+=w[(i+9000)%N]*g}}
for(const[f,p,r,o]of[[4350,-.7,.62,0],[4780,.6,.81,.3],[3950,.15,1.13,.55]])for(let t=o;t<DUR;t+=r*(.96+rnd()*.08)){const c=gen(.16,x=>Math.sin(TAU*f*x)*Math.pow(Math.max(0,Math.sin(x*TAU*19)),2)*Math.sin(x/.16*Math.PI));const q=t>16.9&&t<17.4?2.2:1;put(dry,t,c,.018*q,p);put(wet,t,c,.012*q,p)}
const fireG=t=>t<3?.0:t<5.45?.12*(t-3)/2.45:t<9.2?1:t<11.4?.45:t<14.6?1:t<19.2?1.15:Math.max(.55,1-(t-22)*.12);
{const r=lp(gen(DUR,()=>nz()),190),h=bp(gen(DUR,()=>nz()),500,2600);let m=0;for(let i=0;i<N;i++){const t=i/SR;if(i%600==0)m+=(.55+rnd()*.9-m)*.3;const g=fireG(t)*m;dry[0][i]+=g*(r[i]*.34+h[i]*.022);dry[1][i]+=g*(r[(i+5000)%N]*.34+h[(i+7000)%N]*.022)}
 for(let t=3;t<DUR;t+=.012+rnd()*rnd()*.24){const g=fireG(t)*(.03+Math.pow(rnd(),4)*.26),d=.006+rnd()*.022,f=900+rnd()*4200;put(dry,t,noise(d,f,f*2.2+800,x=>Math.exp(-x*260)),g*2.4,nz()*.45)}}
// ---------- música
const CH=[[67,60,64,72],[69,60,64,69],[69,60,65,69],[67,62,67,71]],BS=[48,45,41,43];
function strum(b,t,c,g,up,mute){const n=up?[3,2,1]:[0,1,2,3];n.forEach((k,i)=>{const x=pluck(mt(CH[c][k]),mute?.12:1.0,up?.75:.6,mute?.93:.9935);put(b,t+i*.011+rnd()*.002,x,g*(.85+rnd()*.3),-.32+k*.05);if(b==dry)put(wet,t+i*.011,x,g*.28,-.2)})}
const PAT=[[0,1,0],[.5,.0,1],[1,.8,0],[1.5,.55,1]];
const play=(a,z,bf)=>{for(let k=Math.floor(a/B/2);k*2*B<z;k++)for(const[o,g,u]of PAT){const t=(k*2+o)*B;if(g&&t>=a-.01&&t<z)bf(t,k%4,g,u)}};
play(4.35,5.45,(t,c,g,u)=>strum(far,t,c,.30*g*Math.min(1,(t-4)/1.1),u));play(5.45,9.2,(t,c,g,u)=>strum(dry,t,c,.30*g,u));play(9.2,11.4,(t,c,g,u)=>strum(far,t,c,.62*g,u));play(11.4,11.86,(t,c,g,u)=>strum(dry,t,c,.30*g,u));
play(19.2,24.0,(t,c,g,u)=>strum(dry,t,c,.31*g,u));
// silbido con la melodía
const whistle=(t,m,d,g=.075)=>{let ph=0;const f=mt(m);const x=gen(d+.06,(s,u)=>{ph+=TAU*f*(1+.007*Math.sin(TAU*5.4*s)*Math.min(1,s*5)-.03*Math.exp(-s*45))/SR;return(Math.sin(ph)+.05*nz())*Math.min(1,s*35)*Math.min(1,(d+.06-s)*22)});put(dry,t,x,g,.22);put(wet,t,x,g*.7,.22)};
const MEL=[[0,79,.5],[.5,76,.5],[1,79,1],[2,81,.5],[2.5,79,.5],[3,76,1],[4,77,.5],[4.5,81,.5],[5,84,1],[6,83,.5],[6.5,81,.5],[7,79,1]];
const k0=Math.ceil(5.45/B/8)*8*B,near=(a,z,off,f)=>{for(let k=0;k<8;k++)for(const[o,m,d]of MEL){const t=(k*8+o)*B;if(t>=a&&t<z)f(t,m,d*B*.92)}};
near(6.2,9.1,0,(t,m,d)=>whistle(t,m,d));near(19.2,24.0,0,(t,m,d)=>{whistle(t,m,d,.07);both(t,bell(m+12,1.2),.032,-.25,.8)});
play(19.2,24.0,(t,c,g,u)=>{if(u)return;const x=pluck(mt(BS[c]),.7,.25,.997);both(t,lp(x,900),1.0*g,0,.08);both(t,noise(.07,5000,12000,s=>Math.exp(-s*55)),.09,.45,.1)});play(5.45,9.1,(t,c,g,u)=>{if(!u&&g==1)both(t,lp(pluck(mt(BS[c]),.8,.2,.997),700),.75,0,.08)});
const pad=(t,d,ms,g,a=.8)=>{for(const m of ms)for(const dt of[-.06,.05]){const f=mt(m+dt);const x=lp(gen(d,(s,u)=>{const p=f*s%1;return(2*p-1)*Math.min(1,s/a)*Math.min(1,(d-s)/(d*.4))}),900);put(dry,t,x,g*.5,dt*9);put(wet,t,x,g,dt*-9)}};
pad(4.5,1.6,[60,67,72,76],.035,.7);pad(19.2,5.8,[48,55,64],.016,1.5);pad(22.3,2.7,[60,67,71,74,79],.022,1);
{const t=24.0;[60,64,67,72,76].forEach((m,i)=>both(t+i*.035,pluck(mt(m),1.2,.55,.997),.32,-.3+i*.12,.6));both(t+.2,bell(96,1),.03,.2,1)}
// pizzicato de puntillas al ritmo de los pasos
{const st=90/98/2,seq=[45,52,48,52,44,52];for(let i=0;i<6;i++){const t=(.62-.22-.0)*st*0+.12+i*st;if(t>2.28)break;both(t,lp(pluck(mt(seq[i]),.35,.3,.985),1500),1.0,-.1,.5);both(t+st/2,lp(pluck(mt(seq[i]+19),.2,.3,.97),2200),.35,.15,.5)}}
// ---------- efectos toma 1
{const st=90/98/2;for(let i=0;i<5;i++){const t=.14+i*st;both(t,noise(.11,250,2600,s=>Math.exp(-s*34)*(1+.8*nz())),.42,-.05)}
 const roll=noise(2.3,120,1500,()=>1);let e=0;for(let i=0;i<roll.length;i++){if(i%1500==0)e=.25+rnd()*1.0;roll[i]*=e*Math.min(1,i/9000)}put(dry,0,roll,.34,-.2);for(let t=.05;t<2.28;t+=.07+rnd()*.13)put(dry,t,wood(240+rnd()*300),.07+rnd()*.10,-.2)}
both(2.3,thud(1,120),.7,-.1);both(2.31,noise(.2,300,3000,s=>Math.exp(-s*22)),.5,-.1);both(2.36,boing(190,.35),.28,0);
[[3.0,300,.13],[3.26,360,.14],[3.5,430,.27]].forEach(([t,f,d],i)=>{let ph=0;both(t,gen(d,(s,u)=>{ph+=(f+f*.5*u+40*Math.sin(s*160))/SR;return((ph%1)*2-1)*Math.sin(u*Math.PI)*.5}),.10+i*.03,-.1,.4);both(t,vox(57+i*2,60+i*2,d+.05,[420,380],[1500,1700]),.05+i*.02,.1)});
both(3.79,pop(300,.11),1.0,0,.4);{let ph=0;both(3.8,gen(.62,(s,u)=>{ph+=TAU*(620+900*Math.sin(u*Math.PI))/SR;return Math.sin(ph)*Math.sin(Math.min(1,u*8)*1.57)*(1-u*.3)}),.09,.1,.6)}both(3.82,vox(72,64,.3,[700,500],[1400,1100]),.07,.1);
both(4.07,thud(1,85),1.0,0);both(4.08,noise(.22,200,2500,s=>Math.exp(-s*18)),.45,0);both(4.45,thud(1,130),.75,.3);both(4.46,wood(330),.35,.3);both(4.62,wood(290),.14,.3);both(4.6,noise(.1,900,5000,s=>Math.exp(-s*30)),.14,0);[84,88,91,96].forEach((m,i)=>both(4.72+i*.07,bell(m,1.2),.05,.3,1));
// toma 2
both(5.75,whoosh(.4,300,1800,.25),.8,.55);[5.55,6.35,7.1,7.8,8.45].forEach((t,i)=>{both(t,pop(330-i*25,.07),.35,.4);for(let k=1;k<4;k++)both(t+.07+k*.09,noise(.04,400,1800,s=>Math.exp(-s*70)),.11,.4)});
for(let k=0;k<20;k++){const t=k/1.35;if(t>6.1&&t<9.1||t>11.4&&t<11.6)both(t,noise(.3,500,3200,(s,u)=>Math.sin(u*Math.PI)**2),.20,.6)}for(let t=6.1;t<9.1;t+=Math.PI/10.5)both(t,thud(.4,140),.2,.6);
both(8.0,noise(.12,2500,9000,s=>Math.abs(nz())*Math.exp(-s*16)),.12,.2);both(8.5,whoosh(.18,500,2500,.4),.35,.2);for(const t of[5.5,8.1])both(t+.2,noise(.5,900,2600,(s,u)=>(.5+.5*Math.sin(s*70))*Math.sin(u*Math.PI)),.05,-.35);
// toma 3
for(const t of[9.62,10.08,10.4])both(t,noise(.13,200,2400,s=>Math.exp(-s*28)*(1+nz())),.45,-.2);for(const t of[9.3,9.75])both(t,vox(52,50,.24,[450,400],[1100,1000]),.05,-.1);both(10.36,whoosh(.2,400,1200,.6),.35,0);both(10.57,thud(1,75),1.25,.1);both(10.58,noise(.25,150,1800,s=>Math.exp(-s*16)),.5,.1);both(10.74,vox(62,67,.24,[400,650],[2200,1800]),.085,0);
{let ph=0;both(11.08,gen(.16,(s,u)=>{ph+=TAU*(900-520*u)/SR;return Math.sin(ph+2*Math.sin(ph*.5))*(1-u)}),.13,.1)}both(11.2,thud(.8,110),.55,.1);
// toma 4
for(const m of[66,61,58])both(11.87,pluck(mt(m),.25,.9,.96),.45,-.5);[[12.18,69,74,-.55,.5],[12.22,72,78,-.25,.42],[12.14,62,67,.6,.5],[12.3,74,76,-.6,.7]].forEach(([t,a,b,p,d])=>both(t,vox(a,b,d,[380,780],[2100,1350]),.075,p,.6));
both(12.03,whoosh(1.3,900,350,.12),.75,.2);both(12.58,pop(520,.08),.75,.35);both(12.87,wood(620),.5,.05);both(12.87,boing(260,.15),.2,.05);[[12.35,12.62],[12.82,13.1],[13.3,13.58]].forEach(([a,b],i)=>{both(a,boing(170+i*22,.27),.34,-.3);both(b,thud(.8,120),.5,-.35)});
both(13.46,noise(.5,300,5200,s=>Math.exp(-s*9)*Math.min(1,s*300)),.75,-.05,.9);both(13.48,sine(300,90,.25,12),.4,-.05,.6);both(13.6,noise(.8,3500,11000,s=>Math.exp(-s*4.5)*Math.min(1,s*20)),.18,-.05,.7);for(let i=0;i<7;i++)both(13.6+i*.07+rnd()*.04,sine(700+rnd()*700,1300,.06,30),.07,-.05,.6);
// toma 5: redoble, seguros, explosión de malvaviscos
for(let t=14.75;t<15.6;t+=.042){const u=(t-14.75)/.85;both(t,noise(.06,170,2400,s=>Math.exp(-s*52)),.30+.75*u*u,0,.3)}both(14.9,noise(.7,200,700,(s,u)=>(.5+.5*Math.sin(s*150))*u),.35,0);for(const t of[15.2,15.4]){both(t,click(),1.3,.05);both(t,wood(1150),.32,.05,.4)}
both(15.62,thud(1.2,70),1.2,0,.5);both(15.62,pop(260,.13),1.0,0,.6);both(15.63,whoosh(.7,2500,500,.08),.9,0,.6);for(let i=0;i<15;i++)both(15.68+i*.04,bell([72,74,76,79,81][i%5]+12*Math.floor(i/5),1.4),.055,-.5+i*.07,1);[60,64,67,72,76,79].forEach((m,i)=>both(15.7+i*.012,pluck(mt(m),1.6,.6,.997),.33,-.3+i*.1,.8));
for(let i=0;i<95;i++){const t=15.95+Math.pow(rnd(),1.5)*1.45;both(t,sine(260+rnd()*330,120,.05,55),.10+rnd()*.12,nz()*.8,.15)}both(16.0,vox(64,72,.5,[400,820],[2000,1300]),.09,-.2,.6);[[15.8,70,.4],[15.86,66,.5]].forEach(([t,m,p])=>both(t,vox(m,m+4,.55,[330,420],[800,950]),.06,p,.7));
both(17.38,pop(380,.09),.9,0,.3);for(let i=0;i<14;i++)both(17.44+i*.025+rnd()*.02,sine(300+rnd()*300,140,.05,55),.12,nz()*.4);const chomp=(t,g)=>{both(t,noise(.05,350,1500,s=>Math.exp(-s*60)),g,.0);both(t+.05,sine(170,110,.05,40),g*.9,0)};for(let t=17.6;t<17.85;t+=.185)chomp(t,.32);both(17.9,wood(520),.4,-.4,.6);both(18.3,wood(690),.4,.4,.6);for(let t=18.74;t<19.15;t+=.185)chomp(t,.42);
// toma 6
for(let t=19.3;t<22.7;t+=.35)chomp(t,.10);both(20.9,wood(800),.10,0);both(21.62,noise(.09,500,3000,s=>Math.exp(-s*38)),.35,-.1);{let ph=0;both(21.87,gen(.5,(s,u)=>{ph+=TAU*(300+500*u)/SR;return Math.sin(ph)*Math.sin(u*Math.PI)}),.05,-.1,.6)}both(22.15,vox(67,71,.5,[320,300],[1000,900]),.055,-.1,.6);
both(22.45,whoosh(.35,300,1800,.25),.65,.5);both(23.4,noise(.6,400,1800,(s,u)=>Math.sin(u*Math.PI)**2),.12,.5);for(let i=0;i<20;i++)both(22.95+i*.045,bell(108-i*.8,.7),.016,-.4+i*.045,1.6);
// ---------- mezcla: lejanía, reverberación, limitador
const FL=far.map(x=>lp(x,1150));for(let c=0;c<2;c++)for(let i=0;i<N;i++){dry[c][i]+=FL[c][i]*.8;wet[c][i]+=FL[c][i]*.6}
const rv=[0,1].map(c=>{const o=new Float32Array(N),inp=lp(wet[c],5200);for(const[d,g]of[[.0297,.80],[.0371,.785],[.0411,.77],[.0437,.755],[.0533,.74]]){const n=Math.round((d+c*.0011)*SR),b=new Float32Array(n);let k=0,l=0;for(let i=0;i<N;i++){const y=b[k];l+=.42*(y-l);b[k]=inp[i]+l*g;o[i]+=y*.2;k=(k+1)%n}}for(const d of[.005,.0017]){const n=Math.round(d*SR),b=new Float32Array(n);let k=0;for(let i=0;i<N;i++){const y=b[k],x=o[i]+y*.7;b[k]=x;o[i]=y-x*.7;k=(k+1)%n}}return o});
const out=[0,1].map(c=>dry[c].map((v,i)=>v+rv[c][i]*.9));let env=0;const buf=Buffer.alloc(44+N*4);let pk=0;
for(let i=0;i<N;i++){const t=i/SR,f=Math.min(1,t/.5)*Math.min(1,Math.max(0,(25-t)/.7)),a=Math.max(Math.abs(out[0][i]),Math.abs(out[1][i]))*1.5;env=a>env?env+(a-env)*.02:env*.99992;const g=1.5*(env>.62?Math.pow(.62/env,.7):1)*f;for(let c=0;c<2;c++){const v=Math.tanh(out[c][i]*g*1.02)*.92;pk=Math.max(pk,Math.abs(v));buf.writeInt16LE(Math.round(v*32767),44+i*4+c*2)}}
buf.write('RIFF',0);buf.writeUInt32LE(36+N*4,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(2,22);buf.writeUInt32LE(SR,24);buf.writeUInt32LE(SR*4,28);buf.writeUInt16LE(4,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(N*4,40);fs.writeFileSync('audio.wav',buf);console.log('pico',pk.toFixed(2));
