/* CoreUP: una telecamera sola che gira intorno a una persona in 3D, guidata dallo scorrimento. */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let lang='it',entra=1,demo0=0;const L=(it,en)=>lang==='it'?it:en;
let vh=innerHeight,vw=innerWidth,mob=false,pos=0,goal=0,dirty=true,lastCur=-1,flight=0,film=null;

/* ---------- tappe del viaggio ----------
   hold = quanto resta la scena, at = punto in cui si atterra dal menu, st(t) = stato della scena (t da 0 a 1)
   giro: 0 = da dietro, 90 = di profilo. H e B: altezza e larghezza da inquadrare, in metri */
let area=Array(5).fill({x0:0,x1:1,y0:0,y1:1});
const punto=(p,s)=>corpo.punto(p,s);
const inq=(i,[x,y,z],H,B,giro,alto=8)=>{const a=area[i];return{x,y,z,k:Math.max(H/(a.y1-a.y0),B*vh/vw/(a.x1-a.x0)),px:(a.x0+a.x1)/2,py:(a.y0+a.y1)/2,giro,alto}};
/* inquadra una serie di punti: niente esce mai dal riquadro, da qualunque lato si guardi */
const TUTTO=[[0,.95,.02],[0,.8,.42],[.29,.38,0],[-.30,.38,0],[0,.4,-.2],...[-1,1].flatMap(s=>[[s*.19,-.47,0],[0,-.47,s*.19],[s*.39,.22,.34],[s*.39,.22,.79],[s*.35,-.47,.38],[s*.35,-.47,.76]])],BUSTO=[[0,.95,.02],[0,.84,.3],[.29,.4,.02],[-.29,.4,.02],[0,-.06,-.17],[.39,.22,.34],[-.39,.22,.34],[.39,.22,.79]],MEZZO=[[0,.955,.02],[0,.80,.30],[.29,.36,.02],[-.29,.36,.02],[.2,.02,-.02],[-.2,.02,-.02],[0,.0,-.17]];

