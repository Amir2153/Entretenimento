/* ---------- catálogo de jogos (jogos.json: nome, ano, jogadores, duração e idade; só abre quando precisa) ---------- */
let JG=null,jgP=null;
const jgLoad=()=>jgP??=fetch('jogos.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(L=>JG=L.map(([title,year,pmin,pmax,tmin,tmax,age])=>({title,year,pmin,pmax,tmin,tmax,age,n:norm(title)}))).catch(e=>{jgP=null;throw e});
const PTG={'Lost Ruins of Arnak':'arnak|ruinas perdidas de arnak|as ruinas perdidas de arnak','The Lord of the Rings: Duel for Middle-earth':'o senhor dos aneis duelo pela terra media|senhor dos aneis duel|o senhor dos aneis duel|senhor dos aneis duelo','War of the Ring: Second Edition':'guerra do anel|a guerra do anel','Taco Cat Goat Cheese Pizza':'taco gato cabra queijo pizza|gato taco queijo pizza','Who Did It?':'quem foi','Kariba':'cariba','Star Wars: Rebellion':'star wars rebeliao','Dune: Imperium':'duna imperium','Catan':'colonizadores de catan|os colonizadores de catan','Codenames':'codinomes','Pandemic':'pandemia','Clue':'detetive','Pictionary':'imagem e acao','Scrabble':'palavras cruzadas','The Game of Life':'jogo da vida','Guess Who?':'cara a cara','Battleship':'batalha naval','Forbidden Island':'ilha proibida','Forbidden Desert':'deserto proibido','Chess':'xadrez','Checkers':'damas|dama','Dominoes':'domino','Rummikub':'rummikub','Ticket to Ride':'ticket to ride','Chutes and Ladders':'cobras e escadas','Pick-Up Sticks':'pega varetas'};
const ptg=n=>Object.keys(PTG).find(k=>PTG[k].split('|').includes(norm(n)))||'';
const base=s=>s.replace(/\([^)]*\)/g,' ').split(/:| [–-] /)[0].replace(/\b(second|third|2nd|3rd|segunda|nova)\b.*$/i,'').trim()||s;
function jgFind(q,max=40){const n=norm(q),al=ptg(q),an=al&&norm(al);if(!JG||n.length<2)return[];const W=n.split(' '),R=[];
 JG.forEach((g,i)=>{if(!g.n)return;const s=g.n===n||g.n===an?4:g.n.startsWith(n+' ')||(an&&g.n.startsWith(an))?3:(' '+g.n+' ').includes(' '+n+' ')?2:W.every(w=>(' '+g.n).includes(' '+w))?1:0;if(s)R.push([g,s*1e6-i])});
 return R.sort((x,y)=>y[1]-x[1]).slice(0,max).map(x=>x[0])}
const faixa=(x,y,u='')=>x&&y&&x!==y?`${x} a ${y}${u}`:(y||x)?`${y||x}${u}`:'';
const jgMeta=g=>[g.year||'',faixa(g.pmin,g.pmax)&&faixa(g.pmin,g.pmax)+(Math.max(g.pmin||0,g.pmax||0)===1?' jogador':' jogadores'),faixa(g.tmin,g.tmax,' min'),g.age?g.age+'+ anos':''].filter(Boolean).join(' · ');
function poeDados(g,x,tudo){g.ver=x.title;for(const k of['year','pmin','pmax','tmin','tmax','age'])if(tudo||!g[k]){if(x[k])g[k]=x[k];else if(tudo)delete g[k]}if((tudo||!g.min)&&x.tmax)g.min=x.tmax}
const google=(q,img)=>'https://www.google.com/search?'+(img?'udm=2&':'')+'q='+encodeURIComponent(q);
const faltaG=g=>!g.sd&&(!g.min||!g.pmax);
let enrG=false;
async function completarJogos(){if(enrG)return;enrG=true;render();const ok=[],no=[];
 try{await jgLoad();for(const g of S.games.filter(faltaG)){const al=ptg(g.name),n=norm(g.name),E=JG.filter(x=>x.n===n||(al&&x.title===al));let x=E[0];
   if(!x&&navigator.onLine)try{const r=(await searchGames(g.name,AbortSignal.timeout(15000))).find(r=>norm(r.title)===n);x=r&&JG.find(y=>y.n===norm(r.orig));await new Promise(r=>setTimeout(r,300))}catch(e){}
   if(x){poeDados(g,x,false);delete g.np;ok.push(g.id)}else no.push(g.id)}
  if(ok.length)save()}catch(e){enrG=false;render();return toast('Não consegui abrir o catálogo de jogos. Verifique a internet.')}
 enrG=false;render();cpl={ok,no};open_(sCompl)}
