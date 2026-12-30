/* ---------- capas guardadas no aparelho ---------- */
const CC='capas-1';let capaRun=false,capaN=null;
const capaUrls=()=>[...new Set([...S.films.map(f=>src(f.poster)),...S.games.map(g=>src(g.poster))].filter(Boolean))];
async function contaCapas(){if(!('caches'in window))return;try{const c=await caches.open(CC),h=new Set((await c.keys()).map(r=>r.url)),u=capaUrls();capaN=[u.filter(x=>h.has(new URL(x).href)).length,u.length]}catch(e){}}
async function baixarCapas(manual){
 if(capaRun||!('caches'in window)||!navigator.onLine||(!manual&&navigator.connection?.saveData))return;capaRun=true;let fail=0;
 try{const c=await caches.open(CC),h=new Set((await c.keys()).map(r=>r.url));
  for(const u of capaUrls()){if(h.has(new URL(u).href))continue;
   try{const r=await fetch(u,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});if(r.ok){await c.put(u,r);fail=0}else if(r.status===429)break;else fail++}catch(e){fail++}
   if(fail>=4)break;await new Promise(r=>setTimeout(r,250))}}catch(e){}
 await contaCapas();capaRun=false;const e=$('#capn');if(e)e.textContent=capaTxt()}
const capaTxt=()=>capaRun?'Baixando…':capaN?`${capaN[0]} de ${capaN[1]} guardadas para ver sem internet`:'';
let capT=0;const capaSoon=()=>{clearTimeout(capT);capT=setTimeout(()=>baixarCapas(),5000)};
// foto da caixa ou do cartaz, reduzida para caber no aparelho
function tirarFoto(o,cb){pickFile(async f=>{try{const b=await createImageBitmap(f),k=Math.min(1,320/b.width,480/b.height),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);
 const x=o();if(!x)return;const u=c.toDataURL('image/jpeg',.74);if(cb){x.foto=u;return cb()}snap();x.foto=u;if(save()){redraw();toast('Capa trocada.',true)}}catch(e){toast('Não consegui abrir essa foto.')}},'image/*')}
/* capas de jogos: nome em português → artigo da Wikipédia em inglês */
const GW={'Lost Ruins of Arnak':'arnak|ruinas perdidas de arnak|as ruinas perdidas de arnak|lost ruins of arnak','Dune: Imperium':'dune imperium|duna imperium','Star Wars: Rebellion (board game)':'star wars rebellion|star wars rebeliao','War of the Ring (board game)':'war of the ring|guerra do anel|a guerra do anel','The Lord of the Rings: Duel for Middle-earth':'o senhor dos aneis duelo pela terra media|senhor dos aneis duel|senhor dos aneis duelo','Carcassonne (board game)':'carcassonne','Carson City (board game)':'carson city','Taco Cat Goat Cheese Pizza':'taco gato cabra queijo pizza','Catan':'catan|colonizadores de catan','Ticket to Ride (board game)':'ticket to ride','Azul (board game)':'azul','Dixit (card game)':'dixit','Pandemic (board game)':'pandemic|pandemia','7 Wonders (board game)':'7 wonders','Splendor (game)':'splendor','Wingspan (board game)':'wingspan','Codenames (board game)':'codenames|codinomes','Uno (card game)':'uno','Cluedo':'detetive','Pictionary':'imagem e acao','Jenga':'jenga','Terraforming Mars (board game)':'terraforming mars','Gloomhaven':'gloomhaven','Root (board game)':'root','Kingdomino':'kingdomino','King of Tokyo':'king of tokyo','Coup (game)':'coup','Munchkin (card game)':'munchkin','Dobble':'dobble','Exploding Kittens':'exploding kittens','Scrabble':'scrabble|palavras cruzadas','Halli Galli':'halli galli','Love Letter (card game)':'love letter','Santorini (game)':'santorini','Agricola (board game)':'agricola','Puerto Rico (board game)':'puerto rico'};
const gwOf=n=>ptg(n)&&ptg(n)in GW?ptg(n):Object.keys(GW).find(k=>GW[k].split('|').includes(norm(n)))||'';
let gfill=false;
async function fillGames(){
 const L=S.games.filter(g=>!g.poster&&!g.foto&&!g.np).slice(0,12);if(gfill||!L.length||!navigator.onLine)return;gfill=true;let ch=false;
 try{const T={};for(const g of L){let t=g.en||gwOf(g.name);
   if(!t){const r=(await searchGames(g.name,AbortSignal.timeout(20000))).find(x=>norm(x.title)===norm(g.name)||norm(x.orig)===norm(g.name));t=r?.en||'';await new Promise(r=>setTimeout(r,300))}T[g.id]=t}
  const m=await wikiThumbs([...new Set(Object.values(T).filter(Boolean))],AbortSignal.timeout(20000),true);
  for(const id in T){const g=G(id);if(!g)continue;if(m[T[id]])g.poster=m[T[id]];else g.np=1;ch=true}}catch(e){}
 if(ch){save();if(!sheet)render();capaSoon()}setTimeout(()=>{gfill=false;if(ch)fillGames()},20000)}
