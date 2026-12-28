/* CoreUP: una telecamera sola che gira intorno a una persona in 3D, guidata dallo scorrimento. */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let lang='it',mod='int',dip=0,entra=1,demo0=0;const L=(it,en)=>lang==='it'?it:en;
let vh=innerHeight,vw=innerWidth,mob=false,pos=0,goal=0,dirty=true,lastCur=-1,flight=0,film=null;

/* ---------- tappe del viaggio ----------
   hold = quanto resta la scena, at = punto in cui si atterra dal menu, st(t) = stato della scena (t da 0 a 1)
   giro: 0 = da dietro, 90 = di profilo. H e B: altezza e larghezza da inquadrare, in metri */
let area=Array(7).fill({x0:0,x1:1,y0:0,y1:1});
const punto=(p,s)=>corpo.punto(p,s),POD=[-.137,.122,-.119];
const inq=(i,[x,y,z],H,B,giro,alto=8)=>{const a=area[i];return{x,y,z,k:Math.max(H/(a.y1-a.y0),B*vh/vw/(a.x1-a.x0)),px:(a.x0+a.x1)/2,py:(a.y0+a.y1)/2,giro,alto}};
/* inquadra una serie di punti: niente esce mai dal riquadro, da qualunque lato si guardi */
const TUTTO=[[0,.95,.02],[0,.8,.42],[.29,.38,0],[-.30,.38,0],[0,.4,-.2],...[-1,1].flatMap(s=>[[s*.19,-.47,0],[0,-.47,s*.19],[s*.39,.22,.34],[s*.39,.22,.79],[s*.35,-.47,.38],[s*.35,-.47,.76]])],BUSTO=[[0,.95,.02],[0,.84,.3],[.29,.4,.02],[-.29,.4,.02],[0,-.06,-.17],[.39,.22,.34],[-.39,.22,.34],[.39,.22,.79]],MEZZO=[[0,.955,.02],[0,.80,.30],[.29,.36,.02],[-.29,.36,.02],[.2,.02,-.02],[-.2,.02,-.02],[0,.0,-.17]],DORSO=[[0,.95,.02],[.25,.4,.02],[-.25,.4,.02],[.19,.02,-.02],[-.19,.02,-.02],[0,.02,-.16]];
let tempo=0;
const mira=(P,giro,alto,a,r)=>{const g=giro*Math.PI/180,e=alto*Math.PI/180,D=[-Math.sin(g)*Math.cos(e),Math.sin(e),-Math.cos(g)*Math.cos(e)],R=[-Math.cos(g),0,Math.sin(g)],U=[Math.sin(g)*Math.sin(e),Math.cos(e),Math.cos(g)*Math.sin(e)],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
  let c=[0,.24,.25],k=1.7;for(let n=0;n<4;n++){let x0=9,x1=-9,y0=9,y1=-9;for(const p of P){const q=p.map((v,i)=>v-c[i]),z=2.166*k/(2.166*k-dot(q,D)),x=dot(q,R)*z,y=dot(q,U)*z;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    c=c.map((v,i)=>v+R[i]*(x0+x1)/2+U[i]*(y0+y1)/2);k=Math.max((y1-y0)/(a.y1-a.y0),(x1-x0)/r/(a.x1-a.x0))}
  return{x:c[0],y:c[1],z:c[2],k,px:(a.x0+a.x1)/2,py:(a.y0+a.y1)/2,giro,alto}};
const vista=(i,P,giro,alto=8)=>mira(P,giro,alto,area[i],vw/vh);
const BASE={slouch:0,sens:1,bad:0,l0:0,l1:0,l2:0,l3:0,rosso:0,eco:0,knit:0,open:0,pod:0,boom:0,lato:0,front:0,velo:0,cap:1,solo:0,sola:0,lift:0,due:0};
/* zoom vero: il punto guardato resta fermo sullo schermo mentre ci si avvicina */
const NUM=['x','y','z','px','py','giro','alto'];
const verso=(A,B,e)=>{const k=A.k*Math.pow(B.k/A.k,e),w=Math.abs(B.k/A.k-1)<.05?e:(k-A.k)/(B.k-A.k),o={k};for(const f of NUM)o[f]=mix(A[f],B[f],'xyz'.includes(f)?w:e);return o};
const presso=(i,p,k,giro,alto)=>{const a=area[i];return{x:p[0],y:p[1],z:p[2],k,px:mob?.5:(a.x0+.985)/2,py:mob?(a.y0+a.y1)/2:.52,giro,alto}};
const trama=()=>{const px=mob?.5:(area[2].x0+.985)/2,py=mob?(area[2].y0+area[2].y1)/2:.52,W=Math.max(px*vw/.49,(1-px)*vw/.51,py*vh/.386,(1-py)*vh/.386)*1.04;return{px,py,W}};
/* External: prima il sensore sul collo, poi quello nel Pod */
const sensoriExt=t=>{const A=vista(2,DORSO,6,20),B=presso(2,punto([0,.585,-.10],1),mob?.42:.34,24,16),C=presso(2,punto(POD,1),mob?.42:.34,40,12),e=sm(.06,.32,t),f=sm(.56,.80,t);return{...(f?verso(B,C,f):verso(A,B,e)),slouch:1,bad:1,velo:sm(.12,.34,t),due:f}};
const nome=c=>mod==='ext'&&c.xit?L(c.xit,c.xen):L(c.it,c.en);
const CH=[
 {id:'inizio',it:'Inizio',en:'Start',hold:30,at:0,st:()=>vista(0,MEZZO,34)},
 {id:'gobba',it:'Ti ingobbisci',en:'You hunch',hold:110,at:.6,st:t=>({...vista(1,[...MEZZO,...MEZZO.map(p=>punto(p,1))],mix(44,64,sm(0,.5,t))),slouch:sm(0,.45,t),bad:sm(.1,.4,t)})},
 {id:'sensori',it:'La croce',en:'The cross',xit:'I sensori',xen:'The sensors',hold:260,at:.93,st:t=>{if(mod==='ext')return sensoriExt(t);const A=vista(2,DORSO,6,20),B=presso(2,punto([0,.30,-.136],1),.035*vh/(.55*trama().W),4,8),e=sm(.08,.56,t);return{...verso(A,B,e),slouch:1,bad:1,knit:sm(.47,.56,t),open:sm(.66,.9,t),velo:sm(.38,.54,t),cap:t<.3?1-sm(.05,.12,t):sm(.55,.62,t)}}},
 {id:'molle',it:'Le molle',en:'The springs',hold:460,at:.31,st:t=>{
   /* gli attacchi non si muovono: a ogni coppia che tira e la schiena a raddrizzarsi. La telecamera sta ferma mentre succede */
   const l=[sm(.08,.16,t),sm(.12,.20,t),sm(.42,.50,t),sm(.65,.72,t)],G=[1,.62,.34,.06],s=G[0]-(G[0]-G[1])*sm(.10,.33,t)-(G[1]-G[2])*sm(.44,.57,t)-(G[2]-G[3])*sm(.67,.92,t),P=(y,z,q)=>punto([0,y,z],q),kk=mob?.50:.42;
   const v=[presso(3,P(.435,-.06,.84),kk*1.16,38,14),presso(3,P(.262,-.09,.48),kk,36,9),presso(3,P(.125,-.10,.25),kk,34,5),vista(3,DORSO,34,8)];
   const c=t<.5?verso(v[0],v[1],sm(.33,.43,t)):t<.72?verso(v[1],v[2],sm(.57,.66,t)):verso(v[2],v[3],sm(.76,.92,t));
   return{...c,slouch:s,bad:1,sens:1-sm(.02,.09,t),l0:l[0],l1:l[1],l2:l[2],l3:l[3],velo:1-sm(.80,.88,t)}}},
 {id:'rilascio',it:'Torni dritto',en:'Back upright',hold:170,at:.97,st:t=>{const l=i=>1-sm(.34+i*.05,.46+i*.05,t);return{...vista(4,MEZZO,mix(32,40,t)),slouch:.06*(1-sm(.02,.16,t)),bad:0,sens:sm(.12,.24,t),l0:l(0),l1:l(1),l2:l(2),l3:l(3),rosso:sm(.6,.75,t),eco:.24}}},
 {id:'pod',it:'Il Pod',en:'The Pod',hold:620,at:.37,st:t=>{const A=vista(5,MEZZO,44),a=area[5],B={...presso(5,POD,.165,40,14),px:(a.x0+a.x1)/2,py:mob?(a.y0+a.y1)/2:.5},e=sm(.0,.13,t);return{...verso(A,B,e),solo:sm(.13,.165,t),pod:sm(.165,.20,t),boom:sm(.21,.33,t),lato:sm(.41,.47,t),cap:sm(.19,.24,t)*(1-sm(.40,.44,t))}}},
 {id:'davanti',it:'Davanti',en:'The front',xit:'Si stacca',xen:'It comes off',hold:40,at:.4,st:t=>mod==='ext'?{...inq(6,[-.03,.36,-.06],.95,.86,36,14),sola:1,lift:.13*sm(0,.36,t)+.0001,sens:0}:({...inq(6,[0,.3,0],.95,.75,150,10),front:1})}];
const MOVE=70;let END=0;for(const c of CH){c.y=END;END+=c.hold+MOVE}END-=MOVE;
const SEC=[['prova','Prova','Try it'],['integrated','Integrated','Integrated'],['external','External','External'],['versioni','Confronto','Compare'],['kit','Prezzi','Prices'],['domande','Domande','Questions']];
function at(q){
  let i=CH.length-1;while(i&&q<CH[i].y)i--;
  const c=CH[i],t=clamp((q-c.y)/c.hold),S={...BASE,...c.st(t)},n=CH[i+1];
  let k=n?clamp((q-c.y-c.hold)/MOVE):0;if(calm.matches)k=k<.5?0:1;
  if(k){const N={...BASE,...n.st(0)},e=sm(0,1,k);const c=verso(S,N,e);for(const f in S)S[f]=c[f]??mix(S[f],N[f],e)}
  return{S,i,t,k,cur:k>.5?i+1:i};
}
const persona=S=>({tt:tempo,slouch:S.slouch,giro:S.giro,alto:S.alto,c:[S.x,S.y,S.z],k:S.k,px:S.px,py:S.py,sens:S.sens,bad:S.bad,lv:[S.l0,S.l1,S.l2,S.l3],rosso:S.rosso,eco:S.eco,solo:S.solo,ext:mod==='ext',sola:S.sola>.02?1:0,lift:S.lift});

/* ---------- Pod scomposto: si esplora passando sui pezzi, dall'elenco o scorrendo ---------- */
const PART=[[60.6,18,318.9],[71.1,152,297.8],[71.1,274,297.8],[78.1,392,297.4],[70.2,512,299.6],[60.6,630,318.9],[5.4,760,429.3]],HOME=[560.0,592.6,596.2,583.1,575.3,589.7,601.4];
const INFO=[
 ['pod0','Guscio','Shell','Il coperchio in policarbonato, con una luce di stato e un tasto sigillato.','The polycarbonate cover, with a status light and a sealed button.','Protegge da sudore e cadute. Con il tasto premuto 5 secondi il Pod impara la tua postura dritta.','It protects against sweat and drops. Hold the button for 5 seconds and the Pod learns your upright posture.'],
 ['pod1','Scheda logica','Logic board','Il cervello: processore con Bluetooth, memoria, sensore di movimento e presa USB‑C.','The brain: processor with Bluetooth, memory, motion sensor and USB‑C port.','Legge i sensori della croce, conta i 60 secondi e decide quando tirare, anche senza telefono.','It reads the sensors in the cross, counts the 60 seconds and decides when to pull, even without a phone.'],
 ['pod2','Scheda di potenza','Power board','Otto canali di corrente, uno per ogni linea di molle.','Eight current channels, one for each line of springs.','Scalda le molle una coppia di linee alla volta. Ogni canale misura la corrente e ha il suo fusibile elettronico.','It warms the springs one pair of lines at a time. Each channel measures its current and has its own electronic fuse.'],
 ['pod3','Batteria','Battery','Una batteria al litio da circa 1.500 mAh, ricaricabile via USB‑C.','A lithium battery of about 1,500 mAh, charged over USB‑C.','Dà energia alle molle per 2 a 4 giorni di lavoro. Si ricarica del tutto in circa un’ora e mezza.','It powers the springs for 2 to 4 working days. A full charge takes about an hour and a half.'],
 ['pod4','Sportello','Battery door','La piastra che chiude il vano batteria, fissata con viti normali.','The plate that closes the battery bay, held by ordinary screws.','Si apre con un comune cacciavite, così cambi la batteria e non tutto il Pod.','It opens with an ordinary screwdriver, so you replace the battery and not the whole Pod.'],
 ['pod5','Base con i contatti','Base with contacts','Il fondo del Pod, con magneti e circa 25 contatti dorati a molla.','The bottom of the Pod, with magnets and about 25 gold-plated spring contacts.','Porta la corrente alle molle e riceve il segnale dei sensori, su contatti separati.','It sends current to the springs and receives the sensor signal, on separate contacts.'],
 ['pod6','Aggancio sulla maglia','Dock on the shirt','La sede cucita sul fianco destro, con piazzole dorate, magneti e una guida sagomata.','The seat sewn on the right hip, with gold-plated pads, magnets and a shaped guide.','Tiene fermo il Pod e gli dice quale maglia indossi. Prima del lavaggio si chiude con il coperchio.','It holds the Pod and tells it which shirt you wear. Before washing you close it with the lid.']];
const podEl=$('#pod'),card=$('#card'),stage=$('#stage');podEl.innerHTML=PART.map((p,i)=>`<img src="./img/pod${i}.webp" alt="">`).join('');
const podImg=[...podEl.children],zoom=PART.map(()=>0),box=PART.map(()=>[0,0,1]),alpha=[];
/* la sede cucita e solo di Integrated */
const pezzi=()=>mod==='ext'?6:7;
let picked=-1,part=-2,podOn=false,podQ=0;
podImg.forEach((e,i)=>{const f=()=>{const c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(e,0,0);alpha[i]=x.getImageData(0,0,c.width,c.height)};e.complete&&e.naturalWidth?f():e.onload=f});
/* pezzo sotto il puntatore: conta solo la sagoma, non il riquadro */
const under=(x,y)=>podImg.findIndex((e,i)=>{if(i>=pezzi())return false;const a=alpha[i],[bx,by,s]=box[i],u=Math.round((x-bx)/s*(a?.width??0)/PART[i][2]),v=Math.round((y-by)/s*(a?.width??0)/PART[i][2]);return a&&u>=0&&v>=0&&u<a.width&&v<a.height&&a.data[(v*a.width+u)*4+3]>90});
const choose=i=>{if(picked!==i){picked=i;podQ=pos;dirty=true}};
const touchPart=e=>{if(!podOn||e.target.closest('.cap,#card')){stage.style.cursor='';return}const r=stage.getBoundingClientRect(),i=under(e.clientX-r.left,e.clientY-r.top);stage.style.cursor=i<0?'':'pointer';if(i>=0)choose(i)};
stage.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')touchPart(e)});stage.addEventListener('click',touchPart);
card.addEventListener('click',e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.part)});
function drawPod(S,w,h,t){
  const v=S.pod,a=area[5];podEl.style.opacity=v;podOn=v>.9&&S.boom>.6;
  if(picked>=0&&(!podOn||Math.abs(pos-podQ)>12))picked=-1;
  const now=!podOn||S.lato<.9?-1:picked>=0?picked:clamp(Math.floor((t-.47)/(.53/pezzi())),0,pezzi()-1);
  if(!v){card.style.opacity=0;card.style.visibility='hidden';return}
  const l=S.lato,aw=(a.x1-a.x0)*w,hd=mob?56:74,ch=mob?card.offsetHeight||230:0,A0=a.y0*h,A1=a.y1*h,B1=mob?A1-ch-8:h-24,s=mix(Math.min((A1-A0)/1000,aw*(mob?.62:.8)/440),mob?Math.min((B1-hd)/1000,w*.6/440):Math.min((h-hd-30)/1000,w*.30/440),l)*mix(1.4,1,S.boom),
    x=mix((a.x0+a.x1)/2*w,mob?w/2:w*.27,l)-220*s,y0=mix((A0+A1)/2,(hd+B1)/2,l)-492*s-(1-S.boom)*118*s;
  podEl.style.setProperty('--cx',(x+220*s)/w*100+'%');
  let move=false;
  podImg.forEach((e,i)=>{const on=i===now,p=PART[i],d=(on?1:0)-zoom[i];if(Math.abs(d)>.01){zoom[i]+=calm.matches?d:d*.18;move=true}else zoom[i]=on?1:0;
    const z=1+.28*zoom[i],k=s*z,ph=p[2]*(e.naturalHeight/e.naturalWidth||.5),px=x+(p[0]-p[2]*(z-1)/2)*s,py=y0+(mix(HOME[i]-140,p[1],S.boom)-ph*(z-1)/2)*s;box[i]=[px,py,k];
    e.style.width=p[2]+'px';e.style.transform=`translate(${px}px,${py}px) scale(${k})`;e.style.opacity=i&&i<5?sm(.02,.18,S.boom):1;e.style.visibility=i<pezzi()?'':'hidden';e.style.zIndex=on&&i<5?20:9-i;e.classList.toggle('dim',now>=0&&!on)});
  if(move)dirty=true;
  card.style.cssText=mob?`left:18px;right:18px;bottom:${h-A1}px`:`left:${w*.47}px;width:${Math.min(a.x1*w-w*.47-8,640)}px;top:${(h+hd)/2-10}px`;
  if(now!==part){part=now;
    if(now>=0){const p=INFO[now];card.innerHTML=`<img src="./img/${p[0]}.webp" alt=""><div><h3>${L(p[1],p[2])}</h3><h4>${L('Che cos’è','What it is')}</h4><p>${L(p[3],p[4])}</p><h4>${L('A cosa serve','What it does')}</h4><p>${mod==='ext'&&now===1?L('Confronta il sensore sul collo con quello nel Pod, conta i 60 secondi e decide quando tirare, anche senza telefono.','It compares the sensor on the neck with the one in the Pod, counts the 60 seconds and decides when to pull, even without a phone.'):L(p[5],p[6])}</p></div><ol>${INFO.slice(0,pezzi()).map((q,i)=>`<li><button type="button" data-part="${i}" class="${i===now?'now':''}" aria-label="${L(q[1],q[2])}"></button></li>`).join('')}</ol>`}}
  const o=now>=0?v:0;card.style.opacity=o;card.style.visibility=o?'visible':'hidden';
}