const mira=(P,giro,alto,a,r)=>{const g=giro*Math.PI/180,e=alto*Math.PI/180,D=[-Math.sin(g)*Math.cos(e),Math.sin(e),-Math.cos(g)*Math.cos(e)],R=[-Math.cos(g),0,Math.sin(g)],U=[Math.sin(g)*Math.sin(e),Math.cos(e),Math.cos(g)*Math.sin(e)],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
  let c=[0,.24,.25],k=1.7;for(let n=0;n<4;n++){let x0=9,x1=-9,y0=9,y1=-9;for(const p of P){const q=p.map((v,i)=>v-c[i]),z=2.166*k/(2.166*k-dot(q,D)),x=dot(q,R)*z,y=dot(q,U)*z;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    c=c.map((v,i)=>v+R[i]*(x0+x1)/2+U[i]*(y0+y1)/2);k=Math.max((y1-y0)/(a.y1-a.y0),(x1-x0)/r/(a.x1-a.x0))}
  return{x:c[0],y:c[1],z:c[2],k,px:(a.x0+a.x1)/2,py:(a.y0+a.y1)/2,giro,alto}};
const vista=(i,P,giro,alto=8)=>mira(P,giro,alto,area[i],vw/vh);
const BASE={slouch:0,eco:0,front:0,cap:1};
/* zoom vero: il punto guardato resta fermo sullo schermo mentre ci si avvicina */
const NUM=['x','y','z','px','py','giro','alto'];
const verso=(A,B,e)=>{const k=A.k*Math.pow(B.k/A.k,e),w=Math.abs(B.k/A.k-1)<.05?e:(k-A.k)/(B.k-A.k),o={k};for(const f of NUM)o[f]=mix(A[f],B[f],'xyz'.includes(f)?w:e);return o};
const nome=c=>L(c.it,c.en);
const CH=[
 {id:'inizio',it:'Inizio',en:'Start',hold:30,at:0,st:()=>vista(0,MEZZO,34)},
 {id:'gobba',it:'Ti ingobbisci',en:'You hunch',hold:110,at:.6,st:t=>({...vista(1,[...MEZZO,...MEZZO.map(p=>punto(p,1))],mix(44,64,sm(0,.5,t))),slouch:sm(0,.45,t)})},
 {id:'invito',it:'Ti invita',en:'It nudges you',hold:170,at:.45,st:t=>({...vista(2,MEZZO,mix(64,36,sm(0,.8,t))),slouch:1-.94*sm(.15,.9,t)})},
 {id:'rilascio',it:'Torni dritto',en:'Back upright',hold:170,at:.97,st:t=>({...vista(3,MEZZO,mix(32,40,t)),slouch:.06*(1-sm(.02,.16,t)),eco:.24})},
 {id:'davanti',it:'Davanti',en:'The front',hold:40,at:.4,st:()=>({...inq(4,[0,.3,0],.95,.75,150,10),front:1})}];
const MOVE=70;let END=0;for(const c of CH){c.y=END;END+=c.hold+MOVE}END-=MOVE;
const SEC=[['prova','Prova','Try it'],['versioni','Versioni','Versions'],['kit','Prezzi','Prices'],['domande','Domande','Questions']];
function at(q){
  let i=CH.length-1;while(i&&q<CH[i].y)i--;
  const c=CH[i],t=clamp((q-c.y)/c.hold),S={...BASE,...c.st(t)},n=CH[i+1];
  let k=n?clamp((q-c.y-c.hold)/MOVE):0;if(calm.matches)k=k<.5?0:1;
  if(k){const N={...BASE,...n.st(0)},e=sm(0,1,k);const c=verso(S,N,e);for(const f in S)S[f]=c[f]??mix(S[f],N[f],e)}
  return{S,i,t,k,cur:k>.5?i+1:i};
}
const persona=S=>({slouch:S.slouch,giro:S.giro,alto:S.alto,c:[S.x,S.y,S.z],k:S.k,px:S.px,py:S.py,eco:S.eco});
const stage=$('#stage');

/* ---------- menu e lingua ---------- */
const NAMES=()=>[...CH.map(c=>[c.id,nome(c)]),...SEC.map(s=>[s[0],L(s[1],s[2])])];
function setLang(l){
  lang=l;document.documentElement.lang=l;
  for(const e of $$('[data-en]')){e.dataset.it??=e.innerHTML;e.innerHTML=e.dataset[l]}
  for(const e of $$('[data-en-alt]')){e.dataset.itAlt??=e.alt;e.alt=l==='it'?e.dataset.itAlt:e.dataset.enAlt}
  $$('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===l));
  $('#menu').setAttribute('aria-label',L('Sezioni','Sections'));$('#rail').setAttribute('aria-label',L('Tappe','Stops'));
  try{localStorage.setItem('coreup-lang',l)}catch{}
  $$('.stops').forEach(o=>o.innerHTML=CH.map(c=>`<li><a href="#${c.id}">${nome(c)}</a></li>`).join(''));
  $('.secs').innerHTML=SEC.map(s=>`<li><a href="#${s[0]}">${L(s[1],s[2])}</a></li>`).join('');
  shop();size();lastCur=-1;place();dirty=true;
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
  $('#where').textContent=n[Math.min(w,CH.length-1)][1];$('#dock [data-go=prev]').disabled=!w;
}
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go],a[href^="#"],[data-lang]');
  if(!g){if(!e.target.closest('#sheet,#open'))sheet(false);return}
  if(g.dataset.lang)return setLang(g.dataset.lang);
  if(g.dataset.go)return go(g.dataset.go==='next'?1:-1);
  if(g.dataset.kit){$('#k-'+g.dataset.kit).checked=true;shop()}
  e.preventDefault();fly(g.hash.slice(1),g.classList.contains('skip'));
});
$('#open').onclick=()=>sheet($('#sheet').hidden);
addEventListener('keydown',e=>{
  if(document.body.classList.contains('intro'))return;
  if(e.key==='Escape')return sheet(false)
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select'))return;
  if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}
});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h==='it'||h==='en')setLang(h);else if(STOPS().includes(h))fly(h)});

/* ---------- scena ---------- */
const caps=CH.map(c=>$(`[data-ch=${c.id}]`)),gl=$('#gl'),front=$('#front'),poster=$('#poster');
const relLi=$$('#rel li'),live=$('#live'),text=(e,s)=>{if(e.textContent!==s)e.textContent=s};
/* in apertura la persona mostra da sola il ciclo completo */
function demo(S,w,time){
  const t=(Math.max(0,time-demo0)/1000+9.6)%10.5,s=sm(1,3,t)*(1-sm(5,7.4,t));
  S.slouch=mix(S.slouch,s,w);
  const k=t<1.6||t>8.8?0:t<4.4?1:t<7.6?2:3;text(live.lastChild,[L('Schiena dritta','Back upright'),L('Resti ingobbito','You stay hunched'),L('Ti invita a raddrizzarti','It nudges you upright'),L('Ti lascia andare','It lets you go')][k]);live.dataset.k=k;
}
const place2=(e,a,r,w,h)=>{const H=Math.min((a.y1-a.y0)*h,(a.x1-a.x0)*w/r);e.style.height=H+'px';e.style.left=(a.x0+a.x1)/2*w-H*r/2+'px';e.style.top=(a.y0+a.y1)/2*h-H/2+'px'};
function frame(time){
  const {S,i,t,k}=at(clamp(pos,0,END)),w=vw,h=stage.offsetHeight;
  if(i===0){const d=1-clamp(k*3);if(calm.matches)demo(S,0,900);else if(d)demo(S,d,time)}
  if(entra<1&&i===0&&!k){const e=sm(0,1,entra),A={x:.05,y:.42,z:.10,k:.36,px:.5,py:.5,giro:196,alto:16};Object.assign(S,verso(A,S,e))}
  const vis=1-sm(.2,.6,S.front);
  if(film){gl.style.opacity=vis;if(vis)film(persona(S))}else{poster.style.opacity=vis;place2(poster,area[i],1400/1696,w,h)}
  front.style.opacity=sm(.45,.95,S.front);if(S.front)place2(front,area[4],1400/1696,w,h);
  $('#rail').style.opacity=sm(.7,1,entra)*sm(.45,.7,S.k);
  caps.forEach((c,j)=>{let o=j===i?1-sm(0,.28,k):j===i+1?sm(.72,1,k):0;if(j===i)o*=k?1:S.cap;if(j===0)o*=sm(.72,1,entra);c.style.opacity=o;c.style.visibility=o?'visible':'hidden';c.style.transform=calm.matches?'':`translateY(${(1-o)*22*(j===i?-1:1)}px)`});
  const r=i<3?-1:i>3?2:t<.14?-1:t<.36?0:t<.62?1:2;relLi.forEach((e,j)=>e.classList.toggle('on',j<=r));
}

