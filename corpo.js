/* CoreUP: persona in 3D. La schiena e una curva continua: ogni punto del corpo segue la colonna,
   le braccia si risolvono da sole perche le mani restano sul tavolo. */
window.corpo=(()=>{
const N=48,UM=.96,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),nrm=a=>{const l=len(a)||1;return a.map(x=>x/l)};
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const look=(e,t,u=[0,1,0])=>{const z=nrm(sub(e,t)),x=nrm(cross(u,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const orto=(w,h,n,f)=>new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
/* angolo della schiena lungo la colonna (gradi), da eretto a ingobbito */
const TH=[[0,0],[.06,-3],[.13,-4],[.22,8],[.34,24],[.46,41],[.56,52],[.64,57],[.70,50],[.76,31],[.82,24],[1,24]];
const th=u=>{let i=1;while(i<TH.length-1&&u>TH[i][0])i++;const a=TH[i-1],b=TH[i];return mix(a[1],b[1],sm(a[0],b[0],u))*Math.PI/180};
const SH=[.1980,.5350,-.0400],EL=[.2325,.2977,.0865],WR=[.1550,.2920,.3000],GI=[-.016,-.006,.046];
function curva(s){const o=new Float32Array((N+1)*4),d=UM/N;let y=0,z=0;for(let i=0;i<=N;i++){const a=th(i*d)*s;o.set([y,z,a,0],i*4);const m=th((i+.5)*d)*s;y+=Math.cos(m)*d;z+=Math.sin(m)*d}return o}
const piega=(c,p)=>{const f=cl(p[1]/UM*N,0,N-1e-4),i=f|0,t=f-i,g=k=>mix(c[i*4+k],c[i*4+4+k],t),a=g(2);return[p[0],g(0)-Math.sin(a)*p[2],g(1)+Math.cos(a)*p[2]]};
/* rotazione che porta a su b */
const rot=(a,b)=>{a=nrm(a);b=nrm(b);const v=cross(a,b),c=dot(a,b),k=1/(1+c);return[v[0]*v[0]*k+c,v[0]*v[1]*k+v[2],v[0]*v[2]*k-v[1],v[1]*v[0]*k-v[2],v[1]*v[1]*k+c,v[1]*v[2]*k+v[0],v[2]*v[0]*k+v[1],v[2]*v[1]*k-v[0],v[2]*v[2]*k+c]};
const mat=(R,da,a)=>{const m=[R[0]*da[0]+R[3]*da[1]+R[6]*da[2],R[1]*da[0]+R[4]*da[1]+R[7]*da[2],R[2]*da[0]+R[5]*da[1]+R[8]*da[2]];return[R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,a[0]-m[0],a[1]-m[1],a[2]-m[2],1]};
function braccia(c,s){const U=[],F=[];for(const g of[1,-1]){const f=p=>[p[0]*g,p[1],p[2]],S0=f(SH),E0=f(EL),W0=f(WR),S1=piega(c,add(S0,f(GI),s));
  const a=len(sub(EL,SH)),b=len(sub(WR,EL)),D=sub(W0,S1),d=Math.min(len(D),(a+b)*.999),n=nrm(D),x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));
  let po=add(sub(E0,S1),[g*.05*s,0,-.02*s]);po=nrm(add(po,n,-dot(po,n)));const E1=add(add(S1,n,x),po,h),W1=add(S1,n,d);
  U.push(...mat(rot(sub(E0,S0),sub(E1,S1)),S0,S1));F.push(...mat(rot(sub(W0,E0),sub(W1,E1)),E0,E1))}return[new Float32Array(U),new Float32Array(F)]}

const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 pi;layout(location=1)in vec3 n;layout(location=4)in float a0;layout(location=2)in vec3 w;layout(location=5)in float lato;layout(location=3)in float m;layout(location=6)in vec4 hk;layout(location=7)in vec4 hq;layout(location=8)in float hs;layout(location=9)in float hl;layout(location=10)in vec2 uv;out vec2 T;
uniform vec4 C[${N+1}];uniform mat4 U[2],F[2],VP,LM;uniform float s,lift,ext;uniform vec3 nodi;out vec3 P,Q,V;out vec4 H;out vec4 LP;out float ao;flat out int M;
void main(){vec3 p=pi/30000.;M=int(m+.5);ao=a0;T=uv;vec3 q=p,nn=normalize(n);Q=p;
 H=vec4(hs*32767./30000.,hq.z,hq.w*.03175,hl);if(hk.w>0.&&ext<.5){gl_Position=vec4(3,3,3,1);return;}
 float a1=dot(hk.xyz,nodi);q+=vec3(hq.x*1.984,1.,hq.y*1.984)*a1;
 if(lift>0.&&M>5){if(M<10){if(M!=6)q+=vec3(-.95,.12,.30)*lift*1.2;}else{q.y+=lift*.62;q.z-=lift*mix(1.15,.25,smoothstep(-.06,.10,p.z));q.x*=1.+lift*.5;}}
 float gi=smoothstep(.05,.17,abs(p.x))*exp(-pow((p.y-.53)/.10,2.))*s;vec3 g=vec3(${GI[0]}*sign(p.x),${GI[1]},${GI[2]})*gi;
 vec3 a=q+g;float f=clamp(a.y/${UM}*${N}.,0.,${N}.-.001);int i=int(f);vec4 c=mix(C[i],C[i+1],f-float(i));float ca=cos(c.z),sa=sin(c.z);
 float ez=min(a.y,0.)+max(a.y-${UM},0.);
 vec3 t=vec3(a.x,c.x-sa*a.z+ca*ez,c.y+ca*a.z+sa*ez),tn=vec3(nn.x,ca*nn.y-sa*nn.z,sa*nn.y+ca*nn.z);
 t=mix(q,t,w.x);tn=mix(nn,tn,w.x);int k=lato>0.?0:1;
 if(w.y>0.){vec3 u=(U[k]*vec4(q,1)).xyz,un=mat3(U[k])*nn,o=(F[k]*vec4(q,1)).xyz,on=mat3(F[k])*nn;u=mix(u,o,w.z);un=mix(un,on,w.z);float z=w.y;t=mix(t,u,z);tn=mix(tn,un,z);}
 P=t;V=normalize(tn);LP=LM*vec4(t+V*.004,1);gl_Position=VP*vec4(t,1);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 P,Q,V;in vec4 LP,H;in vec2 T;uniform sampler2D pel;in float ao;flat in int M;out vec4 o;
uniform vec3 eye,L;uniform float solo,sola,bad,sens,ext,rosso,tt;uniform vec4 lv,ombra;uniform sampler2DShadow Z;
/* marchio CoreUP, alto 1: x distanza dalle due curve chiare, y dalla barra bordeaux */
float tratto(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));}
float curva(vec2 p,vec2 a,vec2 b,vec2 c){float d=9.;vec2 o=a;for(int i=1;i<7;i++){float t=float(i)/6.;vec2 q=mix(mix(a,b,t),mix(b,c,t),t);d=min(d,tratto(p,o,q));o=q;}return d;}
vec2 marchio(vec2 p){return vec2(min(curva(p,vec2(-.368,.5),vec2(-.102,.415),vec2(-.094,.0665)),curva(p,vec2(-.129,.747),vec2(.137,.556),vec2(.137,.0665))),tratto(p,vec2(.368,.0665),vec2(.368,.9335)))-.0665;}
const vec3 LOGB=vec3(.63,.12,.215),LOGC=vec3(.90,.89,.86);
const vec3 VER=vec3(.122,.478,.271),AMB=vec3(.878,.647,.227);
vec3 lin(vec3 c){return c*c*(c*.305+.682)+c*.0125;}
/* un punto di maglia: due fili inclinati a V, con il rilievo del filo */
float filo(vec2 u){float x=fract(u.x)-.5,a=abs(x);float y=u.y+a*1.25;float h=0.;for(int i=0;i<2;i++){float k=fract(y+float(i)*.5)-.5;if(i==1)k=k*1.;float cx=(a-.25+k*.10)/.235,cy=k/.62;h=max(h,(1.-cx*cx-cy*cy*1.0)*(i==0?1.:.0));}return sqrt(max(h,0.));}
float costa(vec2 u){float x=fract(u.x)-.5;return sqrt(max(0.,1.-x*x*6.))*(.86+.14*sin(u.y*6.283));}
vec3 rilievo(vec3 n,float hx,float hy){vec3 a=dFdx(P),b=dFdy(P),r=cross(b,n),q=cross(n,a);float d=dot(a,r);return normalize(abs(d)*n-sign(d)*(hx*r+hy*q));}
void main(){
 if(ombra.a<0.){o=vec4(1);return;}if(ombra.a>0.){if(M>2&&M<6)discard;o=vec4(ombra.rgb*ombra.a,ombra.a);return;}
 if(sola>.5&&M!=1&&M<6)discard;
 vec3 n=normalize(V),v=normalize(eye-P);if(dot(n,v)<0.&&!gl_FrontFacing)n=-n;
 vec3 A=vec3(.80,.79,.765);float ro=.62,sp=.035,sheen=0.;vec3 E=vec3(0);
 float fp=max(length(dFdx(Q)),length(dFdy(Q)));
 float pk=0.;if(M==0){vec3 t=texture(pel,T).rgb;A=t;pk=smoothstep(.22,.42,t.r);ro=mix(.72,.5,pk);sp=.028;sheen=.12;}
 else if(M==2){A=vec3(.30,.315,.345);ro=.85;sheen=.3;float x=abs(Q.x);/* pieghe del tessuto all'anca e dietro al ginocchio */float h=.0030*sin((Q.z*1.3-Q.y*1.1)*95.+sin(x*38.)*1.6)*exp(-pow((Q.z-.085)/.075,2.))+.0026*sin((Q.y*1.2+Q.z*.7)*88.+sin(x*45.)*1.3)*exp(-pow((Q.z-.385)/.05,2.)-pow((Q.y+.03)/.10,2.))+.0016*sin(Q.y*52.+Q.z*30.+sin(x*60.)*1.2)*smoothstep(-.02,-.16,Q.y)*step(.25,Q.z);n=rilievo(n,dFdx(h),dFdy(h));A*=1.+.10*sin((Q.x+Q.y+Q.z)*4200.)*smoothstep(.0006,.0002,fp);}else if(M==3){A=vec3(.90,.89,.87);ro=.5;}else if(M==4){A=vec3(.84,.83,.80);ro=.5;}else if(M==5){A=vec3(.30,.31,.33);ro=.4;}
 else if(M==6||M==7||M==9){
  vec3 c=Q-vec3(-0.1319,0.1150,-0.1067);float lx=dot(c,vec3(-0.8528,0.0000,0.5222)),ly=dot(c,vec3(0.1820,0.9373,0.2972)),w=max(fp,.0002);
  if(M==6){A=vec3(.115,.119,.13);ro=.85;sheen=.35;   /* toppa in tessuto, bordo cucito */
   vec2 q=abs(vec2(lx/.0350,ly/.0530));float r=pow(pow(q.x,3.6)+pow(q.y,3.6),1./3.6),d=(1.-r)*.040,am=smoothstep(.0009,.0002,fp);
   float t=sin(lx*2600.)*sin(ly*2600.);A*=1.+.14*t*am;
   float st=abs(d-.0036),pas=q.x*.0350/.0350>q.y?ly:lx;float pt=smoothstep(.00055+w*.5,.0002,st)*mix(.55,smoothstep(-.2,.2,sin(pas*2100.)),am);A=mix(A,vec3(.50,.52,.545),pt*.85);A*=1.-.35*smoothstep(.0012,.0,abs(d-.0012));}
  else if(M==9){A=vec3(.085,.089,.098);ro=.45;sp=.05;}
  else{A=vec3(.165,.200,.278);ro=.36;sp=.055;
   A*=1.+.05*(fract(sin(dot(floor(vec2(lx,ly)*4500.),vec2(12.9,78.2)))*43758.5)-.5)*smoothstep(.0003,.0001,fp);
   vec3 rf=reflect(-v,n),sb=normalize(L+vec3(0,.55,0));E+=vec3(.75,.82,.95)*(smoothstep(.70,.97,dot(rf,sb))*.115+pow(1.-max(dot(n,v),0.),3.)*.16);
   vec2 e=vec2(abs(lx)-.0,ly-.0215);float led=length(vec2(e.x,max(abs(e.y)-.0040,0.)))-.00105;
   A=mix(A,vec3(.03,.033,.04),smoothstep(w,-w,led-.0007));float on=smoothstep(w,-w,led);vec3 lc=mix(vec3(.75,.88,1.),mix(VER*1.3,AMB*1.15,bad),ext*sens);A=mix(A,mix(vec3(1),lc,ext*sens),on);E=mix(E,lc*.8,on);E+=mix(vec3(.35,.55,.9),lc,ext*sens)*exp(-max(led,0.)*900.)*.14;
   vec2 f=vec2(lx-.0060,ly+.0290)/.0125;if(abs(f.x)<.6&&f.y>-.1&&f.y<1.1){vec2 g=marchio(f);float k=w*.6/.0125,c1=smoothstep(k,-k,g.x),c2=smoothstep(k,-k,g.y);A=mix(mix(A,LOGC,c1),LOGB,c2);E*=1.-.8*max(c1,c2);}}
 }
 else if(M==8){A=vec3(1);E=vec3(.8,.9,1.);}
 else if(M==1){
  const vec3 SP=vec3(${SH});const vec3 X=vec3(.2321,-.9282,.3372)*1.;
  vec3 q=vec3(abs(Q.x),Q.yz)-SP;float al=dot(q,normalize(vec3(0.0345,-0.2373,0.1265)));vec3 ax=normalize(vec3(0.0345,-0.2373,0.1265)),e1=normalize(cross(ax,vec3(0,0,1))),e2=cross(ax,e1);
  float g=abs(Q.x)-.150-(.52-Q.y)*.22;bool man=g>0.;
  vec2 u=man?vec2(atan(dot(q,e2),dot(q,e1))/6.2832*88.,-al/.0036):vec2(atan(Q.x,-Q.z)/6.2832*244.,Q.y/.0036);
  float col=Q.y-(.642-.36*(Q.z+.03)),orlo=man?.176-al:Q.y-.036,cu=.158-al;
  bool co=col>-.011||orlo<0.;
  float e=.06,h0,hu,hv;if(co){h0=costa(u);hu=costa(u+vec2(e,0))-h0;hv=costa(u+vec2(0,e))-h0;}else{h0=filo(u);hu=filo(u+vec2(e,0))-h0;hv=filo(u+vec2(0,e))-h0;}
  vec2 dx=dFdx(u),dy=dFdy(u);if(max(length(dx),length(dy))>4.){dx=dy=vec2(0);}
  float am=smoothstep(.36,.12,fp/.0039);hu/=e;hv/=e;
  float cuci=min(min(abs(g)*.98,Q.y<.36?1.:abs(g)),min(abs(col+.011),man?abs(orlo):abs(orlo)));if(Q.y<.36&&!man)cuci=min(abs(orlo),abs(col+.011));
  /* cucitura sul fianco, dall'ascella all'orlo */
  if(!man&&Q.y<.39)cuci=min(cuci,abs(Q.z-.012)+(abs(Q.x)<.1?1.:0.));
  float solco=smoothstep(.0026,.0006,cuci)*smoothstep(.0045,.0015,fp);
  /* come nei render: maniche e bordi neri, busto grigio che sfuma nel nero verso l'orlo e sui fianchi */
  float gr=(man||co?0.:1.)*smoothstep(.06,.34,Q.y)*smoothstep(.215,.12,abs(Q.x));gr*=.86+.28*(sin(Q.x*31.+sin(Q.y*23.)*1.7)*.5+.5)*(sin(Q.y*27.+sin(Q.x*19.)*2.1)*.5+.5);
  A=mix(vec3(.112,.115,.123),vec3(.262,.268,.280),gr);ro=.92;sheen=.9;
  float cr=0.,bo=0.;if(Q.z<0.&&!man&&ext<.5){float w=max(fp,.0004);float d=min(max(abs(Q.x)-.0175,max(.150-Q.y,Q.y-.645)),max(abs(Q.y-.462)-.0175,abs(Q.x)-.152));cr=smoothstep(w,-w,d);bo=cr;}
  if(cr>0.){vec3 pa=vec3(.80,.795,.77),tin=bad<.5?mix(VER,pa,bad*2.):mix(pa,AMB,bad*2.-1.);A=mix(A,vec3(.80,.795,.77),cr);sheen=mix(sheen,.1,cr);A=mix(A,tin*1.02,bo*sens);E+=tin*bo*sens*.10;}
  A*=mix(1.,(co?.62:.40)+(co?.45:.78)*h0,am);{float tw=smoothstep(.0007,.00015,fp),x=fract(u.x)-.5;A*=1.+tw*.16*sin((u.y*3.+abs(x)*9.)*6.283);}
  float amp=.0010*am;n=rilievo(n,(hu*dx.x+hv*dx.y)*amp,(hu*dy.x+hv*dy.y)*amp);A*=1.-.62*solco;
  if(Q.z>0.){vec2 f=vec2(Q.x-.070,Q.y-.392)/.040;if(abs(f.x)<.6&&f.y>-.1&&f.y<1.1){vec2 g=marchio(f);float k=max(fp,.0002)*.7/.040,c1=smoothstep(k,-k,g.x),c2=smoothstep(k,-k,g.y),c=max(c1,c2);
   vec3 fi=mix(LOGC,LOGB,step(g.y,g.x))*(.88+.12*sin((Q.y+Q.x*.5)*5200.)*smoothstep(.0004,.0001,fp));A=mix(A,fi,c);sheen*=1.-c;}}
 }else if(M>9){
  float s=H.x,t=H.y,e=H.z;int k=int(H.w+.5);float l=k==0?lv.x:k==1?lv.y:k==2?lv.z:lv.w;float hx=0.,hy=0.,am;
  bool clip=M<13&&M>10&&e<.0125;
  if(M==10){float w=sin(s*2600.+sin(t*40.)*1.2);am=smoothstep(.0016,.0005,fp);A=vec3(.46,.47,.48)*(1.+.16*w*am);float c=smoothstep(.07,.02,abs(abs(t)-.80));A*=1.-.22*c;ro=.8;sheen=.2;}
  else if(M==11&&!clip){const float f=1100.;float w=sin(s*f);am=smoothstep(.0040,.0012,fp);float b=smoothstep(.93,.86,abs(t));
   hx=cos(s*f)*f*.0008*am*b;hy=hx*dFdy(s);hx*=dFdx(s);
   float r=mix(.62,smoothstep(-.75,.55,w),am);vec3 fr=vec3(.60,.62,.65),ca=mix(vec3(.945,.36,.16),vec3(1.,.62,.36),pow(.5+.5*sin(s*62.+tt*5.),6.)*.8);
   A=mix(vec3(.075,.078,.085),mix(fr,ca,l),r*b);E+=ca*ca*l*r*b*.34;if(b<.5)A=mix(vec3(.09,.093,.10),vec3(.945,.373,.18),l);ro=.42;sp=.05;}
  else if(M==12&&!clip){float w=cos(t*15.7);am=smoothstep(.0035,.001,fp);A=mix(vec3(.561,.114,.200),vec3(.902,.263,.369),rosso)*(1.+.20*w*am)*(1.+.05*sin(s*3000.)*smoothstep(.0007,.0002,fp));E+=vec3(.5,.01,.03)*rosso*.35;ro=.7;}
  else if(M==13||clip){A=vec3(.165,.185,.20);ro=.5;}
  else if(M==14){A=vec3(.235,.275,.295);ro=.36;sp=.06;if(ext>.5){vec3 r=k==0?vec3(.84,.38,.55):k==1?vec3(.33,.41,.84):k==2?vec3(.81,.77,.25):k==3?vec3(.27,.66,.51):vec3(.945,.43,.18);float w=max(fp*60.,.03);A=mix(A,r,smoothstep(w,-w,abs(s-.70)-.12));}}
  else{A=M==15?vec3(.40,.415,.43):vec3(.34,.35,.365);ro=.45;}
  if(M==15&&ext>.5&&length(Q.xy-vec2(0.,0.5606))<.0225&&sens>0.){vec3 t2=mix(VER,AMB,bad);A=mix(A,t2,sens);E+=t2*sens*.12;}
  if(hx!=0.||hy!=0.)n=rilievo(n,hx,hy);
 }
 A=lin(clamp(A,0.,1.));vec3 h=normalize(L+v);float nl=dot(n,L),nv=max(dot(n,v),.03),nh=max(dot(n,h),0.);
 float sh=0.;vec3 q=LP.xyz*.5+.5;for(int i=0;i<9;i++){vec2 d=vec2(i%3-1,i/3-1)*1.1/2048.;sh+=texture(Z,vec3(q.xy+d,q.z-.0011));}sh/=9.;
 float dif=max(nl*.9+.1,0.)*mix(.12,1.,sh);
 float a2=ro*ro*ro*ro,dd=nh*nh*(a2-1.)+1.,ggx=a2/(3.14*dd*dd),fr=sp+(1.-sp)*pow(1.-max(dot(h,v),0.),5.);
 vec3 amb=mix(vec3(.50,.47,.43),vec3(.86,.88,.92),n.y*.5+.5)*.62*ao;if(M==1||M>5)amb*=mix(.42,1.05,smoothstep(.15,.95,nv));
 vec3 fil=vec3(.55,.60,.68)*max(dot(n,normalize(vec3(-L.x,.25,-L.z))),0.)*.38*ao;
 float rim=pow(1.-nv,3.2);
 vec3 c=A*(dif*vec3(1.55,1.50,1.42)+amb+fil)+ggx*fr*max(nl,0.)*sh*.5/(4.*nv+.2)+rim*sheen*vec3(.10,.105,.12)*(.35+.65*ao)+E*.9;
 if(M==0)c+=A*pk*(vec3(.42,.13,.06)*pow(1.-abs(nl),2.)*.45+vec3(.05,.0,.0));
 c=c/(1.+c*.18);c=pow(max(c,0.),vec3(1./2.2));o=vec4(c,1);if(M<7||M>8)o*=1.-solo;}`;
/* pavimento: solo ombra, sfumata prima di arrivare al bordo */
const VP2=`#version 300 es
uniform mat4 VP,LM;out vec3 P;out vec4 LP;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;P=vec3(q.x*1.5,-.4705,q.y*1.5+.25);LP=LM*vec4(P,1);gl_Position=VP*vec4(P,1);}`;
const FP=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 P;in vec4 LP;out vec4 o;uniform sampler2DShadow Z;uniform float k;
void main(){vec3 q=LP.xyz*.5+.5;float s=0.;for(int i=0;i<25;i++){vec2 d=vec2(i%5-2,i/5-2)*3.2/1024.;s+=1.-texture(Z,vec3(q.xy+d,q.z-.002));}s/=25.;
 float r=length((P.xz-vec2(0,.24))/vec2(.74,.80));float b=exp(-dot(P.xz-vec2(0,.02),P.xz-vec2(0,.02))*14.)*.35+exp(-pow(abs(P.x)/.42,4.)-pow(abs(P.z-.565)/.27,4.))*.13;
 float a=(s*.22+b)*smoothstep(1.,.5,r)*k;o=vec4(vec3(.07,.075,.08)*a,a);}`;