let cpl=null;
function sCompl(){const L=(ids,t,s)=>ids.length?`<h3 style="margin:4px 0 8px">${t}</h3><div class="list" style="margin-bottom:18px">${ids.map(G).filter(Boolean).map(g=>`<button class="row" ${a('gvers',g.id)}>${gpo(g)}<span class="g"><b>${esc(g.name)}</b><span class="mut sm">${esc(s(g))}</span></span><span class="link">${g.ver?'Trocar versão':'Procurar'}</span></button>`).join('')}</div>`:'';
 return{t:'Dados dos jogos',b:(cpl.ok.length?'<p class="mut" style="margin-bottom:14px">Confira se a versão é a que vocês têm.</p>':'')+L(cpl.ok,pl(cpl.ok.length,'jogo completado','jogos completados'),g=>g.ver+' · '+jgMeta(g))+L(cpl.no,'Não encontrei',()=>'Toque para procurar com outro nome')+(cpl.ok.length||cpl.no.length?'':empty('Nenhum jogo com dados incompletos.')),f:`<button class="btn p w" ${a('close')}>Pronto</button>`}}
/* escolher a versão */
let vq='';
function sVers(){const g=G(gid);return{bk:'gedit',t:'Qual é a sua versão?',b:`<input type="search" data-i="vq" aria-label="Pesquisar versões" placeholder="Nome do jogo" value="${esc(vq)}" style="margin-bottom:12px"><div id="vr">${resVers()}</div>`}}
function resVers(){const g=G(gid);if(!JG)return empty('Abrindo o catálogo…');const L=jgFind(vq);
 return(L.length?`<div class="list">${L.map(x=>`<button class="row" ${a('gver',JG.indexOf(x))}><span class="g"><b>${esc(x.title)}</b><span class="mut sm">${esc(jgMeta(x))||'sem detalhes'}</span></span>${g.ver===x.title&&g.year===x.year?svg0('check'):svg0('next')}</button>`).join('')}</div>`:empty('Nada com esse nome. Tente o nome em inglês.'))+`<div class="btns one" style="margin-top:14px">${ext(google(vq+' board game versions editions'),'Ver as versões no Google')}<button class="btn" ${a('gedit',g.id)}>Preencher à mão</button></div>`}
const abreVers=async id=>{gid=id;const g=G(id);vq=base(ptg(g.name)||g.ver||g.name);open_(sVers);try{await jgLoad()}catch(e){toast('Não consegui abrir o catálogo de jogos.')}const e=$('#vr');if(e)e.innerHTML=resVers()};
/* cadastro do jogo */
const campo=(k,lab,v,t='number')=>`<div class="f"><label for="g_${k}">${lab}</label><input type="${t==='number'?'number':'text'}" ${t==='number'?'inputmode="numeric" min="0"':''} id="g_${k}" data-i="gf" data-k="${k}" value="${esc(v||'')}"></div>`;
function sGEdit(){const g=G(gid);if(!g)return{t:'Jogo',b:''};return{bk:'game1',t:'Editar cadastro',b:`<div style="display:flex;gap:16px;align-items:center;margin-bottom:18px">${gpo(g,'l')}<div class="btns one" style="flex:1"><button class="btn" ${a('fotog')}>${g.foto?'Trocar a foto':'Pôr foto da caixa'}</button>${g.foto?`<button class="btn" ${a('tirafoto','g')}>Tirar a foto</button>`:ext(google(g.name+' '+(g.ver||'')+' caixa jogo',1),'Ver capas no Google','btn')}</div></div>
 <button class="row card" style="margin-bottom:18px" ${a('gvers',g.id)}><span class="g"><b>Versão</b><span class="mut sm">${g.ver?esc(g.ver+(g.year?', '+g.year:'')):'Toque para procurar e completar os dados'}</span></span>${svg0('next')}</button>
 ${campo('name','Nome',g.name,'text')}<div class="duas">${campo('pmin','Jogadores, de',g.pmin)}${campo('pmax','até',g.pmax)}${campo('year','Ano',g.year)}${campo('age','Idade mínima',g.age)}</div>
 <div class="f"><div class="lb">Duração normal da partida</div>${step('gmin',g.min?hm(g.min):'não sei','duração',1)}${g.tmax?`<p class="mut sm" style="margin-top:6px">Na caixa: ${faixa(g.tmin,g.tmax,' min')}</p>`:''}</div>
 ${campo('ver','Nome da versão',g.ver,'text')}<button class="row card" style="margin-bottom:18px" role="switch" aria-checked="${!g.off}" ${a('goff',g.id)}><b style="flex:1">Participa do rodízio</b><span class="sw"></span></button><button class="btn d w" ${a('delgame',g.id)}>Excluir jogo</button>`,f:`<button class="btn p w" ${a('game1')}>Pronto</button>`}}

