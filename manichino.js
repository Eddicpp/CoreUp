/* CoreUP: le due maglie ad alta qualita su un manichino, da ruotare. Un solo contesto WebGL disegna per tutte le vetrine. */
window.manichino=(()=>{
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec2 t;layout(location=2)in vec3 n;layout(location=3)in float a;layout(location=4)in float k;
uniform mat4 VP;uniform float S;uniform vec4 U[40];out vec3 P,N;out vec2 T;out float A;flat out int K;
void main(){K=int(k+.5);P=p*S;N=n;T=U[K].xy+t*U[K].zw;A=a;gl_Position=VP*vec4(P,1);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 P,N;in vec2 T;in float A;flat in int K;out vec4 o;
uniform vec3 eye,R,Up;uniform vec4 C[40],M[40];uniform sampler2D col,nor,pel,pen;uniform sampler2DArray tra;
float box(vec3 d,vec3 c,vec2 s,float r,float sf){vec3 u=normalize(cross(vec3(0,1,0),c)),v=cross(c,u);float z=dot(d,c);if(z<=0.)return 0.;vec2 q=abs(vec2(dot(d,u),dot(d,v))/z)-s;return smoothstep(sf+r,-sf-r,max(q.x,q.y));}
void main(){
 vec4 c=C[K],m=M[K];vec3 A0=c.rgb,n=normalize(N),v=normalize(eye-P);float dietro=m.w>.5&&dot(n,v)<-.05?.3:1.;if(dot(n,v)<0.)n=-n;
 vec3 x=vec3(0,0,1);bool ha=false;float ro=c.a;
 bool pe=m.w>1.5;
 if(pe){A0=texture(pel,T).rgb;x=texture(pen,T).xyz*2.-1.;ha=true;ro=mix(.72,.46,smoothstep(.05,.22,A0.r));dietro=1.;}
 else if(m.w>.5){A0=texture(col,T).rgb;x=texture(nor,T).xyz*2.-1.;ha=true;}
 else{if(m.y>-.5){A0=texture(tra,vec3(T,m.y+6.)).rgb;A0*=A0;}if(m.x>-.5){x=texture(tra,vec3(T,m.x)).xyz*2.-1.;ha=true;}}
 if(ha){vec3 dx=dFdx(P),dy=dFdy(P);vec2 tx=dFdx(T),ty=dFdy(T);vec3 a=cross(dy,n),b=cross(n,dx),tg=a*tx.x+b*ty.x,bt=a*tx.y+b*ty.y;float l=max(dot(tg,tg),dot(bt,bt));if(l>0.){l=inversesqrt(l);x.y=-x.y;n=normalize(tg*l*x.x+bt*l*x.y+n*max(x.z,.2));}}
 vec3 F=cross(Up,R);/* luci ferme rispetto a chi guarda, come in studio */
 vec3 K1=normalize(-R*.62+Up*.78+F*.75),K2=normalize(R*.95+Up*.25-F*.15),K3=normalize(-R*.9+Up*.35-F*.55);
 float ao=A*A*.55+A*.45,nv=max(dot(n,v),.04);
 float d1=max((dot(n,K1)+.18)/1.18,0.),d2=max(dot(n,K2),0.),d3=max(dot(n,K3),0.);
 vec3 E=vec3(2.35,2.28,2.18)*d1*mix(.45,1.,A)+vec3(.70,.78,.92)*d2*A+vec3(.75,.82,.95)*d3*A+mix(vec3(.42,.41,.40),vec3(.95,.97,1.),n.y*.5+.5)*.85*ao;
 if(pe){/* la luce entra un poco nella pelle: ombre piu calde e morbide */float w1=max((dot(n,K1)+.45)/1.45,0.);E+=vec3(.55,.16,.08)*max(w1-d1,0.)*1.6*A;E*=mix(vec3(1.06,.93,.88),vec3(1),ao);E*=.80;}
 vec3 r=reflect(-v,n);float g=ro*ro,f=.04+.96*pow(1.-nv,5.)*(1.-ro*.8);
 float s=box(r,K1,vec2(.55,.8),ro*.9,.06)*2.6+box(r,K3,vec2(.18,1.4),ro*.8,.05)*2.2+box(r,K2,vec2(.2,1.2),ro*.8,.05)*1.6+.30*(r.y*.5+.5);
 vec3 L=A0*E+vec3(f*s*(1.-g*.75)*ao);
 if(m.z>.5)L+=vec3(.75,.77,.80)*pow(1.-nv,3.)*.10*(d1+d2+d3+.3)*ao;
 L*=dietro;L=L*.98;L=L*(1.+L*.10)/(1.+L*.42);float al=smoothstep(-.50,-.34,P.y);o=vec4(pow(clamp(L,0.,1.),vec3(1./2.2))*al,al);}`;
const img=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=s});
const js=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.head.append(e)});
const apri=async b=>{
  const d=new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),[n,t]=new Uint32Array(d.buffer.slice(0,8));let o=8;
  const c16=(k,s)=>{const a=new Uint16Array(k);let v=0;for(let i=0;i<k;i++){const x=d[o+i]|d[o+k+i]<<8;v=s?v+x&65535:x;a[i]=v}o+=2*k;return a},c8=k=>{const a=new Uint8Array(k);let v=0;for(let i=0;i<k;i++){v=v+d[o+i]&255;a[i]=v}o+=k;return a};
  const B=new ArrayBuffer(n*16),S=new Uint16Array(B),Y=new Uint8Array(B);for(let j=0;j<5;j++){const a=c16(n,1);for(let i=0;i<n;i++)S[i*8+j]=a[i]}for(let j=0;j<5;j++){const a=c8(n);for(let i=0;i<n;i++)Y[i*16+10+j]=a[i]}
  const p=c16(t,1),q=c16(t),r=c16(t),X=new Uint16Array(t*3);for(let i=0;i<t;i++){X[i*3]=p[i];X[i*3+1]=p[i]+q[i];X[i*3+2]=p[i]+r[i]}return{B,X}};
let pronto;
const crea=async()=>{
  const cv=document.createElement('canvas'),g=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!g)throw Error('no webgl2');
  const [,ic,ie,ino,it,ip,ipn,io]=await Promise.all([window.MAGLIE||js('./maglie3d.js'),...['m-int','m-ext','m-nor','m-trame','m-pelle','m-pelle-n','m-occhi'].map(n=>img(`./img/${n}.webp`))]),D=window.MAGLIE;
  const dati=await Promise.all(['base','int','ext','uomo'].map(k=>apri(D[k])));window.MAGLIE={};
  const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x)}g.linkProgram(p);g.useProgram(p);const u=n=>g.getUniformLocation(p,n);
  const an=g.getExtension('EXT_texture_filter_anisotropic'),fil=(t,w)=>{g.texParameteri(t,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(t,g.TEXTURE_WRAP_S,w);g.texParameteri(t,g.TEXTURE_WRAP_T,w);if(an)g.texParameterf(t,an.TEXTURE_MAX_ANISOTROPY_EXT,8);g.generateMipmap(t)};
  const tex=(i,srgb)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,srgb?g.SRGB8_ALPHA8:g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,i);fil(g.TEXTURE_2D,g.CLAMP_TO_EDGE);return t};
  const TC={int:tex(ic,1),ext:tex(ie,1)},TN=tex(ino,0),TP=tex(ip,1),TPN=tex(ipn,0),TT=g.createTexture();
  {const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d',{willReadFrequently:true});g.bindTexture(g.TEXTURE_2D_ARRAY,TT);g.texStorage3D(g.TEXTURE_2D_ARRAY,10,g.RGBA8,512,512,13);
   for(let k=0;k<13;k++){k<12?x.drawImage(it,k<6?0:512,k%6*512,512,512,0,0,512,512):x.drawImage(io,0,0,512,512);const q=x.getImageData(0,0,512,512);if(k>5)for(let i=0;i<q.data.length;i++)if(i%4<3)q.data[i]=255*Math.sqrt(Math.pow(q.data[i]/255,2.2));g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,k,512,512,1,g.RGBA,g.UNSIGNED_BYTE,q)}fil(g.TEXTURE_2D_ARRAY,g.REPEAT)}
  const V=dati.map(({B,X})=>{const a=g.createVertexArray();g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,B,g.STATIC_DRAW);
    [[0,3,g.SHORT,true,0],[1,2,g.UNSIGNED_SHORT,true,6],[2,3,g.BYTE,true,10],[3,1,g.UNSIGNED_BYTE,true,13],[4,1,g.UNSIGNED_BYTE,false,14]].forEach(([l,k,t,n,o])=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,k,t,n,16,o)});
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,X,g.STATIC_DRAW);return[a,X.length]});
  const J=D.parti,F=(n,f)=>g.uniform4fv(u(n),new Float32Array(J.flatMap(f)));F('U',r=>r.uv);F('C',r=>[...r.col,r.r]);F('M',r=>[r.ln,r.nome==='Occhi'?6:r.lc,r.sh,r.nome==='Maglia'?1:r.nome==='Pelle'?2:0]);
  g.uniform1i(u('col'),0);g.uniform1i(u('nor'),1);g.uniform1i(u('tra'),2);g.uniform1i(u('pel'),3);g.uniform1i(u('pen'),4);g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,TP);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,TPN);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,TN);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D_ARRAY,TT);g.activeTexture(g.TEXTURE0);g.enable(g.DEPTH_TEST);
  /* giro in gradi: 0 = da dietro. Disegna il modello m dentro la tela 2d out */
  return(out,m,giro,alto=6,H=1.17)=>{
    const d=Math.min(devicePixelRatio||1,2),w=Math.round(out.clientWidth*d),h=Math.round(out.clientHeight*d);if(!w||!h)return;if(out.width!==w||out.height!==h){out.width=w;out.height=h}
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    const a=giro*Math.PI/180,e=alto*Math.PI/180,k=Math.max(H,.80*h/w),fo=22*Math.PI/180,q=k/2/Math.tan(fo/2),c=[0,.075,0],z=[-Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)],x=[-Math.cos(a),0,Math.sin(a)],y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],E=c.map((v,i)=>v+z[i]*q),f=1/Math.tan(fo/2),n=q-.8,l=q+.8,dt=v=>-(v[0]*E[0]+v[1]*E[1]+v[2]*E[2]);
    const W=[x,y,z],r=(i,j)=>j<3?W[i][j]:dt(W[i]),O=new Float32Array(16);for(let j=0;j<4;j++){O[j*4]=f*h/w*r(0,j);O[j*4+1]=f*r(1,j);O[j*4+2]=-(l+n)/(l-n)*r(2,j)-(j===3?2*l*n/(l-n):0);O[j*4+3]=-r(2,j)}
    g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(u('VP'),false,O);g.uniform3fv(u('eye'),E);g.uniform3fv(u('R'),x);g.uniform3fv(u('Up'),y);g.bindTexture(g.TEXTURE_2D,TC[m]);
    for(const i of[3,0,m==='int'?1:2]){g.uniform1f(u('S'),i===3?.7:.5);g.bindVertexArray(V[i][0]);g.drawElements(g.TRIANGLES,V[i][1],g.UNSIGNED_SHORT,0)}
    const t=out.getContext('2d');t.clearRect(0,0,w,h);t.drawImage(cv,0,0)}};
return()=>pronto??=crea()})();