/* ---------- simulatore ---------- */
const sim={v:0,aim:null,sec:0,pull:0,phase:'ok',giro:40,eco:0,p:null},slider=$('#posture');
slider.oninput=()=>{sim.aim=null;sim.v=slider.value/100;if(sim.phase==='done')sim.phase='ok'};
$('#hunch').onclick=()=>{sim.aim=1;sim.phase='ok';sim.pull=0};$('#stand').onclick=()=>{sim.aim=0;if(sim.phase!=='pull')sim.phase='ok'};
{const c=$('#gl2');let x=null;c.onpointerdown=e=>{x=e.clientX;c.setPointerCapture(e.pointerId);c.parentNode.classList.add('used')};c.onpointermove=e=>{if(x!==null){sim.giro-=(e.clientX-x)*.5;x=e.clientX}};c.onpointerup=c.onpointercancel=()=>x=null}
const inquadra=(c,g)=>{const v=mira(MEZZO,g,8,{x0:.06,x1:.94,y0:.02,y1:.93},c.clientWidth/c.clientHeight);return{...v,c:[v.x,v.y,v.z]}};
function simStep(dt){
  const lev=+$('input[name=lev]:checked').value;
  if(sim.phase!=='pull'&&sim.aim!==null){sim.v+=clamp(sim.aim-sim.v,-dt*.9,dt*.9);if(Math.abs(sim.v-sim.aim)<.005)sim.aim=null}
  if(sim.phase==='pull'){sim.pull=Math.min(1,sim.pull+dt/2.4);if(sim.pull>.25)sim.v=Math.max(0,sim.v-dt*(.22+.1*lev)*clamp(sim.v*3,.25,1));if(sim.v<.04&&sim.pull>=1){sim.phase='done';sim.aim=0;sim.sec=0}}
  else{sim.pull=Math.max(0,sim.pull-dt*1.2);if(sim.v>.35){sim.phase='wait';sim.sec=Math.min(60,sim.sec+dt*10);if(sim.sec>=60){sim.phase='pull';sim.pull=0;sim.aim=null}}else{sim.sec=Math.max(0,sim.sec-dt*60);if(sim.phase==='wait')sim.phase='ok'}}
  slider.value=Math.round(sim.v*100);$('#gauge').style.transform=`scaleX(${sim.sec/60})`;
  const ph=sim.phase;text($('#status'),ph==='ok'?L('Sei dritto: la maglia resta morbida.','You are upright: the shirt stays soft.'):ph==='wait'?L('Sei ingobbito: la maglia aspetta un po’ prima di intervenire.','You are hunched: the shirt waits a little before it acts.'):ph==='pull'?L('La maglia ti invita a raddrizzarti e la schiena la segue.','The shirt nudges you upright and your back follows.'):L('Di nuovo dritto: la maglia torna morbida.','Upright again: the shirt goes soft.'));
  sim.eco+=((ph==='done'||(ph==='pull'&&sim.v<.7)?.2:0)-sim.eco)*Math.min(1,dt*3);
  if(sim.p)sim.p({...inquadra($('#gl2'),sim.giro),slouch:sm(0,1,sim.v)*.5+sim.v*.5,eco:sim.eco});
  $('.gauge').classList.toggle('tira',ph==='pull')
}

$$('[name=lato]').forEach(r=>r.onchange=()=>$('.vers figure img').src=r.value==='f'?'./img/front.webp':'./img/back.webp');