/* ---------- menu e lingua ---------- */
const NAMES=()=>[...CH.map(c=>[c.id,nome(c)]),...SEC.map(s=>[s[0],L(s[1],s[2])])];
function setLang(l){
  lang=l;document.documentElement.lang=l;
  for(const e of $$('[data-en]')){e.dataset.it??=e.innerHTML;e.innerHTML=mod==='ext'&&e.dataset.x?(l==='it'?e.dataset.x:e.dataset.xEn):e.dataset[l]}
  for(const e of $$('[data-en-alt]')){e.dataset.itAlt??=e.alt;e.alt=l==='it'?e.dataset.itAlt:e.dataset.enAlt}
  $$('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===l));
  $$('[data-mod]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mod===mod));$('#modello').setAttribute('aria-label',L('Modello mostrato','Model shown'));poster.src=mod==='ext'?'./img/ext.webp':'./img/back.webp';
  $('#dett').href=mod==='ext'?'#external':'#integrated';$('#menu').setAttribute('aria-label',L('Sezioni','Sections'));$('#rail').setAttribute('aria-label',L('Tappe','Stops'));
  try{localStorage.setItem('coreup-lang',l)}catch{}
  $$('.stops').forEach(o=>o.innerHTML=CH.map(c=>`<li><a href="#${c.id}">${nome(c)}</a></li>`).join(''));
  $('.secs').innerHTML=SEC.map(s=>`<li><a href="#${s[0]}">${L(s[1],s[2])}</a></li>`).join('');
  $('#hint').textContent=L('Continua a scorrere per vedere i pezzi uno a uno.','Keep scrolling to see the parts one by one.');
  points();shop();part=-2;size();lastCur=-1;place();dirty=true;
}

/* cambia il modello mostrato nel viaggio: il corpo svanisce un attimo e torna con l'altra maglia */
function setModel(m){
  if(m===mod)return;const fa=()=>{mod=m;picked=-1;$('#v-'+m).checked=true;setLang(lang)};
  if(!film||calm.matches)return fa();dip=performance.now();dirty=true;setTimeout(fa,170);
}

/* ---------- scorrimento ---------- */
const filmTop=()=>$('#film').offsetTop,unit=()=>$('#film').offsetHeight-stage.offsetHeight;
const toQ=y=>(y-filmTop())/unit()*END,toY=q=>filmTop()+q/END*unit();
function target(id){const c=CH.find(c=>c.id===id);if(c)return Math.round(toY(c.y+c.hold*c.at));const e=document.getElementById(id);return e?Math.round(e.getBoundingClientRect().top+scrollY-$('#top').offsetHeight+1):0}
function fly(id,now){
  cancelAnimationFrame(flight);sheet(false);const a=scrollY,b=target(id);
  try{history.replaceState(null,'','#'+id)}catch{}
  if(now||calm.matches){scrollTo(0,b);pos=goal=toQ(b);dirty=true;return}
  const D=clamp(500+Math.abs(b-a)/vh*230,600,2200),t0=performance.now();
  const step=t=>{const k=clamp((t-t0)/D),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,mix(a,b,e));if(k<1)flight=requestAnimationFrame(step);else flight=0};
  flight=requestAnimationFrame(step);
}
for(const e of ['wheel','touchstart','pointerdown'])addEventListener(e,()=>{if(flight){cancelAnimationFrame(flight);flight=0}},{passive:true,capture:true});
const STOPS=()=>NAMES().map(n=>n[0]);
function where(){
  if(scrollY<filmTop()+unit()+vh*.45)return at(clamp(toQ(scrollY),0,END)).cur;
  let k=CH.length;SEC.forEach((s,i)=>{if(document.getElementById(s[0]).getBoundingClientRect().top<vh*.5)k=CH.length+i});
  if(scrollY+vh>=document.documentElement.scrollHeight-4)k=CH.length+SEC.length-1;return k;
}
function go(d){const ids=STOPS();fly(ids[clamp(where()+d,0,ids.length-1)])}
function sheet(on){$('#sheet').hidden=!on;$('#open').setAttribute('aria-expanded',on)}
function place(){
  const w=where();if(w===lastCur)return;lastCur=w;const n=NAMES(),mark=(a,on)=>on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');
  $$('.stops').forEach(o=>[...o.querySelectorAll('a')].forEach((a,i)=>mark(a,i===w)));
  const s=w<CH.length?'film':SEC[w-CH.length][0];$$('#menu a').forEach(a=>mark(a,a.dataset.sec===s));$$('.secs a').forEach((a,i)=>mark(a,i===w-CH.length));
  $('#where').textContent=n[Math.min(w,6)][1];$('#dock [data-go=prev]').disabled=!w;
}
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go],a[href^="#"],[data-lang],[data-mod]');
  if(!g){if(!e.target.closest('#sheet,#open'))sheet(false);return}
  if(g.dataset.lang)return setLang(g.dataset.lang);
  if(g.dataset.mod){setModel(g.dataset.mod);if(g.dataset.via)fly(g.dataset.via);return}
  if(g.dataset.go)return go(g.dataset.go==='next'?1:-1);
  if(g.dataset.kit){$('#k-'+g.dataset.kit).checked=true;shop()}
  e.preventDefault();fly(g.hash.slice(1),g.classList.contains('skip'));
});
$('#open').onclick=()=>sheet($('#sheet').hidden);
addEventListener('keydown',e=>{
  if(document.body.classList.contains('intro'))return;
  if(e.key==='Escape'){picked=-1;dirty=true;return sheet(false)}
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select'))return;
  if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}
});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h==='it'||h==='en')setLang(h);else if(STOPS().includes(h))fly(h)});