/* ---------- resultado da partida: pódio e pontos ---------- */
const lugares=l=>{let p=0;return(l.res||[]).map((r,i,R)=>{if(!(i&&r.n!=null&&R[i-1].n!=null&&r.n===R[i-1].n))p=i+1;return{...r,l:p}})}; // pontos iguais: empate
const venceu=l=>l.coop?l.coop==='v'?l.people.filter(p=>p!=='visit'):[]:lugares(l).filter(r=>r.l===1).map(r=>r.p);
const rnome=id=>/^visit/.test(id)?'Visitante'+(id.length>5?' '+id.slice(5):''):pname(id);
const rcor=id=>pcol(/^visit/.test(id)?'visit':id);
const jogaram=d=>[...d.people.filter(p=>p!=='visit'),...(d.people.includes('visit')?[...Array(Math.min(12,d.visit||1))].map((_,i)=>'visit'+(i?i+1:'')):[])];
const limpaRes=d=>{if(d.res){const J=jogaram(d);d.res=d.res.filter(r=>J.includes(r.p))}};
const placar=l=>l.coop?(l.coop==='v'?'🏆 Todos venceram':'Não venceram desta vez'):l.res?.length?lugares(l).map(r=>`${r.l}º ${rnome(r.p)}${r.n!=null?` (${r.n})`:''}`).join(', '):'';
function podio(L,edit){const s=(r,i)=>r?`<${edit?`button ${a('resx',r.p)} aria-label="Tirar ${esc(rnome(r.p))} do pódio"`:'div'} class="pd p${i}"><span class="nm">${pawn(rcor(r.p))}<b class="cl">${esc(rnome(r.p))}</b></span><i>${r.l}º${r.n!=null?`<small>${r.n} pts</small>`:''}</i></${edit?'button':'div'}>`:`<div class="pd p${i} vz"><i>${i}º</i></div>`;return`<div class="podio">${s(L[1],2)}${s(L[0],1)}${s(L[2],3)}</div>`}
function resBox(d){limpaRes(d);const J=jogaram(d),R=lugares(d),fal=J.filter(p=>!R.some(r=>r.p===p));if(J.length<1)return'';
 return`<div class="f"><div class="lb">Resultado <span class="mut sm">(opcional)</span></div><div class="chips" style="margin-bottom:12px">${chip(!d.coop,'coop','','Cada um por si')}${chip(d.coop==='v','coop','v','Todos juntos: vencemos')}${chip(d.coop==='p','coop','p','Todos juntos: perdemos')}</div>${d.coop?'':`<div class="card">${podio(R,1)}${fal.length?`<p style="margin:14px 0 8px"><b>Quem ficou em ${R.length+1}º lugar?</b></p><div class="chips">${fal.map(p=>chip(false,'resp',p,pawn(rcor(p))+esc(rnome(p)))).join('')}</div>`:''}
 ${R.length?`<div class="pts">${R.map(r=>`<label><span>${r.l}º</span>${pawn(rcor(r.p))}<b>${esc(rnome(r.p))}</b><input type="number" inputmode="numeric" data-i="pt" data-k="${esc(r.p)}" value="${r.n??''}" placeholder="pontos" aria-label="Pontos de ${esc(rnome(r.p))}"></label>`).join('')}</div><p class="mut sm" style="margin-top:8px">Pontos são opcionais. Pontuação igual conta como empate. Toque no pódio para tirar alguém.</p>`:''}</div>`}</div>`}