let dati,foto;const pelle=()=>foto??=new Promise(ok=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src='./img/m-pelle.webp'});const carica=()=>dati??=(async()=>{
  const b=Uint8Array.from(atob(window.PERSONA),c=>c.charCodeAt(0));let d=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const [n,t,ns,hn,ht]=new Uint32Array(d.buffer.slice(0,20));let o=20;
  const c16=k=>{const a=new Int32Array(k);let v=0;for(let i=0;i<k;i++){v=(v+(d[o+i]|d[o+k+i]<<8))&65535;a[i]=v}o+=2*k;return a},c8=k=>{const a=new Uint8Array(k);let v=0;for(let i=0;i<k;i++){v=(v+d[o+i])&255;a[i]=v}o+=k;return a};
  const B=new ArrayBuffer(n*16),I=new Int16Array(B),Y=new Uint8Array(B);
  for(let j=0;j<3;j++){const a=c16(n);for(let i=0;i<n;i++)I[i*8+j]=a[i]}for(let j=0;j<3;j++){const a=c8(n);for(let i=0;i<n;i++)Y[i*16+8+j]=a[i]}
  for(const j of[6,12,11,13,14,15]){const a=c8(n);for(let i=0;i<n;i++)Y[i*16+j]=a[i]}
  const a=c16(t),p=c16(t),q=c16(t),X=new Uint16Array(t*3);for(let i=0;i<t;i++){X[i*3]=a[i];X[i*3+1]=a[i]+p[i];X[i*3+2]=a[i]+q[i]}
  /* ferramenta: nastri, molle, elastici, agganci */
  const HB=new ArrayBuffer(hn*28),HI=new Int16Array(HB),HY=new Uint8Array(HB);
  for(let j=0;j<3;j++){const a=c16(hn);for(let i=0;i<hn;i++)HI[i*14+j]=a[i]}for(let j=0;j<3;j++){const a=c8(hn);for(let i=0;i<hn;i++)HY[i*28+8+j]=a[i]}
  for(const j of[6,7,13,14,15,16,17,18,20,21,22,23,19]){const a=c8(hn);for(let i=0;i<hn;i++)HY[i*28+j]=a[i]}
  {const a=c16(hn);for(let i=0;i<hn;i++){HI[i*14+12]=a[i];HY[i*28+11]=225;HY[i*28+12]=255;if(HY[i*28+19])HY[i*28+19]=255}}
  const HX=new Uint16Array(ht*3);{const a=c16(ht),p=c16(ht),q=c16(ht);for(let i=0;i<ht;i++){HX[i*3]=a[i];HX[i*3+1]=a[i]+p[i];HX[i*3+2]=a[i]+q[i]}}
  /* manichino realistico con la maglia attillata: posizione, normale, pesi, coordinate della pelle */
  const e=new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(window.UOMO),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());window.UOMO=window.PERSONA=null;d=e;
  const [un,ut]=new Uint32Array(d.buffer.slice(0,8)),UB=new ArrayBuffer(un*20),UI=new Int16Array(UB),UY=new Uint8Array(UB),UX=new Uint16Array(ut*3);o=8;
  for(let j=0;j<3;j++){const a=c16(un);for(let i=0;i<un;i++)UI[i*10+j]=a[i]}
  for(const j of[8,9,10,6,12,11,13,14,15]){const a=c8(un);for(let i=0;i<un;i++)UY[i*20+j]=a[i]}
  for(const j of[8,9]){const a=c16(un);for(let i=0;i<un;i++)UI[i*10+j]=a[i]}
  {const a=c16(ut),p=c16(ut),q=c16(ut);for(let i=0;i<ut;i++){UX[i*3]=a[i];UX[i*3+1]=a[i]+p[i];UX[i*3+2]=a[i]+q[i]}}
  return{B,X,ns,HB,HX,UB,UX}})();