/* ---------- scena ---------- */
const caps=CH.map(c=>$(`[data-ch=${c.id}]`)),knit=$('#knit'),[kB,kA]=knit.children,gl=$('#gl'),front=$('#front'),poster=$('#poster');
const lineLi=$$('#lines li'),relLi=$$('#rel li'),live=$('#live'),text=(e,s)=>{if(e.textContent!==s)e.textContent=s};
/* in apertura la persona mostra da sola il ciclo completo */
function demo(S,w,time){
  const t=(Math.max(0,time-demo0)/1000+9.6)%10.5,l=i=>sm(4.4+i*.4,5+i*.4,t)*(1-sm(7.8,8.6,t)),s=sm(1,3,t)*(1-sm(5,7.4,t));
  S.slouch=mix(S.slouch,s,w);S.bad=mix(S.bad,sm(1.8,2.8,t)*(1-sm(6.8,7.6,t)),w);for(let i=0;i<4;i++)S['l'+i]=mix(S['l'+i],l(i),w);S.sens=mix(S.sens,1-sm(4.2,4.8,t)*(1-sm(7,7.6,t)),w);
  const k=t<1.6||t>8.8?0:t<4.4?1:t<7.6?2:3;text(live.lastChild,[L('Schiena dritta','Back upright'),L('Resti ingobbito','You stay hunched'),L('Le molle tirano','The springs pull'),L('Ti lascia andare','It lets you go')][k]);live.dataset.k=k;
}
const place2=(e,a,r,w,h)=>{const H=Math.min((a.y1-a.y0)*h,(a.x1-a.x0)*w/r);e.style.height=H+'px';e.style.left=(a.x0+a.x1)/2*w-H*r/2+'px';e.style.top=(a.y0+a.y1)/2*h-H/2+'px'};
const velo=$('#velo'),fondo=$('#fondo');
/* il tessuto a tutto schermo: la striscia della croce cade dove la telecamera e arrivata */
function tessuto(S){
  const v=S.knit;knit.style.opacity=v;if(!v)return;const{px,py,W}=trama(),z=1+.05*S.open;
  for(const e of[kA,kB])e.style.cssText=`width:${W}px;height:${W*.772}px;left:${px*vw-.49*W}px;top:${py*vh-.386*W}px`;
  kA.style.opacity=1-S.open;kA.style.transform=`scale(${z}) scaleY(${1+.12*S.open})`;kB.style.transform=`scale(${z*1.06}) scaleY(${.9+.1*S.open})`}