const buscaJogos=async(q,sig)=>{const[c,w]=await Promise.allSettled([jgLoad().then(()=>jgFind(q,15)),searchGames(q,sig)]);if(c.status==='rejected'&&w.status==='rejected')throw w.reason;const L=c.value||[],seen=new Set(L.map(x=>x.n));return[...L,...(w.value||[]).filter(x=>!seen.has(norm(x.title))&&!seen.has(norm(x.orig)))].slice(0,25).map(x=>({...x,min:x.min||x.tmax||0}))};
const gpo=(g,k='')=>g.foto||g.poster?poster({title:g.name,poster:g.poster,foto:g.foto},k):k==='l'||k==='g'?`<span class="po ${k==='l'?'l':''} dado" aria-hidden="true">🎲</span>`:'<span class="em">🎲</span>';

/* ---------- tudo o que dá para fazer: filmes, jogos, passeios, esportes ---------- */
const lastFilm=f=>S.logs.reduce((m,l)=>l.filmId===f.id&&l.date>m?l.date:m,'');
const IDEIAS={parque:['Piquenique','Praça do bairro','Trilha leve','Zoológico','Jardim botânico','Praia','Museu','Acampamento','Fazendinha','Cachoeira'],esporte:['Futebol','Bicicleta','Caminhada','Natação','Vôlei','Basquete','Pingue-pongue','Pega-pega','Queimada','Patins']};
const tiposP=()=>[['','✨ Tudo'],['filme','🍿 Filme'],['jogo','🎲 Jogo'],...types().filter(t=>!['filme','jogo'].includes(t.kind)).map(t=>[t.id,t.icon+' '+t.name])];
const itF=f=>({key:'f:'+f.id,k:'filme',title:f.title,min:f.min,year:f.year,last:lastFilm(f),visto:C(f.cat).kind==='visto',th:thOf(f),f});
const itG=g=>({key:'g:'+g.id,k:'jogo',title:g.name,min:g.min,last:lastPlay(g),th:[],g});
const itT=f=>({key:'t:'+f.imdb,k:'filme',novo:1,title:f.title,min:f.min,year:f.year,last:'',th:thOf(f),f});
const itE=f=>({key:'e:'+f.src,k:'filme',novo:1,title:f.title,min:f.min,year:f.year,last:'',th:thOf(f),f});
function itX(t,ideias){const m=new Map();for(const l of S.logs)if(l.type===t.id){const n=l.title||'',e=m.get(norm(n));if(!e||l.date>e.last)m.set(norm(n),{key:'x:'+t.id+':'+n,k:t.id,title:n||t.name,min:l.min,last:l.date,th:[],t})}
 if(!m.has('')&&!m.size)m.set('',{key:'x:'+t.id+':',k:t.id,title:t.name,min:0,last:'',th:[],t});
 if(ideias&&IDEIAS[t.id]){for(const n of IDEIAS[t.id])if(!m.has(norm(n)))m.set(norm(n),{key:'x:'+t.id+':'+n,k:t.id,title:n,min:0,last:'',ideia:1,th:[],t});if(!m.get('')?.last)m.delete('')}
 return[...m.values()]}