function vitorias(L){const m=new Map();for(const l of L)for(const p of new Set(venceu(l).filter(p=>!/^visit/.test(p))))m.set(p,(m.get(p)||0)+1);return[...m].map(([id,v])=>({id,n:pname(id),ic:pawn(pcol(id)),v})).sort((x,y)=>y.v-x.v)}
/* ---------- página do jogo ---------- */
function sGame(){const g=G(gid);if(!g)return{t:'Jogo',b:''};const L=S.logs.filter(l=>l.gameId===g.id).sort((x,y)=>x.date<y.date?1:x.date>y.date?-1:(y.at||0)-(x.at||0)),V=vitorias(L),top=V.filter(v=>v.v===V[0].v),rec=L.flatMap(l=>(l.res||[]).filter(r=>r.n!=null).map(r=>({...r,d:l.date}))).sort((x,y)=>y.n-x.n)[0],com=L.filter(l=>l.res?.length||l.coop).length;
 return{full:1,t:esc(g.name),b:`<div style="display:flex;gap:16px;align-items:center;margin-bottom:16px">${gpo(g,'l')}<div style="min-width:0"><p class="mut sm">${g.ver&&norm(g.ver)!==norm(g.name)?`<b style="color:var(--ink)">${esc(g.ver)}</b><br>`:''}${esc(jgMeta({...g,tmin:0,tmax:g.min||g.tmax}))||'Sem dados ainda'}</p><button class="btn" style="margin-top:10px" ${a('gedit',g.id)}>Editar cadastro</button></div></div>
 ${V.length?`<div class="venc"><span class="tf">🏆</span><span><span class="k">${top.length>1?'Empate na liderança':'Grande vencedor'}</span><b>${esc(top.map(v=>v.n).join(' e '))}</b><span class="k">${pl(V[0].v,'vitória','vitórias')} em ${pl(com,'partida','partidas')} com resultado</span></span></div>`:''}
 <div class="kpi" style="grid-template-columns:repeat(3,1fr)">${tile(L.length,L.length===1?'partida':'partidas')}${tile(hm(sum(L,l=>l.min)),'jogando')}${rec?tile(rec.n,`recorde, ${esc(rnome(rec.p))}`):tile(L[0]?fd(L[0].date):'–','última vez')}</div>
 ${V.length?`<h3 style="margin:18px 0 10px">Quem ganhou mais</h3><div class="card" style="margin-bottom:18px">${bars(V,v=>pl(v,'vitória','vitórias'))}</div>`:''}
 <h3 style="margin:18px 0 8px">Partidas</h3>${L.length?`<div class="list" style="margin-bottom:18px">${L.map(l=>`<button class="row" ${a('logde',l.id)}><span class="g"><b>${esc(cap(quando(l.date)))}</b><span class="mut sm">${[hm(l.min),quem(l)].filter(Boolean).map(esc).join(' · ')}</span>${placar(l)?`<span class="sm" style="display:block">${esc(placar(l))}</span>`:''}</span>${placar(l)?svg0('next'):'<span class="link">Pôr resultado</span>'}</button>`).join('')}</div>`:empty('Ainda não jogado.')}
 <div class="btns" style="margin-bottom:10px">${ext(videoJogo(g),'Ver vídeo no YouTube','btn')}${ext(google(g.name+' jogo de tabuleiro'),'Pesquisar no Google','btn')}</div><button class="btn w" ${a('skip',g.id)}>Passar para o fim do rodízio</button>`,f:`<button class="btn a w" ${a('played',g.id)}>Jogamos</button>`}}

/* ---------- painéis: lista dos registros atrás de cada número ---------- */
let RG=null,volta=null;
const TODOS=['filme','jogo','video','passeio','outro'];
const regsDe=()=>{const L=S.logs.filter(l=>inR(l,RG.a,RG.b)&&RG.k.includes(kindOf(l))&&(!RG.f||l.type===RG.f)&&(!RG.tela||T(l.type).tela));return L.sort((x,y)=>x.date<y.date?1:x.date>y.date?-1:(y.at||0)-(x.at||0))};
function sRegs(){const L=regsDe();return{full:1,t:RG.t,b:`<p class="mut" style="margin-bottom:12px">${esc(RG.lab)}: ${pl(L.length,'registro','registros')}, ${hm(sum(L,l=>l.min))}. Toque para corrigir.</p>${L.length?`<div class="list">${L.map(l=>{const f=F(l.filmId);return logRow(l).replace('data-a="log"','data-a="logde"')}).join('')}</div>`:empty('Nada neste período.')}`}}