function frame(time){
  const {S,i,t,k}=at(clamp(pos,0,END)),w=vw,h=stage.offsetHeight;
  if(i===0){const d=1-clamp(k*3);if(calm.matches)demo(S,0,900);else if(d)demo(S,d,time)}
  if(entra<1&&i===0&&!k){const e=sm(0,1,entra),A={x:.05,y:.42,z:.10,k:.36,px:.5,py:.5,giro:196,alto:16};Object.assign(S,verso(A,S,e))}
  let sv=1;if(dip){const q=(performance.now()-dip)/400;if(q<1){sv=clamp(Math.abs(q-.45)*2.6-.1);dirty=true}else dip=0}
  const vis=sv*(1-S.pod)*(1-sm(.2,.6,S.front));
  if(film){gl.style.opacity=vis;tempo=time/1000%1e3;if(vis)film(persona(S))}else{poster.style.opacity=vis;place2(poster,area[i],1400/1696,w,h)}
  front.style.opacity=sm(.45,.95,S.front);if(S.front)place2(front,area[6],1400/1696,w,h);
  tessuto(S);$('#rail').classList.toggle('netto',S.pod>.5);velo.style.opacity=fondo.style.opacity=S.velo;$('#rail').style.opacity=sm(.7,1,entra)*Math.max(sm(.45,.7,S.k),S.pod,S.knit);document.body.classList.toggle('dark',S.velo>.5);
  if(!calm.matches&&S.l0+S.l1+S.l2+S.l3>.05&&vis)dirty=true;
  drawPod(S,w,h,i===5?t:0);
  $('#modello').classList.toggle('via',pos<CH[0].hold+MOVE*.6);
  caps.forEach((c,j)=>{let o=j===i?1-sm(0,.28,k):j===i+1?sm(.72,1,k):0;if(j===i)o*=k?1:S.cap;if(j===0)o*=sm(.72,1,entra);c.style.opacity=o;c.style.visibility=o?'visible':'hidden';c.style.transform=calm.matches?'':`translateY(${(1-o)*22*(j===i?-1:1)}px)`});
  text($('#secs'),''+(i===1?Math.round(60*clamp((t-.12)/.75)):i>1?60:0));
  $('#loops').style.opacity=mod==='ext'?1:S.knit;if(mod==='ext')text($('#loops'),S.due<.5?L('Sensore sul collo','Sensor on the neck'):L('Sensore nel Pod','Sensor in the Pod'));else if(S.knit){const o=S.open>.5;text($('#loops'),o?L('Schiena curva: maglie aperte','Curved back: loops open'):L('La schiena inizia a curvarsi','Your back starts to bend'));$('#loops').classList.remove('ok')}
  lineLi.forEach((e,j)=>e.classList.toggle('on',S['l'+j]>.4));
  const r=i<4?-1:i>4?2:t<.14?-1:t<.36?0:t<.62?1:2;relLi.forEach((e,j)=>e.classList.toggle('on',j<=r));
}

