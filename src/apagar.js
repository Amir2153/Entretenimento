/* ---------- apagar tudo: três confirmações, para ninguém apagar sem querer ---------- */
let AP=null; // n = passo; ok = passo resolvido
const alea=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),mistura=L=>pickN(L,L.length);
const CENA=`<rect width="320" height="200" fill="#9fd3ee"/><circle cx="262" cy="42" r="22" fill="#ffd35c"/><g fill="#fff"><ellipse cx="70" cy="40" rx="30" ry="11"/><ellipse cx="92" cy="33" rx="22" ry="12"/><ellipse cx="184" cy="58" rx="24" ry="8"/></g><path d="M0 128 60 74l46 40 52-58 68 66 40-30 54 42v66H0z" fill="#6d8fb3"/><path d="M158 56l-17 19 12-3 7 8 8-7 9 3z" fill="#fff"/><path d="M0 138q80-28 160-4t160-10v76H0z" fill="#5da35a"/><path d="M0 168q90-20 180-2t140-6v40H0z" fill="#3f8650"/><g><path d="M202 128h52v36h-52z" fill="#f3e3c3"/><path d="M194 130l34-26 34 26z" fill="#b8452f"/><path d="M221 144h14v20h-14z" fill="#7a4a2a"/><path d="M207 136h10v10h-10zM239 136h10v10h-10z" fill="#4c86b5"/></g><g fill="#7a4a2a"><path d="M52 136h7v24h-7zM96 142h6v20h-6z"/></g><g fill="#2f6e43"><circle cx="55" cy="122" r="19"/><circle cx="99" cy="131" r="14"/></g><path d="M224 164q-8 18-46 36h30q28-18 30-36z" fill="#dcc493"/>`;
const PECA='M0 0h18c-5-13 21-13 16 0h18v18c13-5 13 21 0 16v18H0V34c13 5 13-21 0-16z'; // 52 x 52, com encaixes
const GRUPOS=[['animais','🐶 🐱 🐘 🦁 🐢 🐧 🦊 🐮'],['comidas','🍕 🍎 🍌 🍰 🧀 🍇 🥕 🍓'],['meios de transporte','🚗 🚲 ✈️ 🚂 ⛵ 🚁 🚌 🛵'],['instrumentos musicais','🎸 🥁 🎺 🎻 🎹 🪗'],['bolas e esportes','⚽ 🏀 🎾 🏐 🏈 🎳']].map(([n,e])=>[n,e.split(' ')]);
const FUNDO=['#cfe6f5','#fbe0c8','#d6efd8','#f6d7e2','#e3dbf7','#fdf0bf','#d2efec','#e6e2da','#f9d5cf'];
function novoAp(n){AP={n,ok:false};
 if(n===1){const hx=alea(130,250),hy=alea(24,130);Object.assign(AP,{hx,hy,x:alea(14,50),y:alea(24,130)})}
 if(n===2){const[g,...o]=mistura(GRUPOS);AP.g=g[0];AP.sel=[];AP.L=mistura([...pickN(g[1],3).map(e=>[e,1]),...pickN(o.flatMap(x=>x[1]),6).map(e=>[e,0])]);AP.c=mistura(FUNDO)}
 if(n===3)AP.ang=alea(80,280)}