const outros=()=>types().filter(t=>!['filme','jogo'].includes(t.kind));
function itOf(key){const k=key[0],v=key.slice(2);if(k==='f'){const f=F(v);return f&&itF(f)}if(k==='g'){const g=G(v);return g&&!g.off&&itG(g)}if(k==='e'){const f=EX.find(f=>f.src===v);return f&&!S.films.some(x=>same(x,f))&&!inNao(f)&&itE(f)}if(k==='t'){const f=topOf().find(f=>f.imdb===v);return f&&!S.films.some(x=>same(x,f))&&!inNao(f)&&itT(f)}
 const i=v.indexOf(':'),t=T(v.slice(0,i));return itX(t,true).find(x=>x.key===key)||{key,k:t.id,title:v.slice(i+1)||t.name,min:0,last:'',th:[],t}}
/* sugestões: cada pedido traz as próximas, sem repetir até acabar */
const PO={};
// filmes de fora, trazidos da internet conforme os temas do que já foi visto; só com capa
let EX=[],exB=false,exP=0;
async function maisFora(then){if(exB||!navigator.onLine)return;exB=true;try{const W=seen(),w=profile(W),m=U.mode,pg=U.page,sd=U.seed,th=U.th;U.mode=exP%2&&W.length?'dif':W.length?'sim':'dif';U.seed=null;U.th=[];U.page=Math.floor(exP/3);const P1=sugQueries(W,w),sig=AbortSignal.timeout(30000);const q=S.set.tmdb?sugTM(P1,W,sig):sugWD(P1,sig);U.mode=m;U.page=pg;U.seed=sd;U.th=th;exP++;
  let R=(await q).filter(f=>f.year&&(!f.date||f.date<=today())&&!(f.min&&f.min<45)&&!S.films.some(x=>same(x,f))&&!inNao(f)&&!EX.some(x=>x.src===f.src)&&!TOP.some(t=>t[0]===f.imdb));await addPosters(R,sig);R=R.filter(temCapa);R=pickN(R.sort((a,b)=>(b.links||0)-(a.links||0)).slice(0,30),30);EX.push(...R);if(PO.fora)PO.fora.L.push(...R.map(f=>'e:'+f.src));then&&R.length&&then()}catch(e){}exB=false}
function pool(k){
 if(k==='meus')return pickN(S.films,S.films.length).map(f=>'f:'+f.id);
 if(k==='fora'){const W=seen(),w=profile(W);return[...topOf().filter(f=>f.lv<=S.set.sugIdade||S.set.sugIdade===2),...EX].filter(f=>!S.films.some(x=>same(x,f))&&!inNao(f)).map(f=>{const t=thOf(f);return[f,(t.length?t.reduce((s,n)=>s+(w[n]||0),0)/t.length:0)+Math.random()*.6]}).sort((x,y)=>y[1]-x[1]).map(([f])=>f.rank?'t:'+f.imdb:'e:'+f.src)}
 if(k==='jogo')return rot().map(g=>'g:'+g.id);
 if(k==='filme'){const W=seen(),w=profile(W),pt=t=>t.length?t.reduce((s,n)=>s+(w[n]||0),0)/t.length:0,sc=(f,b)=>[f,b+pt(thOf(f))+Math.random()*.5],has=new Set(W.map(f=>f.id));
  const own=S.films.filter(f=>!has.has(f.id)).map(f=>sc(f,0)).sort((x,y)=>y[1]-x[1]).map(x=>'f:'+x[0].id),top=topOf().filter(f=>f.lv<=S.set.sugIdade||S.set.sugIdade===2).filter(f=>!S.films.some(x=>same(x,f))&&!inNao(f)).map(f=>sc(f,(100-f.rank)/300)).sort((x,y)=>y[1]-x[1]).map(x=>'t:'+x[0].imdb),o=[];
  while(own.length||top.length){o.push(...own.splice(0,2),...top.splice(0,1))}return o}
 const t=T(k);return itX(t,true).map(x=>[x,x.last||'0',Math.random()]).sort((a,b)=>(a[0].ideia||0)-(b[0].ideia||0)?((a[2]<.5)-(b[2]<.5)):a[1]<b[1]?-1:1).map(x=>x[0].key)}
function prox(k,n,fora=[]){const vale=x=>{if(fora.includes(x))return false;const i=itOf(x);return i&&(k==='meus'||!(i.k==='filme'&&(i.visto||i.last)))},out=[];let p=PO[k]??={L:[],i:0},novo=0;
 while(out.length<n){if(p.i>=p.L.length){if(novo++)break;p.L=pool(k);p.i=0;if(!p.L.length)break}const x=p.L[p.i++];if(!out.includes(x)&&vale(x))out.push(x)}
 if(k==='fora'&&p.L.length-p.i<9)maisFora(()=>{if(tab==='home'&&!sheet&&HL==='fora'&&(HS.fora||[]).length<3)render()});
 return out}