/* ---------- simulatore ---------- */
const sim={v:0,aim:null,sec:0,pull:0,phase:'ok',giro:40,eco:0,p:null},slider=$('#posture');
slider.oninput=()=>{sim.aim=null;sim.v=slider.value/100;if(sim.phase==='done')sim.phase='ok'};
$('#hunch').onclick=()=>{sim.aim=1;sim.phase='ok';sim.pull=0};$('#stand').onclick=()=>{sim.aim=0;if(sim.phase!=='pull')sim.phase='ok'};
{const c=$('#gl2');let x=null;c.onpointerdown=e=>{x=e.clientX;c.setPointerCapture(e.pointerId);c.parentNode.classList.add('used')};c.onpointermove=e=>{if(x!==null){sim.giro-=(e.clientX-x)*.5;x=e.clientX}};c.onpointerup=c.onpointercancel=()=>x=null}
const inquadra=(c,g)=>{const v=mira(MEZZO,g,8,{x0:.06,x1:.94,y0:.02,y1:.93},c.clientWidth/c.clientHeight);return{...v,c:[v.x,v.y,v.z]}};
const riempi=(c,p,H,B,giro,alto)=>({c:p,k:Math.max(H,B*c.clientHeight/c.clientWidth),giro,alto,px:.5,py:.5});
function simStep(dt){
  const lev=+$('input[name=lev]:checked').value,ext=$('#v-ext').checked;
  if(sim.phase!=='pull'&&sim.aim!==null){sim.v+=clamp(sim.aim-sim.v,-dt*.9,dt*.9);if(Math.abs(sim.v-sim.aim)<.005)sim.aim=null}
  if(sim.phase==='pull'){sim.pull=Math.min(1,sim.pull+dt/2.4);if(sim.pull>.25)sim.v=Math.max(0,sim.v-dt*(.22+.1*lev)*clamp(sim.v*3,.25,1));if(sim.v<.04&&sim.pull>=1){sim.phase='done';sim.aim=0;sim.sec=0}}
  else{sim.pull=Math.max(0,sim.pull-dt*1.2);if(sim.v>.35){sim.phase='wait';sim.sec=Math.min(60,sim.sec+dt*10);if(sim.sec>=60){sim.phase='pull';sim.pull=0;sim.aim=null}}else{sim.sec=Math.max(0,sim.sec-dt*60);if(sim.phase==='wait')sim.phase='ok'}}
  slider.value=Math.round(sim.v*100);$('#gauge').style.transform=`scaleX(${sim.sec/60})`;
  const ph=sim.phase;text($('#status'),ph==='ok'?L('Sei dritto: la maglia resta morbida.','You are upright: the shirt stays soft.'):ph==='wait'?L(`Ingobbito da ${Math.floor(sim.sec/10)*10} secondi. A 60 interviene.`,`Hunched for ${Math.floor(sim.sec/10)*10} seconds. At 60 it acts.`):ph==='pull'?L('Le molle tirano e la schiena le segue.','The springs pull and your back follows.'):L('Di nuovo dritto: la corrente si spegne. La stessa linea riposa almeno 4 minuti.','Upright again: the current stops. The same line rests for at least 4 minutes.'));
  sim.eco+=((ph==='done'||(ph==='pull'&&sim.v<.7)?.2:0)-sim.eco)*Math.min(1,dt*3);
  if(sim.p){const c=$('#gl2'),g=.6+.2*lev,l=i=>g*(ph==='pull'?sm(i*.22,i*.22+.3,sim.pull):sim.pull);
    tempo=performance.now()/1000%1e3;sim.p({...inquadra(c,sim.giro),slouch:sm(0,1,sim.v)*.5+sim.v*.5,tt:tempo,sens:1-sm(0,.15,sim.pull),bad:sm(.2,.45,sim.v),lv:[l(0),l(1),l(2),l(3)],rosso:ph==='done'?1:0,eco:sim.eco,ext});}
  $('.gauge').classList.toggle('tira',ph==='pull')
}