const crea=async cv=>{
  const [{B,X,HB,HX,UB,UX},pi]=await Promise.all([carica(),pelle()]),g=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});if(!g)throw Error('no webgl2');
  let A,Z,vao,vah,vau,tp,sh,fb;const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x)}g.linkProgram(p);const c={};return{p,u:n=>c[n]??=g.getUniformLocation(p,n)}};
  const init=()=>{
    A=prog(VS,FS);Z=prog(VP2,FP);vao=g.createVertexArray();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,B,g.STATIC_DRAW);
    g.vertexAttribPointer(0,3,g.SHORT,false,16,0);
    [[1,3,g.BYTE,true,8],[4,1,g.UNSIGNED_BYTE,true,11],[2,3,g.UNSIGNED_BYTE,true,12],[5,1,g.BYTE,true,15],[3,1,g.UNSIGNED_BYTE,false,6]].forEach(([l,k,t,n,o])=>g.vertexAttribPointer(l,k,t,n,16,o));for(let i=0;i<6;i++)g.enableVertexAttribArray(i);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,X,g.STATIC_DRAW);
    vah=g.createVertexArray();g.bindVertexArray(vah);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,HB,g.STATIC_DRAW);
    [[0,3,g.SHORT,false,0],[1,3,g.BYTE,true,8],[4,1,g.UNSIGNED_BYTE,true,11],[2,3,g.UNSIGNED_BYTE,true,12],[5,1,g.BYTE,true,15],[3,1,g.UNSIGNED_BYTE,false,6],[6,4,g.UNSIGNED_BYTE,true,16],[7,4,g.BYTE,true,20],[8,1,g.SHORT,true,24],[9,1,g.UNSIGNED_BYTE,false,7]].forEach(([l,k,t,n,o])=>{g.vertexAttribPointer(l,k,t,n,28,o);g.enableVertexAttribArray(l)});
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,HX,g.STATIC_DRAW);vau=g.createVertexArray();g.bindVertexArray(vau);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,UB,g.STATIC_DRAW);
    [[0,3,g.SHORT,false,0],[1,3,g.BYTE,true,8],[4,1,g.UNSIGNED_BYTE,true,11],[2,3,g.UNSIGNED_BYTE,true,12],[5,1,g.BYTE,true,15],[3,1,g.UNSIGNED_BYTE,false,6],[10,2,g.UNSIGNED_SHORT,true,16]].forEach(([l,k,t,n,o])=>{g.vertexAttribPointer(l,k,t,n,20,o);g.enableVertexAttribArray(l)});
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,UX,g.STATIC_DRAW);
    tp=g.createTexture();g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,tp);if(pi)g.texImage2D(g.TEXTURE_2D,0,g.RGB8,g.RGB,g.UNSIGNED_BYTE,pi);else g.texImage2D(g.TEXTURE_2D,0,g.RGB8,1,1,0,g.RGB,g.UNSIGNED_BYTE,new Uint8Array([205,160,130]));
    g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);{const e=g.getExtension('EXT_texture_filter_anisotropic');if(e)g.texParameterf(g.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4)}g.activeTexture(g.TEXTURE0);
    g.bindVertexArray(vao);
    sh=g.createTexture();g.bindTexture(g.TEXTURE_2D,sh);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,2048,2048);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);
    fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,sh,0);g.drawBuffers([g.NONE]);g.bindFramebuffer(g.FRAMEBUFFER,null)};
  init();cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',init);
  /* o: slouch, giro (gradi, 0 = da dietro, 90 = di profilo), alto, cx/cy = punto guardato, k = altezza visibile in metri, px/py = dove cade sullo schermo */
  return o=>{
    const d=Math.min(Math.max(devicePixelRatio||1,1.5),crea.dpr||2),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    const s=o.slouch||0,c=curva(s),[U,F]=braccia(c,s),az=(o.giro??35)*Math.PI/180,el=(o.alto??9)*Math.PI/180,c0=o.c||[0,.2,.15],k=o.k||1.7,fo=26*Math.PI/180,D=k/2/Math.tan(fo/2);
    const dir=[-Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)],eye=add(c0,dir,D),f=1/Math.tan(fo/2),n=Math.max(.015,D-2),fa=D+3;
    const pr=new Float32Array([f*h/w,0,0,0,0,f,0,0,-((o.px??.5)*2-1),((o.py??.5)*2-1),-(fa+n)/(fa-n),-1,0,0,-2*fa*n/(fa-n),0]),VP=mul(pr,look(eye,c0));
    const lz=az+(o.luce??-.75),Ld=nrm([-Math.sin(lz)*.8,1.05,-Math.cos(lz)*.8]),LM=mul(orto(.95,.95,.1,4),look(add([0,.15,.25],Ld,2),[0,.15,.25]));
    g.bindVertexArray(vao);g.useProgram(A.p);for(const i of[6,7,8,9])g.vertexAttrib4f(i,0,0,0,0);const u=A.u,set=(VP,s,c,U,F)=>{g.uniformMatrix4fv(u('VP'),false,VP);g.uniform1f(u('s'),s);g.uniform4fv(u('C'),c);g.uniformMatrix4fv(u('U'),false,U);g.uniformMatrix4fv(u('F'),false,F)};
    g.uniformMatrix4fv(u('LM'),false,LM);g.uniform3fv(u('eye'),eye);g.uniform3fv(u('L'),Ld);for(const n of['bad','sens','rosso','sola','solo','lift','tt'])g.uniform1f(u(n),o[n]||0);g.uniform4f(u('lv'),...(o.lv||[0,0,0,0]));g.uniform1f(u('ext'),o.ext?1:0);{const l=o.lv||[0,0,0,0];g.uniform3f(u('nodi'),0,0,0)}g.uniform4f(u('ombra'),0,0,0,0);
    g.uniform1i(u('Z'),1);g.uniform1i(u('pel'),2);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,null);
    const tri=h=>{g.bindVertexArray(vao);g.drawElements(g.TRIANGLES,X.length,g.UNSIGNED_SHORT,0);g.bindVertexArray(vau);g.drawElements(g.TRIANGLES,UX.length,g.UNSIGNED_SHORT,0);if(h){g.bindVertexArray(vah);g.drawElements(g.TRIANGLES,HX.length,g.UNSIGNED_SHORT,0)}g.bindVertexArray(vao)};
    g.enable(g.DEPTH_TEST);g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(0,0,2048,2048);g.clear(g.DEPTH_BUFFER_BIT);set(LM,s,c,U,F);g.uniform4f(u('ombra'),0,0,0,-1);tri(1);g.uniform4f(u('ombra'),0,0,0,0);
    g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.bindTexture(g.TEXTURE_2D,sh);
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.useProgram(Z.p);g.uniformMatrix4fv(Z.u('VP'),false,VP);g.uniformMatrix4fv(Z.u('LM'),false,LM);g.uniform1i(Z.u('Z'),1);g.uniform1f(Z.u('k'),o.sola?0:1-(o.solo||0));g.depthMask(false);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.depthMask(true);g.useProgram(A.p);
    if(o.eco>.01){const c2=curva(1),[u2,f2]=braccia(c2,1);set(VP,1,c2,u2,f2);g.uniform4f(u('ombra'),.878,.647,.227,o.eco);g.colorMask(false,false,false,false);tri();g.colorMask(true,true,true,true);g.depthFunc(g.EQUAL);tri();g.depthFunc(g.LESS);g.clear(g.DEPTH_BUFFER_BIT);g.uniform4f(u('ombra'),0,0,0,0)}
    g.disable(g.BLEND);set(VP,s,c,U,F);tri(1);
    /* dove cade sullo schermo un punto della maglia (in pixel della pagina) */
    return p=>{const q=piega(c,p),x=VP[0]*q[0]+VP[4]*q[1]+VP[8]*q[2]+VP[12],y=VP[1]*q[0]+VP[5]*q[1]+VP[9]*q[2]+VP[13],W=VP[3]*q[0]+VP[7]*q[1]+VP[11]*q[2]+VP[15];return[(x/W*.5+.5)*w/d,(.5-y/W*.5)*h/d]}
  }};crea.punto=(p,s)=>piega(curva(s),p);return crea})();
