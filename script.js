function goTo(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  const btns=document.querySelectorAll('.nav-btn');
  const ids=['intro','fonctions','derivees','primitives','eqdiff','entrainer'];
  const idx=ids.indexOf(id);
  if(idx>=0)btns[idx].classList.add('active');
  window.scrollTo(0,0);
}

function openTab(page,tab){
  document.querySelectorAll('#'+page+' .tab-content').forEach(c=>c.classList.remove('active'));
  document.querySelectorAll('#'+page+' .tab').forEach(b=>b.classList.remove('active'));
  const el=document.getElementById(tab+'-content');
  if(el)el.classList.add('active');
  event.target.classList.add('active');
}

function toggle(id){
  const el=document.getElementById(id);
  const arr=document.getElementById('arr-'+id);
  if(!el)return;
  el.classList.toggle('open');
  if(arr)arr.classList.toggle('open');
}

const fnData={
  exp:{f:x=>Math.exp(x),d:x=>Math.exp(x),xmin:-3,xmax:3,label:'f(x)=eˣ',deriv:"f'(x)=eˣ",info:"Toujours positive et strictement croissante. Limite en −∞ : 0. Convexe. eˣ ≥ 1+x."},
  ln:{f:x=>x>0?Math.log(x):NaN,d:x=>x>0?1/x:NaN,xmin:0.05,xmax:5,label:'f(x)=ln(x)',deriv:"f'(x)=1/x",info:"Définie sur ℝ₊*. Strictement croissante. Concave. ln(1)=0. ln(x)≤x−1."},
  arctan:{f:x=>Math.atan(x),d:x=>1/(1+x*x),xmin:-4,xmax:4,label:'f(x)=Arctan(x)',deriv:"f'(x)=1/(1+x²)",info:"Bijection de ℝ dans ]−π/2, π/2[. Impaire. Limites ±π/2. Croissante, concave sur ℝ₊."},
  sh:{f:x=>(Math.exp(x)-Math.exp(-x))/2,d:x=>(Math.exp(x)+Math.exp(-x))/2,xmin:-3,xmax:3,label:'f(x)=sh(x)',deriv:"f'(x)=ch(x)",info:"Bijection de ℝ dans ℝ. Impaire. Strictement croissante. Convexe sur ℝ₊."},
  ch:{f:x=>(Math.exp(x)+Math.exp(-x))/2,d:x=>(Math.exp(x)-Math.exp(-x))/2,xmin:-3,xmax:3,label:'f(x)=ch(x)',deriv:"f'(x)=sh(x)",info:"Paire. Minimum en 0 vaut 1. Convexe. ch²(x)−sh²(x)=1."},
  th:{f:x=>(Math.exp(x)-Math.exp(-x))/(Math.exp(x)+Math.exp(-x)),d:x=>1/Math.pow((Math.exp(x)+Math.exp(-x))/2,2)*Math.pow((Math.exp(x)+Math.exp(-x))/2,2)/(Math.exp(x)+Math.exp(-x))*(Math.exp(x)+Math.exp(-x))-0,xmin:-4,xmax:4,label:'f(x)=th(x)',deriv:"f'(x)=1/ch²(x)",info:"Bijection de ℝ dans ]−1, 1[. Impaire. Strictement croissante. Limites ±1."}
};
fnData.th.d=x=>{const c=(Math.exp(x)+Math.exp(-x))/2;return 1/(c*c);};