/* ---------- le due versioni da vicino: stessi comandi, punti diversi ---------- */
const PT={integrated:[
 [[41.7,30.7],'La croce sente la curva','The cross feels the curve','Due fasce di filo conduttivo, lavorate insieme alla maglia. Quando la schiena si curva il loro segnale cambia, e il Pod lo legge.','Two bands of conductive yarn, knitted together with the shirt. When your back curves their signal changes, and the Pod reads it.'],
 [[51.8,36.7],'Molle nella maglia','Springs in the shirt','32 molle sottili in otto linee, chiuse in canali morbidi. Quando si scaldano si accorciano e ti tirano su, una coppia di linee alla volta.','32 thin springs in eight lines, closed in soft channels. When they warm up they shorten and pull you up, one pair of lines at a time.'],
 [[52.7,56.7],'Elastici rossi','Red elastics','Quando le molle si raffreddano, gli elastici le riportano alla lunghezza di partenza e la maglia torna morbida.','When the springs cool down, the elastics stretch them back to their starting length and the shirt goes soft again.'],
 [[66.9,79.4],'Pod sul fianco','Pod on the hip','Si aggancia con i magneti, legge la croce e dà corrente alle molle.','It clips on with magnets, reads the cross and powers the springs.'],
 [null,'Togli il Pod e la lavi','Take off the Pod and wash it','Chiudi l’aggancio con il suo coperchio e metti la maglia in lavatrice: al rovescio, nel sacchetto, a 30 °C e ciclo delicato.','Close the dock with its lid and put the shirt in the washing machine: inside out, in the mesh bag, at 30 °C on a gentle cycle.']],
external:[
 [[52.3,50.3],'18 agganci colorati','18 coloured anchors','Nove per lato. Una calamita guida, un dente blocca, e il colore dice dove va ciascuno. Un lato tira solo se i suoi nove agganci sono chiusi.','Nine per side. A magnet guides, a tooth locks, and the colour shows where each one goes. A side pulls only when all nine of its anchors are closed.'],
 [[43,16.3],'Sensore sul collo','Sensor on the neck','Confronta il suo angolo con quello del Pod sul fianco: così capisce quanto sei piegato.','It compares its angle with that of the Pod on your hip, and so works out how far you are bent.'],
 [[51.8,38],'Molle in vista','Springs in view','Le stesse otto linee di Integrated e lo stesso tiro, in un canale sottile sopra il tessuto.','The same eight lines as Integrated and the same pull, in a slim channel on top of the fabric.'],
 [[66.9,79.4],'Un solo cavo al Pod','One cable to the Pod','Dall’aggancio in vita parte un unico cavo. Nella maglia non ci sono fili.','A single cable leaves the waist anchor. There are no wires in the shirt.'],
 [null,'Si stacca in un pezzo','It comes off in one piece','In lavatrice va solo la maglia. La struttura si pulisce con un panno.','Only the shirt goes in the washing machine. You wipe the structure with a cloth.']]};
const pt={integrated:-1,external:-1};let lift=0,ext3=null;
function points(){for(const id in PT){const s=$('#'+id);
  s.querySelector('.points').innerHTML=PT[id].map((p,i)=>`<div><button type="button" aria-expanded="false" data-pt="${i}"><i>${i+1}</i>${L(p[1],p[2])}</button><p>${L(p[3],p[4])}</p></div>`).join('');
  s.querySelector('.spots').innerHTML=PT[id].map((p,i)=>p[0]?`<button type="button" data-pt="${i}" style="left:${p[0][0]}%;top:${p[0][1]}%" aria-label="${L(p[1],p[2])}">${i+1}</button>`:'').join('');showPt(id)}}
function showPt(id){
  const s=$('#'+id),n=pt[id],p=PT[id][n]?.[0],z=2.1,foto=s.querySelector('.foto'),box=foto.parentNode;
  s.querySelectorAll('.points button').forEach((b,i)=>b.setAttribute('aria-expanded',i===n));s.querySelectorAll('.spots button').forEach((b,i)=>b.classList.toggle('on',i===n));
  foto.style.transform=p?`translate(${50-p[0]*z}%,${50-p[1]*z}%) scale(${z})`:'';foto.style.setProperty('--z',p?1/z:1);box.classList.toggle('zoom',!!p);box.classList.toggle('off',n===4&&(id==='integrated'||!!ext3));
}
for(const id in PT)$('#'+id).addEventListener('click',e=>{const b=e.target.closest('[data-pt]');if(b){const i=+b.dataset.pt;pt[id]=pt[id]===i?-1:i;showPt(id)}else if(e.target.closest('.extpic')){pt[id]=-1;showPt(id)}});
function extStep(dt){
  const on=pt.external===4;lift+=clamp((on?1:0)-lift,-dt*1.1,dt*1.1);if(calm.matches)lift=on?1:0;
  if(ext3&&(on||lift>0)){const c=$('#gl3'),e=sm(0,1,lift);ext3({...riempi(c,[mix(-.02,-.04,e),.335,-.07*e],mix(.80,.92,e),mix(.74,.88,e),mix(20,36,e),mix(8,14,e)),ext:1,sola:1,lift:e*.13+.0001})}
}

$$('[name=lato]').forEach(r=>r.onchange=()=>$$('.vers figure img').forEach(i=>{i.dataset.r??=i.getAttribute('src');i.src=r.value==='f'?i.dataset.f:i.dataset.r}));