const sWipe=()=>({bk:1,t:'Apagar todos os dados?',b:`<p>Isso apaga ${pl(S.logs.length,'registro','registros')}, ${pl(S.films.length,'filme','filmes')} e ${pl(S.games.length,'jogo','jogos')} deste aparelho.${LK?' Ele deixa de sincronizar, e os outros aparelhos continuam com tudo.':''} Faça um backup antes, se ainda não fez.</p><p class="mut" style="margin-top:12px">Para apagar, são três confirmações seguidas.</p>`,f:`<div class="btns"><button class="btn" ${a('backup')}>Fazer backup</button><button class="btn d" ${a('apvai')}>Continuar</button></div>`});
function sApaga(){const p=AP,cab=`<p class="mut sm" style="margin-bottom:6px">Confirmação ${p.n} de 3</p>`;let b='',t='';
 if(p.n===1){t='Monte a imagem';b=`<p style="margin-bottom:14px">Arraste a peça até o espaço vazio.</p><svg id="pz" class="pz" viewBox="0 0 320 200"><defs><clipPath id="pzc"><path d="${PECA}" transform="translate(${p.hx} ${p.hy})"/></clipPath></defs>${CENA}<path d="${PECA}" transform="translate(${p.hx} ${p.hy})" fill="#0b1420b8" stroke="#fff" stroke-width="1.5"/><g id="pzp" tabindex="0" role="button" aria-label="Peça. Arraste ou use as setas do teclado" transform="translate(${p.x-p.hx} ${p.y-p.hy})"><g clip-path="url(#pzc)">${CENA}</g><path d="${PECA}" transform="translate(${p.hx} ${p.hy})" fill="transparent" stroke="${p.ok?'#ffd35c':'#fff'}" stroke-width="2.5"/></g></svg>`}
 if(p.n===2){t='Escolha as imagens';b=`<p style="margin-bottom:14px">Toque nas 3 imagens de <b>${p.g}</b>.</p><div class="ft">${p.L.map(([e],i)=>`<button class="${p.sel.includes(i)?'on':''}" style="background:${p.c[i]}" aria-pressed="${p.sel.includes(i)}" aria-label="Imagem ${i+1}: ${e}" ${a('apfoto',i)}>${e}</button>`).join('')}</div>`}
 if(p.n===3){t='Desvire a imagem';b=`<p style="margin-bottom:14px">Arraste o botão até a imagem ficar em pé.</p><div class="gi"><svg id="gi" viewBox="60 0 200 200" style="transform:rotate(${p.ang}deg)" aria-hidden="true">${CENA}</svg></div><input type="range" min="0" max="360" value="${p.ang}" data-i="apang" aria-label="Girar a imagem">`}
 return{bk:'wipe',t,b:cab+b+`<p id="apok" class="apok" role="status">${p.ok&&p.n!==2?'✓ Certo':''}</p>`,f:`<div class="btns"><button class="btn" ${a('close')}>Cancelar</button><button class="btn d" id="apb" ${a('apvai')} ${p.ok?'':'disabled'}>${p.n===3?'Apagar tudo':'Continuar'}</button></div>`}}
const apOk=v=>{AP.ok=v;$('#apb').disabled=!v;if(AP.n!==2)$('#apok').textContent=v?'✓ Certo':''};
// peça do quebra-cabeça: arrastar com o dedo ou o mouse, ou mover pelas setas
let pg=null;
function moverPeca(x,y,solta){const p=AP;p.x=Math.max(0,Math.min(268,x));p.y=Math.max(0,Math.min(148,y));const perto=Math.hypot(p.x-p.hx,p.y-p.hy)<9;if(perto&&solta){p.x=p.hx;p.y=p.hy}
 $('#pzp').setAttribute('transform',`translate(${p.x-p.hx} ${p.y-p.hy})`);$('#pzp').lastElementChild.setAttribute('stroke',perto&&solta?'#ffd35c':'#fff');apOk(perto&&solta)}
document.addEventListener('pointerdown',e=>{const g=e.target.closest?.('#pzp');if(!g||sheet!==sApaga)return;e.preventDefault();const k=320/$('#pz').getBoundingClientRect().width;pg={id:e.pointerId,k,x:AP.x-e.clientX*k,y:AP.y-e.clientY*k};g.setPointerCapture?.(e.pointerId)});
document.addEventListener('pointermove',e=>{if(pg&&e.pointerId===pg.id&&$('#pzp'))moverPeca(e.clientX*pg.k+pg.x,e.clientY*pg.k+pg.y,false)});
for(const ev of['pointerup','pointercancel'])document.addEventListener(ev,e=>{if(!pg||e.pointerId!==pg.id)return;pg=null;if($('#pzp'))moverPeca(AP.x,AP.y,true)});
document.addEventListener('keydown',e=>{const d={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.key];if(d&&e.target.id==='pzp'){e.preventDefault();moverPeca(AP.x+d[0],AP.y+d[1],true)}});
const apA={
 wipe:()=>{AP=null;open_(sWipe)},
 apfoto:v=>{const p=AP,i=+v;p.sel=p.sel.includes(i)?p.sel.filter(x=>x!==i):p.sel.length<3?[...p.sel,i]:p.sel;p.ok=p.sel.length===3;redraw()},
 apvai:()=>{if(!AP){novoAp(1);return open_(sApaga)}if(!AP.ok)return;
  if(AP.n===2&&!AP.sel.every(i=>AP.L[i][1])){novoAp(2);redraw();return toast('Não eram essas. Tente de novo.')}
  if(AP.n<3){novoAp(AP.n+1);return drawSheet(true)}
  AP=null;snap();unlink();S=seed();save();close_(()=>{if(tab!=='home')go('home');else render();toast('Tudo apagado.',true)})}};
const apAng=v=>{AP.ang=+v;$('#gi').style.transform=`rotate(${AP.ang}deg)`;apOk(AP.ang<=8||AP.ang>=352)};