let currentFn='exp';
function selectFn(btn,key){
  document.querySelectorAll('#visu-content .nav-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  currentFn=key;
  drawFn();
}

function drawFn(){
  const cv=document.getElementById('cv-area');
  if(!cv)return;
  const dpr=window.devicePixelRatio||1;
  const W=cv.offsetWidth||600, H=260;
  cv.width=W*dpr; cv.height=H*dpr;
  const ctx=cv.getContext('2d');
  ctx.scale(dpr,dpr);
  const fd=fnData[currentFn];
  const pad=40;
  const xmin=fd.xmin, xmax=fd.xmax;
  const N=300;
  const vals=[];
  for(let i=0;i<=N;i++){
    const x=xmin+(xmax-xmin)*i/N;
    vals.push(fd.f(x));
  }
  const yvals=vals.filter(v=>isFinite(v)&&!isNaN(v));
  let ymin=Math.min(...yvals), ymax=Math.max(...yvals);
  const dy=ymax-ymin||1;
  ymin-=dy*.15; ymax+=dy*.15;

  const px=x=>(x-xmin)/(xmax-xmin)*(W-2*pad)+pad;
  const py=y=>(H-pad)-(y-ymin)/(ymax-ymin)*(H-2*pad);

  const isDark=getComputedStyle(document.documentElement).getPropertyValue('color-scheme')==='dark'||window.matchMedia('(prefers-color-scheme:dark)').matches;
  const axCol=isDark?'rgba(255,255,255,0.2)':'rgba(0,0,0,0.15)';
  const fnCol='#534AB7';
  const dCol='#1D9E75';
  const txtCol=isDark?'rgba(255,255,255,0.6)':'rgba(0,0,0,0.5)';

  ctx.clearRect(0,0,W,H);
  ctx.strokeStyle=axCol; ctx.lineWidth=0.5;
  if(ymin<=0&&ymax>=0){ctx.beginPath();ctx.moveTo(pad,py(0));ctx.lineTo(W-pad,py(0));ctx.stroke();}
  if(xmin<=0&&xmax>=0){ctx.beginPath();ctx.moveTo(px(0),pad);ctx.lineTo(px(0),H-pad);ctx.stroke();}

  const drawCurve=(fn,col,lw)=>{
    ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath();
    let first=true;
    for(let i=0;i<=N;i++){
      const x=xmin+(xmax-xmin)*i/N;
      const y=fn(x);
      if(!isFinite(y)||isNaN(y)){first=true;continue;}
      const cx=px(x), cy=py(y);
      if(first){ctx.moveTo(cx,cy);first=false;}
      else ctx.lineTo(cx,cy);
    }
    ctx.stroke();
  };
  drawCurve(fd.f,fnCol,2);
  drawCurve(fd.d,dCol,1.5);

  ctx.fillStyle=fnCol; ctx.font='12px monospace'; ctx.fillText('f(x)',W-pad-30,pad+14);
  ctx.fillStyle=dCol; ctx.fillText("f'(x)",W-pad-30,pad+30);
  ctx.fillStyle=txtCol; ctx.font='11px monospace';
  [xmin,0,xmax].forEach(v=>{if(v>=xmin&&v<=xmax)ctx.fillText(v.toFixed(1),px(v)-8,H-8);});

  const info=document.getElementById('fn-info');
  if(info){info.innerHTML=`<p style="font-size:13px;font-family:var(--font-mono);font-weight:500;color:#3C3489;margin-bottom:4px">${fd.label}</p><p style="font-size:13px;color:var(--color-text-secondary);font-family:var(--font-mono)">${fd.deriv}</p><p style="font-size:14px;margin-top:.5rem">${fd.info}</p>`;}
}

function updateCv(){
  const a=parseInt(document.getElementById('bA').value);
  const b=parseInt(document.getElementById('bB').value);
  document.getElementById('bA-out').textContent='a = '+a;
  document.getElementById('bB-out').textContent='b = '+b;
  const res=document.getElementById('cv-result');
  if(res){
    const b2=b*b, a2=a*a;
    res.innerHTML=`<p style="font-size:14px;font-family:var(--font-mono)">∫<sub>${a}</sub><sup>${b}</sup> 2x·e<sup>x²</sup> dx</p>
    <p style="font-family:var(--font-mono);font-size:14px;margin-top:.5rem">Posons t = x² → dt = 2x·dx</p>
    <p style="font-family:var(--font-mono);font-size:14px">= ∫<sub>${a2}</sub><sup>${b2}</sup> eᵗ dt = e<sup>${b2}</sup> − e<sup>${a2}</sup></p>`;
  }
}

const ALL_QUESTIONS=[
  {q:"Quelle est la dérivée de eˣ·cos(x) ?",opts:["eˣ·cos(x)","eˣ(cos(x)−sin(x))","eˣ(cos(x)+sin(x))","−eˣ·sin(x)"],ans:1,expl:"Règle du produit : (eˣ)'cos(x)+eˣ(cos(x))' = eˣcos(x)−eˣsin(x) = eˣ(cos(x)−sin(x))."},
  {q:"Quelle est une primitive de 1/(1+x²) ?",opts:["ln(1+x²)","Arctan(x)","1/(2x+2x³)","Arcsin(x)"],ans:1,expl:"Primitive classique : (Arctan(x))' = 1/(1+x²)."},
  {q:"La solution générale de y' = 2y est :",opts:["y = 2x + C","y = C·e²ˣ","y = e²ˣ","y = C·x²"],ans:1,expl:"Équation homogène y'−2y=0. Facteur intégrant : e^(−2x). Solutions : y = C·e²ˣ."},
  {q:"ch²(x) − sh²(x) vaut :",opts:["0","2","1","−1"],ans:2,expl:"Formule fondamentale des hyperboliques : ch²(x)−sh²(x) = 1. (À retenir absolument.)"},
  {q:"∫ xeˣ dx par parties (u=x, v'=eˣ) donne :",opts:["xeˣ + eˣ + C","(x−1)eˣ + C","(x+1)eˣ + C","x²eˣ/2 + C"],ans:1,expl:"∫ xeˣ dx = xeˣ − ∫ eˣ dx = xeˣ − eˣ + C = (x−1)eˣ + C."},
  {q:"Le discriminant de r²+4r+13=0 est :",opts:["Δ = 36","Δ = −36","Δ = 4","Δ = −12"],ans:1,expl:"Δ = 4²−4·13 = 16−52 = −36 < 0. Les racines sont complexes conjuguées."},
  {q:"La dérivée de Arctan(x) est :",opts:["1/√(1−x²)","−1/√(1−x²)","1/(1+x²)","1/(1−x²)"],ans:2,expl:"Formule standard : (Arctan(x))' = 1/(1+x²)."},
  {q:"Quelle est une primitive de ln(x) ?",opts:["1/x","x·ln(x)","x·ln(x)−x","ln(x)·x²/2"],ans:2,expl:"Par IPP avec u=ln(x), v'=1 : x·ln(x) − ∫ x·(1/x) dx = x·ln(x) − x + C."},
  {q:"La solution de y''+4y=0 avec Δ<0 est :",opts:["(C₁+C₂x)e²ˣ","C₁cos(2x)+C₂sin(2x)","C₁e²ˣ+C₂e⁻²ˣ","C₁e²ˣ"],ans:1,expl:"r²+4=0 → r = ±2i. Racines imaginaires pures α=0, β=2 → yₕ = C₁cos(2x)+C₂sin(2x)."},
  {q:"La fonction sh(x) est :",opts:["Paire et positive","Impaire et strictement croissante","Périodique","Majorée"],ans:1,expl:"sh(−x) = −sh(x) donc impaire. sh'(x) = ch(x) > 0 donc strictement croissante."},
  {q:"Quelle substitution pour ∫ 2x·e^(x²) dx ?",opts:["t = eˣ","t = x²","t = 2x","t = x+1"],ans:1,expl:"Poser t = x² → dt = 2x·dx → ∫ eᵗ dt = eᵗ + C = e^(x²) + C."},
  {q:"La dérivée de ln(sin(x)) est :",opts:["cos(x)/sin²(x)","1/tan(x)","−1/tan(x)","cos(x)"],ans:1,expl:"(ln∘sin)'(x) = cos(x)/sin(x) = 1/tan(x) = cotan(x)."},
  {q:"Une primitive de eˣcos(x) est :",opts:["eˣsin(x)","eˣ(sin(x)+cos(x))/2","eˣcos(x)/2","eˣ(cos(x)−sin(x))"],ans:1,expl:"Méthode complexe : Re(∫ e^((1+i)x)dx) = Re(e^((1+i)x)/(1+i)) = eˣ(cos(x)+sin(x))/2."},
  {q:"La solution générale de y''−3y'+2y=0 est (Δ>0) :",opts:["(C₁+C₂x)eˣ","C₁eˣ+C₂e²ˣ","C₁cos(x)+C₂sin(x)","C₁e³ˣ+C₂e²ˣ"],ans:1,expl:"r²−3r+2=0 → r=1 ou r=2. Deux racines réelles distinctes → yₕ = C₁eˣ+C₂e²ˣ."},
  {q:"lim(x→+∞) xⁿ/eˣ = ?",opts:["+∞","1","n!","0"],ans:3,expl:"Croissances comparées : toute puissance xⁿ est négligeable devant eˣ en +∞. Donc xⁿ/eˣ → 0."},
  {q:"eᵃˣcos(bx) a pour primitive :",opts:["eᵃˣsin(bx)/b","eᵃˣ(acos(bx)+bsin(bx))/(a²+b²)","eᵃˣ(acos(bx)−bsin(bx))/(a²+b²)","eᵃˣ/(a+ib)"],ans:1,expl:"On intègre e^((a+ib)x) = e^((a+ib)x)/(a+ib), puis on prend la partie réelle."},
  {q:"La dérivée de xᵅ (x>0, α∈ℝ) est :",opts:["α·xᵅ","xᵅ⁻¹","α·xᵅ⁻¹","ln(x)·xᵅ"],ans:2,expl:"Par définition xᵅ = eᵅˡⁿ⁽ˣ⁾. Sa dérivée est (α/x)·eᵅˡⁿ⁽ˣ⁾ = α·xᵅ⁻¹."},
  {q:"La variation de la constante sert à :",opts:["Résoudre l'équation caractéristique","Trouver une solution particulière d'une ED ordre 1","Calculer l'intégrale par parties","Vérifier le problème de Cauchy"],ans:1,expl:"La méthode de variation de la constante consiste à remplacer la constante C par une fonction K(x) pour trouver une solution particulière."},
  {q:"th(x) est à valeurs dans :",opts:["ℝ","[0, 1]","(−1, 1)","[−π/2, π/2]"],ans:2,expl:"th(x) = sh(x)/ch(x). ch(x) > 0 et |sh(x)| < ch(x), donc |th(x)| < 1. Et th est une bijection de ℝ sur ]−1, 1[."},
  {q:"Une fonction f est dite C¹ sur I si :",opts:["Elle est continue sur I","Elle est dérivable sur I et f' continue","Elle est deux fois dérivable","Elle est bornée"],ans:1,expl:"Une fonction est de classe C¹ sur I si elle est dérivable sur I et si sa dérivée f' est continue sur I."}
];

let qList=[],answers=[],score=0;
function shuffle(a){return a.sort(()=>Math.random()-.5);}
function startQuiz(){
  qList=shuffle([...ALL_QUESTIONS]).slice(0,8);
  answers=new Array(qList.length).fill(null);
  score=0;
  renderQuiz();
  updateScore();
}
function renderQuiz(){
  const wrap=document.getElementById('quiz-wrap');
  if(!wrap)return;
  wrap.innerHTML='';
  qList.forEach((q,i)=>{
    const div=document.createElement('div');
    div.className='q-card';
    div.innerHTML=`<div class="q-text">${i+1}. ${q.q}</div><div class="q-options">${q.opts.map((o,j)=>`<button class="q-opt" onclick="answer(${i},${j})" id="opt-${i}-${j}">${o}</button>`).join('')}</div><div id="fb-${i}" class="q-feedback" style="display:none"></div>`;
    wrap.appendChild(div);
  });
}
function answer(qi,oi){
  if(answers[qi]!==null)return;
  answers[qi]=oi;
  const q=qList[qi];
  const correct=oi===q.ans;
  if(correct)score++;
  for(let j=0;j<q.opts.length;j++){
    const btn=document.getElementById('opt-'+qi+'-'+j);
    if(!btn)continue;
    if(j===q.ans)btn.classList.add('correct');
    else if(j===oi&&!correct)btn.classList.add('wrong');
    btn.style.pointerEvents='none';
  }
  const fb=document.getElementById('fb-'+qi);
  if(fb){fb.style.display='block';fb.className='q-feedback '+(correct?'ok':'ko');fb.textContent=(correct?'✓ Correct — ':'✗ Incorrect — ')+q.expl;}
  updateScore();
}
function updateScore(){
  const done=answers.filter(a=>a!==null).length;
  const total=qList.length||8;
  document.getElementById('sc-num').textContent=score+'/'+done;
  document.getElementById('sc-label').textContent=done===0?'Commencez le QCM':done===total?'Terminé !':done+' question'+(done>1?'s':'')+' répondue'+(done>1?'s':'');
  document.getElementById('sc-bar').style.width=(done/total*100)+'%';
}

window.addEventListener('load',()=>{
  startQuiz();
  setTimeout(drawFn,100);
});
window.addEventListener('resize',()=>{if(document.getElementById('cv-area'))drawFn();});