/* ---------- kit ---------- */
$('#sizes').innerHTML=['XS','S','M','L','XL','XXL'].map(s=>`<label><input type="radio" name="size" id="s-${s}" value="${s}"${s==='M'?' checked':''}><span>${s}</span></label>`).join('');
const KIT={start:['Integrated Start',349],duo:['Integrated Duo',499],extstart:['External Start',439],external:['External completo',549,'External complete']};
const val=n=>$(`input[name=${n}]:checked`).value;
function shop(){
  const k=val('kit'),ext=k.startsWith('ext'),nome=L(KIT[k][0],KIT[k][2]||KIT[k][0]),fee=ext?12.9:19.9,f=fee.toLocaleString(lang,{minimumFractionDigits:2}),care=$('#care').checked;
  $('#careTxt').textContent=L(`${f} € al mese, fino a 2 maglie nuove all’anno`,`€${f} a month, up to 2 new shirts a year`);
  $('#sum').innerHTML=`<b>${nome}</b>${L('Taglia','Size')} ${val('size')}<strong>${KIT[k][1]} €</strong>${care?L(`più Care, ${f} € al mese`,`plus Care, €${f} a month`)+'<br><br>':''}`;
  $('#sumPic').src=ext?'./img/ext.webp':'./img/back.webp';$('#done').textContent='';
  $$('.modello').forEach(e=>{const m=e.dataset.kitmod;e.classList.toggle('scelto',(m==='ext')===ext);e.querySelector('canvas').setAttribute('aria-label',L(`Manichino con CoreUP ${m==='ext'?'External':'Integrated'}: gira con le frecce`,`Mannequin wearing CoreUP ${m==='ext'?'External':'Integrated'}: turn it with the arrow keys`))});
}
/* i due manichini: partono da dietro e si girano trascinando */
{let acceso=false;
const vetrina=async()=>{if(acceso)return;acceso=true;let disegna;try{disegna=await manichino()}catch(e){console.warn('CoreUP: manichini fissi',e);return}
  $$('.modello').forEach((el,i)=>{const c=el.querySelector('canvas'),come=el.querySelector('.come'),m=el.dataset.kitmod;let giro=0,alto=6,vel=0,ult=0,giu=null,raf=0,toccato=false,t0=0,visto=false;
    const passo=t=>{raf=0;const dt=Math.min(50,t-ult||16);ult=t;
      /* un piccolo dondolio iniziale fa capire che si gira */
      if(visto&&!toccato&&!calm.matches){t0||=t+i*250;const k=clamp((t-t0)/2600,0,1);giro=Math.sin(k*Math.PI*2)*24*(1-k*.4);if(k<1)chiedi()}
      if(!giu&&Math.abs(vel)>.004){giro+=vel*dt;vel*=Math.exp(-dt/260);chiedi()}
      if(!giu&&toccato&&Math.abs(alto-6)>.1){alto+=(6-alto)*(1-Math.exp(-dt/300));chiedi()}
      disegna(c,m,giro,alto);c.setAttribute('aria-valuenow',Math.round((giro%360+360)%360))},
    chiedi=()=>{raf||=requestAnimationFrame(passo)},tocca=()=>{toccato=true;come.classList.add('via')};
    c.hidden=come.hidden=false;el.querySelector('.gira').classList.add('viva');chiedi();
    c.addEventListener('pointerdown',e=>{if(e.button)return;tocca();giu=[e.clientX,e.clientY,e.timeStamp];vel=0;c.setPointerCapture(e.pointerId)});
    c.addEventListener('pointermove',e=>{if(!giu)return;const dx=e.clientX-giu[0],dy=e.clientY-giu[1],k=200/c.clientWidth,dt=Math.max(1,e.timeStamp-giu[2]);giro+=dx*k;if(e.pointerType!=='touch')alto=clamp(alto+dy*.2,-12,32);vel=vel*.6+dx*k/dt*.4;giu=[e.clientX,e.clientY,e.timeStamp];chiedi()});
    const su=e=>{if(giu&&(calm.matches||e.timeStamp-giu[2]>80))vel=0;giu=null;chiedi()};c.addEventListener('pointerup',su);c.addEventListener('pointercancel',su);
    c.addEventListener('keydown',e=>{const d={ArrowLeft:-15,ArrowRight:15}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();tocca();giro+=d;chiedi()});
    new ResizeObserver(chiedi).observe(c);
    new IntersectionObserver((v,o)=>{if(v.some(x=>x.isIntersecting)){o.disconnect();visto=true;chiedi()}},{threshold:.35}).observe(c)})};
new IntersectionObserver((v,o)=>{if(v.some(x=>x.isIntersecting)){o.disconnect();vetrina()}},{rootMargin:'900px'}).observe($('#kit'))}
$('#form').addEventListener('change',shop);
$('#form').onsubmit=e=>{e.preventDefault();$('#done').textContent=L(`Fatto: in una prenotazione vera avresti scelto ${KIT[val('kit')][0]}, taglia ${val('size')}.`,`Done: in a real reservation you would have chosen ${KIT[val('kit')][2]||KIT[val('kit')][0]}, size ${val('size')}.`)};