function prox3(k){if(k==='filme'&&P.lado)k=P.lado;if(k)return prox(k,3);const o=outros().filter(t=>t.kind!=='video'),out=[...prox('filme',1),...prox('jogo',1)];if(o.length)out.push(...prox(o[Math.floor(Math.random()*o.length)].id,1));return out.length<3?[...out,...prox('filme',3).filter(x=>!out.includes(x))].slice(0,3):out}
async function capasTop(keys,then){const L=keys.map(itOf).filter(x=>x?.novo&&!(x.f.imdb in CAPAS)).map(x=>x.f);if(!L.length||!navigator.onLine)return;L.forEach(f=>CAPAS[f.imdb]='');
 try{const m=await wikiThumbs(L.map(f=>f.en),AbortSignal.timeout(20000));L.forEach(f=>{if(m[f.en])CAPAS[f.imdb]=m[f.en];else delete CAPAS[f.imdb]});then()}catch(e){L.forEach(f=>delete CAPAS[f.imdb])}}

const yt=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);
const trailer=f=>yt(`${f.title} ${f.year||''} trailer`.replace(/\s+/g,' '));
const videoJogo=g=>yt(g.name+' jogo de tabuleiro como jogar');
const ext=(u,t,c='btn w')=>`<a class="${c}" target="_blank" rel="noopener" href="${esc(u)}">${t}</a>`;
const itPo=(x,k='')=>x.f?poster(x.f,k):x.g?gpo(x.g,k):k?`<span class="po dado" aria-hidden="true">${esc(x.t.icon)}</span>`:`<span class="em">${esc(x.t.icon)}</span>`;
const ultima=x=>x.last?'última vez '+quando(x.last).replace(/^\S+, /,''):x.visto?'já assistido':x.k==='filme'?'ainda não visto':x.k==='jogo'?'ainda não jogado':x.ideia?'ideia nova':'ainda sem registro';
const tipoIt=x=>x.f?'Filme':x.g?'Jogo':x.t.name;
const verbo=x=>x.f?'Assistimos':x.g?'Jogamos':'Fizemos';