/* ---------- filme precisa de capa ---------- */
const temCapa=f=>!!(f&&(f.foto||src(f.poster)));
let NF=null; // filme esperando a capa
function sCapa(){const x=NF.x;return{t:'Falta a capa',b:`<p style="margin-bottom:14px"><b>${esc(x.title)}</b>${x.year?` (${x.year})`:''} não tem capa na internet que o app consiga usar. Para guardar o filme, escolha uma imagem do celular.</p><div class="btns one"><button class="btn p" ${a('nfcapa')}>Escolher imagem</button>${ext(google(`${x.title} ${x.year||''} poster filme`,1),'Procurar a capa no Google')}</div><p class="mut sm" style="margin-top:12px">No Google, segure o dedo na imagem, baixe e volte aqui.</p>`}}
let acErro=false;
async function acharCapa(x){acErro=false; // tenta a internet antes de pedir a imagem
 if(temCapa(x)||!navigator.onLine)return x;try{const sig=AbortSignal.timeout(20000),n=norm(x.title);let r=x;
  if(!x.en||x.imdb){const R=await searchFilms(x.imdb||x.title,sig),c=x.imdb?R:R.filter(y=>(norm(y.title)===n||norm(y.orig)===n)&&(!x.year||!y.year||Math.abs(x.year-y.year)<=1));if(c[0]){const d=await detail(c[0],sig);r={...x,poster:x.poster||d.poster,src:x.src||d.src,imdb:x.imdb||d.imdb||'',year:x.year||d.year,min:x.min||d.min,en:d.en||x.en,genres:x.genres?.length?x.genres:d.genres}}}
  if(!temCapa(r)&&r.en)await addPosters([r],sig);return r}catch(e){acErro=true;return x}}
const semCapa=()=>S.films.filter(f=>!temCapa(f));
function sSem(){const L=semCapa();return{t:'Filmes sem capa',b:L.length?`<p class="mut" style="margin-bottom:12px">Não achei a capa destes na internet. Toque para escolher uma imagem do celular.</p><div class="list">${L.map(f=>`<div class="row">${poster(f)}<span class="g"><b>${esc(f.title)}</b><span class="mut sm">${f.year||''}</span>${ext(google(`${f.title} ${f.year||''} poster filme`,1),'Procurar no Google','link sm2')}</span><button class="btn" ${a('capade',f.id)}>Pôr capa</button></div>`).join('')}</div>`:empty('Todos os filmes têm capa.')}}
let buscaC=false;
// filmes já procurados sem sucesso: anotação só deste aparelho, tenta de novo depois de 7 dias
const NCK='entretenimento.semcapa',ncL=()=>{try{return JSON.parse(localStorage[NCK]||'{}')}catch(e){return{}}},ncP=(id,on)=>{const o=ncL();if(on)o[id]=today();else delete o[id];try{localStorage[NCK]=JSON.stringify(o)}catch(e){}};
async function buscarCapas(manual){const nc=ncL(),L=semCapa().filter(f=>manual||!(nc[f.id]>addD(today(),-7)));if(buscaC||!L.length||!navigator.onLine)return;buscaC=true;let n=0,fail=0;if(manual&&!sheet)render();
 for(const{id}of L){const f=F(id);if(!f||temCapa(f))continue;const r=await acharCapa({...f});const g=F(id);if(!g)continue;if(temCapa(r)){for(const k of['poster','src','imdb','year','min','en'])if(!g[k]&&r[k])g[k]=r[k];if(!g.genres.length)g.genres=r.genres||[];delete g.np;ncP(id);n++;fail=0;save()}else{if(!acErro)ncP(id,1);if(++fail>=8)break}await new Promise(r=>setTimeout(r,400))}
 buscaC=false;if(n)capaSoon();if(!sheet)render();if(manual){if(semCapa().length)open_(sSem);else toast('Todos os filmes têm capa.')}}
/* importar CSV: só entra filme com capa */
async function importarFilmes(it,cat){const falta=[];let n=0,ja=0,k=0,er=0;const total=it.filter(x=>!temCapa(x)).length;snap();
 for(let x of it){if(!I)return;const ex=S.films.find(f=>same(f,x));if(!temCapa(x)&&!temCapa(ex)){I.prog=`Procurando capas: ${++k} de ${total}`;const e=$('#prog');if(e)e.textContent=I.prog;if(er<3){x=await acharCapa(x);er=acErro?er+1:0;await new Promise(r=>setTimeout(r,250))}}
  if(!temCapa(x)&&!ex){falta.push(x);continue}const c=S.cats.find(c=>x.cat&&norm(c.name)===norm(x.cat));if(addFilm(x,c?c.id:cat)[1])n++;else ja++}
 save();return{n,ja,falta,er:er>=3}}