/* ---------- avvio ---------- */
function size(){
  vh=innerHeight;vw=document.documentElement.clientWidth;mob=vw<980;$('#film').style.height=`calc(${END*(mob?.5:1)}vh + 100vh)`;
  const H=stage.offsetHeight,hd=$('#top').offsetHeight,dk=$('#dock');vh=H||vh;
  area=CH.map((c,i)=>{const e=caps[i];
    if(mob)return{x0:.04,x1:.96,y0:(e.offsetTop+e.offsetHeight+(i?8:42))/vh,y1:[2,5,6].includes(i)?(dk.offsetTop-10)/vh:.985};
    return{x0:(e.offsetLeft+e.offsetWidth+16)/vw,x1:($('#rail').offsetLeft-14)/vw,y0:(hd+14)/vh,y1:i===6?.92:.975}});
}
addEventListener('resize',()=>{size();dirty=true;lastCur=-1});
/* ---------- intro: il segno nasce curvo, si raddrizza e va al suo posto mentre la telecamera gira dal petto alla schiena ---------- */
/* mentre lo schermo e coperto la scena 3D sta ferma, cosi l'animazione resta fluida */
let coperto=false;let intro=$('#intro'),introFinita;const dopoIntro=new Promise(r=>introFinita=r),introCopia=intro.outerHTML,pausa=ms=>new Promise(r=>setTimeout(r,ms));
const via=()=>{intro.remove();document.body.classList.remove('intro');introFinita()};
async function apri(){
  const v=intro.querySelector('svg'),seg=$('#segno'),nm=$('#nome'),logo=$('#top .logo svg'),fr=[...$$('#frasi p')],an=(e,k,o)=>e.animate(k,{fill:'both',...o}),q0=calm.matches;
  let fine=false,t0=0;const n0=performance.now();entra=0;dirty=true;logo.style.visibility='hidden';document.body.classList.add('intro');
  [L('Ti ingobbisci.','You hunch.'),L('CoreUP se ne accorge.','CoreUP notices.'),L('Torni dritto.','You sit up straight.')].forEach((t,i)=>fr[i].textContent=t);$('#salta').textContent=L('Salta','Skip');
  const chiudi=()=>{if(fine)return;fine=true;coperto=false;logo.style.visibility='';for(const e of EV)removeEventListener(e,salta,true);via()};
  /* chi scorre o tocca la salta, ma non per sbaglio nel primo istante */
  const salta=e=>{if(fine||(e.target?.id!=='salta'&&performance.now()-n0<1500))return;chiudi();entra=1;demo0=performance.now();dirty=true},EV=['wheel','touchstart','pointerdown','keydown'];
  for(const e of EV)addEventListener(e,salta,{capture:true,passive:true});
  /* parte solo quando la scena 3D e pronta e la pagina e visibile: cosi non va a scatti e non si perde */
  const p=[...seg.querySelectorAll('.tratto')];p.forEach(e=>{const n=e.getTotalLength();e.style.strokeDasharray=n+' 999';e.style.strokeDashoffset=n});
  while(!fine&&(document.hidden||(!film&&performance.now()-n0<5000)))await pausa(50);
  if(fine)return;await pausa(120);if(fine)return;coperto=true;
  const G='scale(1.9)',C='translate(29.5%,-45%) ';
  an(v,[{transform:C+G},{transform:C+G}],{duration:1});
  if(!q0)an(seg,[{transform:'rotate(26deg)',easing:'ease-in-out'},{transform:'rotate(26deg)',offset:.68,easing:'cubic-bezier(.5,0,.2,1)'},{transform:'rotate(-4deg)',offset:.9,easing:'ease-out'},{transform:'none'}],{duration:3050});
  p.forEach((e,i)=>{const n=e.getTotalLength();an(e,[{strokeDashoffset:n},{strokeDashoffset:0}],{duration:[480,540,480][i],delay:[60,200,560][i],easing:'cubic-bezier(.3,.7,.2,1)'})});
  an(p[2],[{stroke:'#8F1D33'},{stroke:'#E6435E',offset:.5},{stroke:'#8F1D33'}],{duration:1500,delay:1250});
  [[150,1150],[1300,900],[2250,950]].forEach(([d,l],i)=>an(fr[i],q0?[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}]:[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none',offset:.22},{opacity:1,transform:'none',offset:.82},{opacity:0,transform:'translateY(-12px)'}],{duration:l,delay:d,easing:'ease-out'}));
  await pausa(3150);if(fine)return;
  an(v,[{transform:C+G},{transform:'translate(0%,0%) scale(1)'}],{duration:q0?1:560,easing:'cubic-bezier(.5,0,.2,1)'});
  an(nm,[{clipPath:'inset(0 100% 0 0)',opacity:1},{clipPath:'inset(0 0% 0 0)',opacity:1}],{duration:q0?1:520,delay:q0?0:180,easing:'cubic-bezier(.2,.7,.2,1)'});
  await pausa(1050);if(fine)return;
  const r=v.getBoundingClientRect(),q=logo.getBoundingClientRect();coperto=false;dirty=true;intro.classList.add('vola');
  an(v,q0?[{opacity:1},{opacity:0}]:[{transform:'none',color:'#F3F2EE'},{color:'#F3F2EE',offset:.72},{transform:`translate(${q.x-r.x}px,${q.y-r.y}px) scale(${q.width/r.width})`,color:'#121417'}],{duration:q0?300:760,easing:'cubic-bezier(.6,0,.2,1)'}).onfinish=chiudi;
  const T=film&&!q0?2300:1;t0=performance.now();demo0=t0+T-1100;
  const passo=t=>{if(entra>=1)return;entra=clamp((t-t0)/T);dirty=true;if(entra<1)requestAnimationFrame(passo)};requestAnimationFrame(passo);
}
$('#rivedi').onclick=()=>{if(document.body.classList.contains('intro'))return;scrollTo({top:0,behavior:'instant'});pos=goal=0;intro.remove();document.body.insertAdjacentHTML('afterbegin',introCopia);intro=$('#intro');apri()};
let was=0,lento=0;const seen=e=>{const r=e.getBoundingClientRect();return r.top<vh&&r.bottom>0};
function loop(time){
  const dt=Math.min(.05,(time-was)/1000);if(time-was>34&&time-was<400){if(++lento>24){corpo.dpr=Math.max(1,(corpo.dpr||2)*.75);lento=0}}else if(lento)lento--;was=time;goal=toQ(scrollY);
  const on=scrollY<filmTop()+unit()+vh,d=goal-pos;if(Math.abs(d)>.02){pos=calm.matches||flight?goal:pos+d*(1-Math.exp(-dt*11));dirty=true}
  if(on&&!coperto&&(dirty||(pos<CH[0].hold+MOVE*.34&&!calm.matches))){dirty=false;frame(time)}
  const end=scrollY>filmTop()+unit()+vh-70;document.body.classList.toggle('solid',end);$('#bar').style.transform=`scaleX(${clamp(scrollY/(document.documentElement.scrollHeight-innerHeight))})`;place();
  if(seen($('.simpic'))||seen($('.simctl')))simStep(dt);if(seen($('#external .extpic')))extStep(dt);
  requestAnimationFrame(loop);
}
let saved='it';try{saved=localStorage.getItem('coreup-lang')||'it'}catch{}
const h0=location.hash.slice(1);try{history.scrollRestoration='manual'}catch{}
const start=d=>{
  if(d?.kit){$('#k-'+d.kit).checked=true;$('#s-'+d.size).checked=true;$('#care').checked=d.care;mod=d.mod||'int';$('#v-'+mod).checked=true}
  setLang(h0==='it'||h0==='en'?h0:saved==='en'?'en':'it');if(STOPS().includes(h0)&&h0!=='inizio')fly(h0,true);
  if((d&&d.y>200)||(h0&&h0!=='inizio'&&h0!=='it'&&h0!=='en')||!intro.animate)via();else{if(!d)scrollTo({top:0,behavior:'instant'});apri()}
  requestAnimationFrame(loop);
};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({kit:val('kit'),size:val('size'),care:$('#care').checked,mod,y:scrollY}));
if(hot?.ready)hot.ready(start);else start(hot?.data);
corpo(gl).then(async f=>{film=f;document.documentElement.classList.add('gl');dirty=true;await dopoIntro;await pausa(2400);sim.p=await corpo($('#gl2'));ext3=await corpo($('#gl3'));document.documentElement.classList.add('gl3')}).catch(e=>console.warn('CoreUP: immagini fisse',e));
document.fonts?.ready.then(()=>{size();dirty=true});
}