/* ---------- botão +: sugerir ou escolher ---------- */
let P={k:'',s:[],lado:'meus'};const L0=()=>({q:'',ord:'nome',gen:'',tema:'',dur:'',ult:'',n:40});let LF=L0();
const chipsP=act=>`<div class="chips scroll" style="margin-bottom:14px">${tiposP().map(([k,t])=>chip(P.k===k,act,k,esc(t))).join('')}</div>`;
const quandoP=()=>preDate&&preDate!==today()?`<p class="mut" style="margin-bottom:12px">Registro de ${esc(quando(preDate))}</p>`:'';
function sPick(){return{t:'O que vamos registrar?',b:`${quandoP()}<div class="duo"><button ${a('sugerir')}>${svg('spark')}<b>Sugerir</b><span>O app mostra 3 opções</span></button><button ${a('escolher')}>${svg('find')}<b>Escolher</b><span>Pesquisar na lista</span></button></div><h3 style="margin:4px 0 10px">Ou registre direto</h3><div class="pick">${types().map(t=>`<button ${a('type',t.id)}><span>${esc(t.icon)}</span>${esc(t.name)}</button>`).join('')}<button ${a('edtype','')}><span class="mut">+</span>Criar outro tipo</button></div>`}}
const itCard=x=>`<article>${itPo(x,'g')}<div class="bd2"><h3 class="cl">${esc(x.title)}</h3><span class="mut sm">${[tipoIt(x),x.year||'',x.min?hm(x.min):''].filter(Boolean).map(esc).join(' · ')}</span>${x.f?.cls?`<span class="cls ${x.f.lv>1||/R \(/.test(x.f.cls)?'hi':''}">${esc(x.f.cls)}</span>`:''}<span class="why cl">${x.novo?(x.f.rank?`Nº ${x.f.rank} do IMDb, fora da sua lista`:'Fora da sua lista'):esc(cap(ultima(x)))}</span>${x.f?ext(trailer(x.f),'Ver trailer','link sm2'):x.g?ext(videoJogo(x.g),'Ver vídeo','link sm2'):''}<div class="do two"><button ${a('usar',x.key)}>${verbo(x)}</button>${x.novo?`<button ${a('quero',x.key)}>Quero ver</button>`:x.f?`<button ${a('film',x.f.id)}>Detalhes</button>`:x.g?`<button ${a('game',x.g.id)}>Detalhes</button>`:''}</div></div></article>`;
function sSuger(){const L=P.s.map(itOf).filter(Boolean);return{t:'Sugestões',b:quandoP()+chipsP('sugk')+(P.k==='filme'?ladoBar(P.lado,'ladop'):'')+(L.length?`<div class="sg um">${L.map(itCard).join('')}</div>`:empty(P.k==='jogo'?'Nenhum jogo no rodízio.':'Nada para sugerir aqui.')),f:`<div class="btns"><button class="btn" ${a('escolher')}>Escolher</button><button class="btn p" ${a('sugmais')}>Sugerir mais 3</button></div>`}}
function maisTres(){P.s=prox3(P.k);if(sheet===sSuger)drawSheet(true);else open_(sSuger);const my=P.s;capasTop(my,()=>{if(P.s===my&&sheet===sSuger)redraw()})}
const DUR=[['','Qualquer duração'],['0-30','Até 30 min'],['31-60','31 min a 1h'],['61-90','1h a 1h30'],['91-120','1h30 a 2h'],['121-9999','Mais de 2h']];
const ULT=[['','Última vez: tanto faz'],['nunca','Nunca'],['30','No último mês'],['-30','Há mais de 1 mês'],['-180','Há mais de 6 meses'],['-365','Há mais de 1 ano']];
const ORD=[['nome','Por título'],['velho','Há mais tempo sem fazer'],['novo','Feito mais recente'],['curto','Mais curtos'],['longo','Mais longos']];
const sel=(k,O,lab)=>`<select data-i="lf" data-k="${k}" aria-label="${lab}" class="${LF[k]&&LF[k]!=='nome'?'on':''}">${O.map(([v,t])=>`<option value="${esc(v)}" ${LF[k]===v?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
function listaIt(){const q=norm(LF.q),h=today();let L=[];
 if(!P.k||P.k==='filme')L.push(...S.films.map(itF));if(!P.k||P.k==='jogo')L.push(...S.games.filter(g=>!g.off).map(itG));for(const t of outros())if(!P.k||P.k===t.id)L.push(...itX(t,P.k===t.id));
 const[d0,d1]=LF.dur?LF.dur.split('-').map(Number):[];
 L=L.filter(x=>(!q||norm(x.title).includes(q))&&(!LF.gen||x.th.includes(LF.gen))&&(!LF.tema||x.th.includes(LF.tema))&&(!LF.dur||(x.min&&x.min>=d0&&x.min<=d1))
  &&(!LF.ult||(LF.ult==='nunca'?!x.last&&!x.visto:x.last&&(+LF.ult>0?x.last>=addD(h,-LF.ult):x.last<addD(h,+LF.ult)))));
 const t=(x,y)=>x.title.localeCompare(y.title,'pt',{numeric:true}),o=LF.ord;
 return L.sort(o==='velho'?(x,y)=>x.last<y.last?-1:x.last>y.last?1:t(x,y):o==='novo'?(x,y)=>x.last>y.last?-1:x.last<y.last?1:t(x,y):o==='curto'?(x,y)=>(x.min||1e4)-(y.min||1e4)||t(x,y):o==='longo'?(x,y)=>y.min-x.min||t(x,y):t)}
function resLista(){const L=listaIt();return`<p class="mut sm" style="margin:0 0 8px">${pl(L.length,'opção','opções')}</p>${L.length?`<div class="list">${L.slice(0,LF.n).map(x=>`<button class="row" ${a('usar',x.key)}>${itPo(x)}<span class="g"><b class="cl">${esc(x.title)}</b><span class="mut sm">${[tipoIt(x),x.min?hm(x.min):'',ultima(x)].filter(Boolean).map(esc).join(' · ')}</span></span></button>`).join('')}</div>${L.length>LF.n?`<button class="btn w" style="margin-top:12px" ${a('lmais')}>Mostrar mais</button>`:''}`:empty('Nada com esses filtros.',`<button class="btn" ${a('llimpa')}>Limpar filtros</button>`)}`}
function sLista(){const th=t=>TH.filter(x=>!!x.t===t).map(x=>[x.n,x.n]),f=!P.k||P.k==='filme';return{t:'Escolher',b:`${quandoP()}<input type="search" data-i="lfq" aria-label="Pesquisar pelo nome" placeholder="Pesquisar pelo nome" value="${esc(LF.q)}" style="margin-bottom:12px">${chipsP('lk')}<div class="sels">${sel('ord',ORD,'Ordem')}${sel('ult',ULT,'Última vez')}${sel('dur',DUR,'Duração')}${f?sel('gen',[['','Qualquer gênero'],...th(false)],'Gênero')+sel('tema',[['','Qualquer tema'],...th(true)],'Tema'):''}</div><div id="pl">${resLista()}</div>`,f:`<button class="btn w" ${a('sugerir')}>Prefiro uma sugestão</button>`}}
const drawL=()=>{const e=$('#pl');if(e)e.innerHTML=resLista()};
async function usar(key){const x=itOf(key);if(!x)return;if(x.novo&&!temCapa(x.f)){x.f=await acharCapa(x.f);if(!temCapa(x.f)){NF={x:x.f,ok:y=>{D=newLog(tFilme(),{nf:y,filmId:'',title:y.title,min:y.min||0});open_(sLog)}};return open_(sCapa)}}
 if(x.f){D=newLog(tFilme(),x.novo?{nf:x.f,filmId:'',title:x.title,min:x.min||0}:{filmId:x.f.id,title:x.title,min:x.min||0})}
 else if(x.g)D=newLog(types().find(t=>t.kind==='jogo')?.id||'mesa',{gameId:x.g.id,title:x.title,min:x.min||60});
 else{const n=key.slice(2).slice(key.slice(2).indexOf(':')+1);D=newLog(x.t.id,{title:n,...(x.min?{min:x.min}:{})})}
 open_(sLog)}
const tFilme=()=>types().find(t=>t.kind==='filme'&&t.id!=='cinema')?.id||'casa';
let topKey='';
function sNovo(){const x=itOf(topKey);if(!x)return{t:'Filme',b:''};const f=x.f;return{t:esc(f.title),b:`<div style="display:flex;gap:16px;margin-bottom:20px">${poster(f,'l')}<div><p>${[f.year,f.min?hm(f.min):''].filter(Boolean).join(' · ')}</p><p class="mut sm" style="margin:6px 0">${esc(f.genres.join(', '))}</p>${f.cls?`<span class="cls ${f.lv>1?'hi':''}">${esc(f.cls)}</span>`:''}${f.rank?`<p class="mut sm" style="margin-top:8px">Nº ${f.rank} dos melhores do IMDb</p>`:''}</div></div><div class="btns one">${ext(trailer(f),'Ver trailer no YouTube')}${ext(imdbUrl(f),'Ver no IMDb')}<button class="btn" ${a('usar',x.key)}>Assistimos</button><button class="btn" ${a('naoq',x.key)}>Não sugerir mais</button></div>`,f:`<button class="btn a w" ${a('quero',x.key)}>Quero ver</button>`}}
/* ---------- sugestões no Início ---------- */
const HS={meus:null,fora:null};let HL='meus';
const ladoBar=(on,act)=>`<div class="lado">${[['meus','Dos seus filmes'],['fora','Outros filmes']].map(([k,t])=>`<button class="${on===k?'on':''}" aria-pressed="${on===k}" ${a(act,k)}>${t}</button>`).join('')}</div>`;
const noTopo=()=>{const f=filmPlan()[0].films[0];return f&&S.films.length>3?['f:'+f.id]:[]};
function hsug(){const k=HL,nt=noTopo();let L=(HS[k]||[]).filter(x=>!nt.includes(x)&&itOf(x));if(L.length<3)for(const x of prox(k,3,nt))if(L.length<3&&!L.includes(x))L.push(x);HS[k]=L;return L.map(itOf)}
function homeSug(){if(!S.films.length)HL='fora';const L=hsug();return box('Sugestões de filmes',ladoBar(HL,'ladoh')+(L.length?`<div class="pg s3">${L.map(x=>`<button ${a('ver',x.key)}>${itPo(x,'g')}<b class="cl">${esc(x.title)}</b><span class="mut sm">${[x.min?hm(x.min):'',x.novo?(x.f.rank?'IMDb nº '+x.f.rank:x.year):x.visto||x.last?'já vimos':'não vimos'].filter(Boolean).join(' · ')}</span></button>`).join('')}</div>`:`<p class="mut">${HL==='meus'?'Cadastre filmes para receber sugestões.':'Procurando filmes…'}</p>`)+`<button class="btn w" style="margin-top:14px" ${a('trocar')}>↻ Trocar sugestões</button><button class="link" style="margin-top:4px" ${a('gosug')}>Mais opções, por gênero e tema</button>`)}
const homeCapas=()=>capasTop([...(HS.fora||[])],()=>{if(tab==='home'&&!sheet)render()});
/* ---------- duração digitada ---------- */
const setMin={dmin:n=>{D.min=n},fmin:n=>{F(fid).min=n;save()},gmin:n=>{G(gid).min=n;save()},limP:n=>{S.set.limPessoa=n;save()},limF:n=>{S.set.limFamilia=n;save()},wlim:n=>{W.lim=n}};
const poeMin=(k,n)=>{if(k.startsWith('lim_')){S.set.limPor[k.slice(4)]=n;save()}else setMin[k](n)};
function digitar(k){const b=[...document.querySelectorAll('[data-a=edmin]')].find(b=>b.dataset.v===k);if(!b)return;const v={dmin:()=>D.min,fmin:()=>F(fid).min,gmin:()=>G(gid).min,limP:()=>S.set.limPessoa,limF:()=>S.set.limFamilia,wlim:()=>W.lim}[k]?.()??limOf(k.slice(4));
 const s=document.createElement('span');s.className='mn';s.innerHTML=`<input type="number" inputmode="numeric" min="0" max="6000" data-i="mn" data-k="${esc(k)}" value="${v||''}" aria-label="Minutos" enterkeyhint="done"> min`;b.replaceWith(s);const i=s.firstChild;i.focus();i.select();
 i.addEventListener('blur',()=>setTimeout(()=>{if(i.isConnected)sheet?redraw():render()},300))}
const pkA={
 sugerir:()=>maisTres(),sugmais:()=>maisTres(),sugk:v=>{P.k=v;maisTres()},escolher:()=>{LF.n=40;open_(sLista)},lk:v=>{P.k=v;if(v&&v!=='filme')LF.gen=LF.tema='';redraw()},lmais:()=>{LF.n+=60;drawL()},llimpa:()=>{LF=L0();redraw()},
 usar,quero:async v=>{const x=itOf(v);if(!x)return;let y=x.f;if(!temCapa(y)){y=await acharCapa(y);if(!temCapa(y)){NF={x:y,ok:z=>{snap();addFilm(z,catF().id);save();close_(()=>toast(`"${z.title}" entrou na fila.`,true))}};return open_(sCapa)}}snap();const[f]=addFilm(y,catF().id);save();P.s=P.s.map(k=>k===v?'f:'+f.id:k);const m=`"${f.title}" entrou na fila.`;if(sheet===sSuger){redraw();toast(m,true)}else close_(()=>toast(m,true))},
 naoq:v=>{const x=itOf(v);snap();S.set.nao=[...S.set.nao,x.f.src].slice(-600);save();close_(()=>toast('Não vou mais sugerir esse filme.',true))},
 ver:v=>{if(v[0]==='f')A.film(v.slice(2));else if(v[0]==='g')A.game(v.slice(2));else{topKey=v;open_(sNovo)}},
 trocar:()=>{HS[HL]=prox(HL,3,noTopo());render()},ladoh:v=>{HL=v;render()},ladop:v=>{P.lado=v;maisTres()},requeue1:v=>{snap();const f=F(v);f.cat=catF().id;f.pos=nextPos();save();render();toast(`"${f.title}" voltou para a fila.`,true)},edmin:digitar,
 fotog:()=>tirarFoto(()=>G(gid)),fotof:()=>tirarFoto(()=>F(fid)),tirafoto:v=>{const x=v==='g'?G(gid):F(fid);snap();delete x.foto;save();redraw();toast('Foto removida.',true)},
 capas:()=>{baixarCapas(true);const e=$('#capn');if(e)e.textContent=capaTxt()||'Baixando…'}};