/* ---------- kit ---------- */
$('#sizes').innerHTML=['XS','S','M','L','XL','XXL'].map(s=>`<label><input type="radio" name="size" id="s-${s}" value="${s}"${s==='M'?' checked':''}><span>${s}</span></label>`).join('');
const KIT={start:['Integrated Start',349],duo:['Integrated Duo',499],extstart:['External Start',439],external:['External completo',549,'External complete']};
const val=n=>$(`input[name=${n}]:checked`).value;
function shop(){
  const k=val('kit'),ext=k.startsWith('ext'),nome=L(KIT[k][0],KIT[k][2]||KIT[k][0]),fee=ext?12.9:19.9,f=fee.toLocaleString(lang,{minimumFractionDigits:2}),care=$('#care').checked;
  $('#careTxt').textContent=L(`${f} € al mese, fino a 2 maglie nuove all’anno`,`€${f} a month, up to 2 new shirts a year`);
  $('#sum').innerHTML=`<b>${nome}</b>${L('Taglia','Size')} ${val('size')}<strong>${KIT[k][1]} €</strong>${care?L(`più Care, ${f} € al mese`,`plus Care, €${f} a month`)+'<br><br>':''}`;
  $('#done').textContent='';
  $$('.modello').forEach(e=>{const m=e.dataset.kitmod;e.classList.toggle('scelto',(m==='ext')===ext);e.querySelector('canvas').setAttribute('aria-label',L(`Manichino con CoreUP ${m==='ext'?'External':'Integrated'}: gira con le frecce`,`Mannequin wearing CoreUP ${m==='ext'?'External':'Integrated'}: turn it with the arrow keys`))});
}
/* i due manichini: partono da dietro e si girano trascinando */
{let acceso=false;
const vetrina=async()=>{if(acceso)return;acceso=true;let disegna;try{disegna=await manichino()}catch(e){console.warn('CoreUP: manichini fissi',e);return}
  $$('.modello').forEach((el,i)=>{const c=el.querySelector('canvas'),come=el.querySelector('.come');let giro=0,alto=6,vel=0,ult=0,giu=null,raf=0,toccato=false,t0=0,visto=false;
    const passo=t=>{raf=0;const dt=Math.min(50,t-ult||16);ult=t;
      /* un piccolo dondolio iniziale fa capire che si gira */
      if(visto&&!toccato&&!calm.matches){t0||=t+i*250;const k=clamp((t-t0)/2600,0,1);giro=Math.sin(k*Math.PI*2)*24*(1-k*.4);if(k<1)chiedi()}
      if(!giu&&Math.abs(vel)>.004){giro+=vel*dt;vel*=Math.exp(-dt/260);chiedi()}
      if(!giu&&toccato&&Math.abs(alto-6)>.1){alto+=(6-alto)*(1-Math.exp(-dt/300));chiedi()}
      disegna(c,giro,alto);c.setAttribute('aria-valuenow',Math.round((giro%360+360)%360))},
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
    if(mob)return{x0:.04,x1:.96,y0:(e.offsetTop+e.offsetHeight+(i?8:42))/vh,y1:i===4?(dk.offsetTop-10)/vh:.985};
    return{x0:(e.offsetLeft+e.offsetWidth+16)/vw,x1:($('#rail').offsetLeft-14)/vw,y0:(hd+14)/vh,y1:i===4?.92:.975}});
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
  if(seen($('.simpic'))||seen($('.simctl')))simStep(dt);
  requestAnimationFrame(loop);
}
let saved='it';try{saved=localStorage.getItem('coreup-lang')||'it'}catch{}
const h0=location.hash.slice(1);try{history.scrollRestoration='manual'}catch{}
const start=d=>{
  if(d?.kit){$('#k-'+d.kit).checked=true;$('#s-'+d.size).checked=true;$('#care').checked=d.care}
  setLang(h0==='it'||h0==='en'?h0:saved==='en'?'en':'it');if(STOPS().includes(h0)&&h0!=='inizio')fly(h0,true);
  if((d&&d.y>200)||(h0&&h0!=='inizio'&&h0!=='it'&&h0!=='en')||!intro.animate)via();else{if(!d)scrollTo({top:0,behavior:'instant'});apri()}
  requestAnimationFrame(loop);
};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({kit:val('kit'),size:val('size'),care:$('#care').checked,y:scrollY}));
if(hot?.ready)hot.ready(start);else start(hot?.data);
corpo(gl).then(async f=>{film=f;document.documentElement.classList.add('gl');dirty=true;await dopoIntro;await pausa(2400);sim.p=await corpo($('#gl2'));}).catch(e=>console.warn('CoreUP: immagini fisse',e));
document.fonts?.ready.then(()=>{size();dirty=true});
}