function sFalta(){return{t:'Falta a capa de alguns',b:`<p class="mut" style="margin-bottom:12px">Estes filmes ainda não entraram. Escolha uma imagem do celular para cada um.</p>${NF.er?`<p class="mut" style="margin-bottom:12px">A busca na internet falhou agora. Você pode tentar de novo.</p>`:''}<button class="btn w" style="margin-bottom:14px" ${a('faltabusca')}>${NF.on?'Procurando…':'Procurar as capas de novo'}</button><div class="list">${NF.falta.map((x,i)=>`<div class="row"><span class="g"><b>${esc(x.title)}</b><span class="mut sm">${x.year||''}</span>${ext(google(`${x.title} ${x.year||''} poster filme`,1),'Procurar no Google','link sm2')}</span><button class="btn" ${a('faltacapa',i)}>Pôr capa</button></div>`).join('')}</div>`,f:`<button class="btn p w" ${a('close')}>Pronto</button>`}}

const jgA={
 completar:()=>completarJogos(),gvers:v=>abreVers(v),gver:v=>{const g=G(gid),x=JG[+v];snap();poeDados(g,x,true);delete g.sd;delete g.np;save();open_(sGEdit);toast(`Versão: ${x.title}${x.year?', '+x.year:''}. Confira se a capa é a da sua caixa.`,true)},
 gedit:v=>{if(v)gid=v;open_(sGEdit)},game1:()=>{const g=G(gid);if(g&&g.min&&!g.pmax)g.sd=1;save();open_(sGame)},
 trocaj:d=>{const q=rot(),p=gamePlan(60).find(x=>x.date===d);if(q.length<2)return toast('Cadastre outro jogo para poder trocar.');const n=q[(q.indexOf(p.g)+1)%q.length];S.plan[d]=n.id;for(const k in S.plan)if(k<today())delete S.plan[k];save();render()},
 coop:v=>{if(v){D.coop=v;delete D.res}else delete D.coop;redraw()},resp:v=>{(D.res??=[]).push({p:v,n:null});redraw()},resx:v=>{D.res=D.res.filter(r=>r.p!==v);redraw()},
 regs:v=>{const[k,f]=v.split('/'),[x,y,lab]=range(),geral=k==='tudo'||k==='tela';RG={a:x,b:y,lab,k:geral?TODOS:k.split(','),f:f||'',tela:k==='tela',t:{filme:'Filmes assistidos',jogo:'Partidas',video:'Videogame',tudo:'Todas as atividades',tela:'Tempo de tela'}[k]||'Passeios e atividades'};open_(sRegs)},
 logde:v=>{const de=sheet;A.log(v);volta=de;redraw()},voltar:()=>{const v=volta;volta=null;open_(v||sRegs)},guardaf:()=>{D.fm=!fmOn(D);redraw()},
 semcapa:()=>open_(sSem),buscacapa:()=>buscarCapas(true),capade:v=>tirarFoto(()=>F(v)),
 nfcapa:()=>tirarFoto(()=>NF?.x,()=>{const n=NF;NF=null;n.ok(n.x)}),faltacapa:v=>{const x=NF.falta[+v];tirarFoto(()=>x,()=>{addFilm(x,NF.cat);save();NF.falta=NF.falta.filter(y=>y!==x);if(NF.falta.length)redraw();else close_(()=>toast('Todos os filmes entraram.'))})},
 faltabusca:async()=>{if(NF.on)return;const N=NF;N.on=1;redraw();const L=N.falta;I={};const R=await importarFilmes(L,N.cat);I=null;N.on=0;if(!R||NF!==N||sheet!==sFalta)return;N.falta=R.falta;N.er=R.er;if(R.falta.length){redraw();toast(R.n?pl(R.n,'filme entrou','filmes entraram')+'.':'Não achei mais nenhuma capa.')}else close_(()=>toast('Todos os filmes entraram.'))},
 lado:v=>{U.lado=v;if(v==='meus')U.seed=null;if(v==='fora'&&U.mode==='own')U.mode='top';if(v==='meus'){U.mode='own';U.st=''}render()},meusf:v=>{U.meus=v;U.st='';render()}};
