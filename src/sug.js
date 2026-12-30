/* ---------- temas: código do Wikidata, gênero ou palavra-chave do TMDB, nomes equivalentes ---------- */
const TH=[
 {n:'Aventura',i:'🧭',q:['Q319221'],g:12,re:/^(aventura|adventure)/},{n:'Ação',i:'💥',q:['Q188473'],g:28,re:/^(acao|action)/},
 {n:'Animação',i:'🎨',p31:['Q202866','Q29168811','Q20650540'],q:[],g:16,re:/^(animacao|animation)/},{n:'Comédia',i:'😄',q:['Q157443','Q859369','Q2678111','Q761469'],g:35,re:/^(comedia|comedy)/},
 {n:'Família',i:'🏡',q:['Q1361932','Q2143665'],g:10751,re:/^(familia|family|infantil)/},{n:'Fantasia',i:'🐉',q:['Q157394','Q326439'],g:14,re:/^(fantasia|fantasy)/},
 {n:'Ficção científica',i:'🚀',q:['Q471839','Q468478','Q4686573','Q20656232'],g:878,re:/^(ficcao|sci fi|science)/},{n:'Musical',i:'🎵',q:['Q842256'],g:10402,re:/^(music)/},
 {n:'Drama',i:'🎭',q:['Q130232','Q859369'],g:18,re:/^drama/},{n:'Mistério',i:'🔎',q:['Q1200678','Q25533274','Q2484376'],g:9648,re:/^(misterio|mystery|suspense|thriller|detetive)/},
 {n:'Romance',i:'💛',q:['Q1054574','Q860626'],g:10749,re:/^romance/},{n:'História real',i:'📜',q:['Q645928','Q17013749'],g:36,re:/^(historia|history|biogra|cinebio|historico)/},
 {n:'Guerra',i:'🎖️',q:['Q369747'],g:10752,re:/^(guerra|war)/},{n:'Faroeste',i:'🤠',q:['Q172980','Q4235011'],g:37,re:/^(faroeste|western)/},{n:'Documentário',i:'🎥',p31:['Q93204'],q:['Q93204'],g:99,re:/^document/},
 {t:1,n:'Super-herói',i:'🦸',q:['Q1535153'],k:'superhero',re:/^super/},{t:1,n:'Contos de fadas',i:'🏰',q:['Q1957385'],k:'fairy tale',re:/^conto/},{t:1,n:'Piratas',i:'🏴‍☠️',q:['Q2096633','Q222639'],k:'pirate',re:/^pirata/},
 {t:1,n:'Viagem no tempo',i:'⏳',q:['Q104765957'],k:'time travel',re:/^viagem no tempo/},{t:1,n:'Amizade',i:'🤝',q:['Q663106'],k:'friendship',re:/^(amizade|amigos)/},{t:1,n:'Crescer e amadurecer',i:'🌱',q:['Q102429885'],k:'coming of age',re:/^(crescer|amadurec)/},
 {t:1,n:'Monstros',i:'👾',q:['Q1342372'],k:'monster',re:/^monstro/},{t:1,n:'Espiões',i:'🕶️',q:['Q2297927'],k:'spy',re:/^espi/},{t:1,n:'Esportes',i:'🏆',q:['Q1339864'],k:'sports',re:/^(esporte|sport)/},{t:1,n:'Natal',i:'🎄',q:['Q28026639'],k:'christmas',re:/^natal/},
 {t:1,n:'Fé cristã',i:'✝️',q:['Q115122793'],k:'christianity',re:/^fe crista/,livre:1}];
const thQ=(gen,p31=[])=>TH.filter(t=>t.q.some(q=>gen.includes(q))||t.p31?.some(q=>p31.includes(q))).map(t=>t.n);
const thOf=f=>TH.filter(t=>(f.genres||[]).some(g=>t.re.test(norm(g)))).map(t=>t.n);
const seen=()=>{const L=new Set(S.logs.map(l=>l.filmId));return S.films.filter(f=>C(f.cat).kind==='visto'||L.has(f.id))};
function profile(W){const w={};TH.forEach(t=>w[t.n]=0);W.forEach(f=>thOf(f).forEach(n=>w[n]+=1/W.length));return w}
const pickN=(a,n)=>{a=[...a];const o=[];while(a.length&&o.length<n)o.push(a.splice(Math.floor(Math.random()*a.length),1)[0]);return o};
const jac=(a,b)=>{const i=a.filter(x=>b.includes(x)).length;return i/(a.length+b.length-i||1)};
const RT=['P1657=Q18665330|P1657=Q18665334','P1657=Q18665330|P1657=Q18665334|P1657=Q18665339',''];
let U={lado:'',meus:'',mode:'',tn:24,tage:2,th:[],seed:null,res:[],st:'',page:0,n:0};
function sugQueries(W,w){ // quais combinações de temas pesquisar
 const by=n=>TH.find(t=>t.n===n),ch=U.th,top=Object.keys(w).filter(n=>w[n]>0&&!ch.includes(n)).sort((a,b)=>w[b]-w[a]),Q=[];
 if(U.mode==='sim'){const src=U.seed?[U.seed]:pickN(W.filter(f=>ch.every(n=>thOf(f).includes(n))),12),base=src.length?src:pickN(W,8);
  for(const f of base){const o=thOf(f).filter(n=>!ch.includes(n));for(let k=0;k<(U.seed?4:1);k++)Q.push([...ch,...pickN(o,Math.max(ch.length?1:2,U.seed&&k<2?3:0))])}
  if(ch.length)Q.push(ch);
 }else if(ch.length)Q.push(ch);else pickN(Object.keys(w).filter(n=>!by(n).livre).sort((a,b)=>w[a]-w[b]).slice(0,9),4).forEach(n=>Q.push([n]));
 const seenQ=new Set();
 return{avoid:U.mode==='dif'?top.slice(0,ch.length?1:2):[],Q:Q.filter(q=>{const k=[...q].sort().join();return q.length&&!seenQ.has(k)&&seenQ.add(k)}).slice(0,5).map(q=>q.map(by))}}
const stmt=t=>'haswbstatement:'+[...(t.p31||[]).map(q=>'P31='+q),...t.q.map(q=>'P136='+q)].join('|');
async function sugWD(P,sig){
 const lv=S.set.sugIdade,R=await Promise.allSettled(P.Q.map(q=>{
  const r=q.some(t=>t.livre)&&lv<2?'-haswbstatement:P1657=Q18665344|P1657=Q18665349':RT[lv]?'haswbstatement:'+RT[lv]:'';
  const s=['haswbstatement:P31=Q11424|P31=Q202866|P31=Q29168811|P31=Q24869',r,...q.map(stmt),...P.avoid.filter(n=>!q.some(t=>t.n===n)).map(n=>'-'+stmt(TH.find(t=>t.n===n)))].filter(Boolean).join(' ');
  return jget(WD+'action=query&list=search&srlimit=25&srsort=incoming_links_desc&sroffset='+U.page*25+'&srsearch='+encodeURIComponent(s),sig)}));
 if(R.every(r=>r.status==='rejected'))throw R[0].reason;
 const L=R.map(r=>(r.value?.query?.search||[]).map(x=>x.title)),has=new Set([...S.films.map(f=>f.src),...S.set.nao]),ids=[];
 for(let i=0;i<25;i++)for(const l of L)if(l[i]&&!has.has('wd'+l[i])&&!ids.includes(l[i]))ids.push(l[i]);
 return(await wdGet(ids.slice(0,50),sig)).map(e=>wdFilm(e,true)).filter(Boolean)}
const kwId={};
async function sugTM(P,W,sig){
 const lv=S.set.sugIdade,cert=lv<2?'&certification_country=BR&certification.lte='+(lv?12:10):'',m=new Map(),get=async(p,q)=>{const[u,h]=tm(p,q);return jget(u,sig,h)};
 const put=(L,k)=>L.forEach(x=>{const e=m.get(x.id)||{x,s:0};e.s+=k;m.set(x.id,e)});
 if(U.mode==='sim'&&!U.th.length)await Promise.all((U.seed?[U.seed]:pickN(W.filter(f=>/^tm/.test(f.src)||f.imdb),6)).map(async f=>{let id=/^tm/.test(f.src||'')?f.src.slice(2):0;if(!id&&f.imdb)id=(await get('/find/'+f.imdb,'&external_source=imdb_id')).movie_results?.[0]?.id;if(id)put((await get(`/movie/${id}/recommendations`,'&page='+(U.page+1))).results||[],1)}));
 if(m.size<8)await Promise.all(P.Q.map(async q=>{const g=q.filter(t=>t.g).map(t=>t.g),k=[];for(const t of q.filter(t=>t.k)){kwId[t.k]??=(await get('/search/keyword','&query='+encodeURIComponent(t.k))).results?.find(x=>x.name===t.k)?.id;if(kwId[t.k])k.push(kwId[t.k])}
  const no=P.avoid.map(n=>TH.find(t=>t.n===n)).filter(t=>t.g&&!g.includes(t.g)).map(t=>t.g);
  put((await get('/discover/movie',`&include_adult=false&sort_by=popularity.desc&vote_count.gte=150&page=${U.page+1}${g.length?'&with_genres='+g.join(','):''}${k.length?'&with_keywords='+k.join(','):''}${no.length?'&without_genres='+no.join(','):''}${cert}`)).results||[],.5)}));
 const has=new Set([...S.films.map(f=>f.src),...S.set.nao]),L=[...m.values()].filter(e=>!has.has('tm'+e.x.id)&&!e.x.adult).sort((a,b)=>b.s-a.s||b.x.popularity-a.x.popularity).slice(0,18);
 const D=await Promise.allSettled(L.map(e=>get('/movie/'+e.x.id,'&append_to_response=release_dates')));
 return D.filter(d=>d.status==='fulfilled').map(d=>d.value).filter(d=>{if(lv===2)return true;const c=(d.release_dates?.results?.find(r=>r.iso_3166_1==='BR')?.release_dates||[]).map(x=>x.certification).filter(Boolean)[0];return c&&(c==='L'||c==='AL'||+c.replace(/\D/g,'')<=(lv?12:10))})
  .map(d=>({...tmFilm(d),min:d.runtime||0,genres:(d.genres||[]).map(g=>g.name),imdb:d.imdb_id||'',links:Math.min(100,d.popularity||0),date:d.release_date}))}
async function runSug(next){
 if(U.st==='wait')return;U.page=next?U.page+1:0;U.st='wait';U.res=[];drawSug();const my=++U.n,sig=AbortSignal.timeout(30000);
 try{
  const W=seen(),w=profile(W),P=sugQueries(W,w);let R=[];
  for(let k=0;k<2&&!R.length;k++){R=S.set.tmdb?await sugTM(P,W,sig):await sugWD(P,sig);const y=today();
   R=R.filter(f=>!S.films.some(x=>same(x,f))&&!S.logs.some(l=>norm(l.title)===norm(f.title))&&!inNao(f)&&!(f.min&&f.min<45)&&(!f.date||f.date<=y)&&f.year&&f.year<=+y.slice(0,4));
   if(!R.length&&U.page)U.page=0;else break}
  R.forEach(f=>{const t=f.th=thOf(f);
   if(U.mode==='sim'){let b=0,c=[];for(const x of U.seed?[U.seed]:W){const j=jac(t,thOf(x));if(j>b+1e-9){b=j;c=[x]}else if(j===b)c.push(x)}f.like=c.length?pickN(c,1)[0].title:'';f.s=b}
   else f.s=1-(t.length?t.reduce((a,n)=>a+w[n],0)/t.length:1);
   f.s+=.25*Math.min(f.links||0,90)/90+Math.random()*.12});
  const cnt={},out=[],rest=[];for(const f of R.sort((a,b)=>b.s-a.s)){const k=norm(f.title).split(' ').filter(x=>x.length>2)[0];if((cnt[k]=(cnt[k]||0)+1)>2)rest.push(f);else out.push(f)}
  out.push(...rest);out.splice(12);
  if(my!==U.n)return;U.res=out;U.st='ok';drawSug();await addPosters(out,sig);if(my===U.n)drawSug()
 }catch(e){if(my!==U.n)return;if(U.res.length)return;U.st='err';U.err=!navigator.onLine?'Você está sem internet.':e.status===401?'A chave do TMDB não foi aceita. Confira em Configurações.':e.status===429?'Muitas pesquisas seguidas. Espere um minuto e tente de novo.':'A pesquisa não respondeu.';drawSug()}}
/* ---------- melhores do IMDb e escolha dentro da própria lista ---------- */
const CAPAS={};
const inNao=f=>S.set.nao.includes(f.src)||(f.imdb&&S.set.nao.includes('im'+f.imdb));
const topOf=()=>TOP.map(([imdb,title,year,min,g,lv,cls,en,cp],i)=>({src:'im'+imdb,imdb,title,year,min,genres:g.split('').map(c=>TG[c]),lv,cls,en,rank:i+1,poster:CAPAS[imdb]||cp||''}));
const topFree=()=>topOf().filter(f=>!S.films.some(x=>same(x,f))&&!inNao(f)&&U.th.every(t=>thOf(f).includes(t))&&(U.tage===2||f.lv<=U.tage));
async function topPosters(){const L=topFree().slice(0,U.tn).filter(f=>!(f.imdb in CAPAS));if(!L.length||!navigator.onLine)return;L.forEach(f=>CAPAS[f.imdb]='');
 try{const m=await wikiThumbs(L.map(f=>f.en),AbortSignal.timeout(20000));L.forEach(f=>{if(m[f.en])CAPAS[f.imdb]=m[f.en];else delete CAPAS[f.imdb]});if(U.mode==='top')drawSug()}catch(e){L.forEach(f=>delete CAPAS[f.imdb])}}
async function topAll(){const T0=topFree();if(!T0.length||topB)return;topB=true;drawSug();try{const n=T0.filter(f=>!temCapa(f)),m=n.length?await wikiThumbs(n.map(f=>f.en),AbortSignal.timeout(30000)):{};n.forEach(f=>{if(m[f.en])f.poster=CAPAS[f.imdb]=m[f.en]})}catch(e){}topB=false;const L=T0.filter(temCapa);if(!L.length){drawSug();return toast('Não consegui buscar as capas agora. Tente de novo com internet.')}snap();let c=S.cats.find(c=>c.id==='imdb');if(!c){c={id:'imdb',name:'Melhores do IMDb',icon:'🏆',kind:'fila'};S.cats.splice(S.cats.findIndex(x=>x.kind!=='fila'),0,c)}
 L.forEach(f=>addFilm(f,c.id));save();V.films='fila';render();scrollTo(0,0);toast(`${pl(L.length,'filme entrou','filmes entraram')} no fim da fila.${T0.length>L.length?` ${T0.length-L.length} ficaram de fora por falta de capa.`:''}`,true)}
async function sugTo(k,cat){let f=U.res.find(x=>x.src===k);if(!f)return;if(!temCapa(f)){const o=f;f=await acharCapa(f);if(!temCapa(f)){NF={x:f,ok:y=>{snap();addFilm(y,cat);save();close_(()=>toast(`"${y.title}" foi para ${C(cat).name}.`,true))}};return open_(sCapa)}U.res=U.res.map(x=>x===o?f:x)}snap();const[x]=addFilm(f,cat);save();U.res=U.res.filter(y=>y!==f);drawSug();toast(`"${x.title}" foi para ${C(cat).name}.`,true)}
function ownPicks(){const W=seen(),vs=new Set(W),ok=f=>f&&(!U.meus||(U.meus==='visto')===vs.has(f));if(U.own&&U.st==='own')return U.own.map(F).filter(ok).slice(0,12);
 const L=S.films.filter(f=>ok(f)&&U.th.every(t=>thOf(f).includes(t))).map(f=>{const t=thOf(f);return[f.id,(vs.has(f)?.5:Math.max(0,...W.map(x=>jac(t,thOf(x)))))+Math.random()*.8]}).sort((x,y)=>y[1]-x[1]);U.own=L.map(x=>x[0]).slice(0,40);U.st='own';return U.own.slice(0,12).map(F)}
let topB=false;
const drawSug=()=>{const e=$('#sug');if(e)e.innerHTML=sugRes()};
const card=(f,why,b)=>`<article>${poster(f)}<div class="bd2"><h3 class="cl">${f.rank?f.rank+'. ':''}${esc(f.title)}</h3><span class="mut sm">${[f.year||'',f.min?hm(f.min):''].filter(Boolean).join(' · ')}</span>${f.cls?`<span class="cls ${f.lv>1?'hi':''}">${esc(f.cls)}</span>`:''}<span class="why cl">${why}</span><a class="link" style="min-height:28px;font-size:13px" target="_blank" rel="noopener" href="${imdbUrl(f)}">Ver no IMDb</a>${ext(trailer(f),'Ver trailer','link sm2')}<div class="do">${b}</div></div></article>`;
const sbt=f=>`<button ${a('sugadd',f.src)}>Quero ver</button><button ${a('sugseen',f.src)}>Já vimos</button><button ${a('sugno',f.src)} aria-label="Não sugerir ${esc(f.title)}">${svg('x')}</button>`;
function sugRes(){
 if(U.mode==='top'){const L=topFree();U.res=L;
  return L.length?`<div class="card tcta"><div><h2>Os 100 melhores do IMDb</h2><p class="mut sm">${L.length===100?'':`${pl(L.length,'filme','filmes')} fora da sua lista. `}Ranking de 21 dez 2026. ${U.tage===2?'Inclui filmes para adultos: veja a classificação ou filtre por idade.':'Filmes sem classificação cadastrada ficam escondidos.'}</p></div><button class="btn p" ${a('topall')}>${topB?'Buscando capas…':`Pôr ${L.length===1?'o filme':'os '+L.length} na fila`}</button></div><div class="sg">${L.slice(0,U.tn).map(f=>card(f,esc(f.genres.slice(0,3).join(', ')),sbt(f))).join('')}</div>${L.length>U.tn?`<button class="btn w" style="margin-top:16px" ${a('topmore')}>Mostrar mais</button>`:''}`:empty('Nenhum filme do ranking com esse filtro fora da sua lista.')}
 if(U.mode==='own'){const L=ownPicks();return L.length?`<div class="sg">${L.map(f=>card(f,esc(C(f.cat).icon+' '+C(f.cat).name+(f.genres.length?' · '+f.genres.slice(0,2).join(', '):'')),C(f.cat).kind==='visto'?`<button ${a('watched',f.id)}>Assistimos</button><button ${a('requeue1',f.id)}>Pôr na fila</button>`:`<button ${a('tofirst',f.id)}>Ver primeiro</button><button ${a('seenlib',f.id)}>Já vimos</button>`)).join('')}</div><button class="btn w" style="margin-top:16px" ${a('sugmode','own')}>Sortear outros</button>`:empty('Nenhum filme seu com esse filtro.',`<button class="btn" ${a('lado','fora')}>Ver outros filmes</button>`)}
 if(U.st==='wait')return empty('Procurando filmes para vocês…');
 if(U.st==='err')return empty(esc(U.err),`<button class="btn" ${a('sugrun')}>Tentar de novo</button>`);
 if(!U.res.length)return empty('Nenhuma sugestão com essa combinação. Tire um tema ou mude a idade.');
 return `<div class="sg">${U.res.map(f=>card(f,U.mode==='sim'?(f.like?'Parecido com '+esc(f.like):''):'Diferente: '+esc(f.th.slice(0,3).join(', ')||'gênero novo'),sbt(f))).join('')}</div><button class="btn w" style="margin-top:16px" ${a('sugnext')}>Mostrar outras sugestões</button>`}
function vSug(){const n=seen().length;if(!U.lado)U.lado=S.films.length?'meus':'fora';if(U.lado==='meus')U.mode='own';else if(!U.mode||U.mode==='own')U.mode=n?'sim':'top';const age=U.mode==='top'?U.tage:S.set.sugIdade;
 return ladoBar(U.lado,'lado')+`<div class="filt"><div class="seg">${(U.lado==='meus'?[['','Todos'],['ver','Queremos ver'],['visto','Já vistos']]:[['top','Melhores'],['sim','Similares'],['dif','Diferentes']]).map(([k,t])=>{const on=(U.lado==='meus'?U.meus||'':U.mode)===k;return`<button class="${on?'on':''}" aria-pressed="${on}" ${a(U.lado==='meus'?'meusf':'sugmode',k)}>${t}</button>`}).join('')}</div>
 <div class="chips"><button class="chip ${U.th.length?'on':''}" ${a('sugth')}>${U.th.length?U.th.map(x=>TH.find(t=>t.n===x).i+' '+x).join(' + '):'🎭 Gênero e tema'}</button>${U.mode==='own'?'':`<button class="chip ${age<2?'on':''}" ${a('sugage')}>${IDADE[age][0]}</button>`}${U.seed?`<button class="chip on" ${a('sugseed')} aria-label="Tirar filtro">Como ${esc(U.seed.title)} ✕</button>`:''}</div></div>
 ${!n&&U.mode==='sim'&&!U.th.length?empty('As sugestões partem do que vocês já assistiram. Importe sua lista ou marque alguns filmes como "Já assistidos".',`<button class="btn p" ${a('csv','filme')}>Importar lista CSV</button>`):`<div id="sug">${U.st||U.mode==='top'||U.mode==='own'?sugRes():''}</div>`}`}
const IDADE=[['👶 Para crianças','G e PG nos EUA, ou até 10 anos no Brasil'],['🧒 Até 12 anos','Inclui PG-13 nos EUA, ou até 12 anos no Brasil'],['Qualquer idade','Sem filtro de classificação']];
function sTh(){const b=t=>chip(U.th.includes(t.n),'sugpick',t.n,t.i+' '+t.n);return{t:'Gênero e tema',b:`<p class="mut" style="margin-bottom:14px">Escolha até três. O filme precisa ter todos.</p><div class="f"><div class="lb">Gêneros</div><div class="chips">${TH.filter(t=>!t.t).map(b).join('')}</div></div><div class="f"><div class="lb">Temas</div><div class="chips">${TH.filter(t=>t.t).map(b).join('')}</div></div>`,f:`<div class="btns"><button class="btn" ${a('sugclear')}>Limpar</button><button class="btn p" ${a('close')}>Ver sugestões</button></div>`}}
function sAge(){return{t:'Classificação',b:`<div class="list">${IDADE.map(([t,d],i)=>`<button class="row" ${a('suglvl',i)}><span class="g"><b>${t}</b><span class="mut sm">${d}</span></span>${(U.mode==='top'?U.tage:S.set.sugIdade)===i?svg0('check'):''}</button>`).join('')}</div><p class="mut sm" style="margin-top:12px">${S.set.tmdb?'Usa a classificação brasileira do TMDB.':'Sem a chave do TMDB, usa a classificação americana.'} Filme sem classificação cadastrada não aparece quando há filtro. Vale conferir antes de assistir com as crianças.</p>`}}

/* ---------- capas pela Wikipédia (só o endereço da imagem fica guardado) ---------- */
async function wikiThumbs(titles,sig,any){const out={};
 for(let i=0;i<titles.length;i+=50){const j=await jget('https://en.wikipedia.org/w/api.php?format=json&origin=*&action=query&prop=pageimages&piprop=thumbnail&pithumbsize=330&pilicense=any&pilimit=50&redirects=1&titles='+encodeURIComponent(titles.slice(i,i+50).join('|')),sig),q=j.query||{},to={};
  for(const r of[...(q.normalized||[]),...(q.redirects||[])])to[r.from]=r.to;const pg={};for(const p of Object.values(q.pages||{}))if(p.thumbnail&&(any||p.thumbnail.height>p.thumbnail.width))pg[p.title]=p.thumbnail.source.split('?')[0];
  for(const t of titles.slice(i,i+50)){let k=t;for(let n=0;n<3&&to[k];n++)k=to[k];if(pg[k])out[t]=pg[k]}}
 return out}
async function addPosters(L,sig){const n=L.filter(f=>!f.poster&&f.en);if(!n.length)return;try{const m=await wikiThumbs(n.map(f=>f.en),sig);n.forEach(f=>{if(m[f.en])f.poster=m[f.en]})}catch(e){}}
let filling=false;
async function fillPosters(){ // completa as capas dos filmes importados
 const L=S.films.filter(f=>!f.poster&&!f.np&&(f.en||/^wdQ\d+$/.test(f.src||'')));if(filling||!L.length||!navigator.onLine)return;filling=true;let ch=false;
 try{for(let i=0;i<L.length;i+=50){const p=L.slice(i,i+50),sig=AbortSignal.timeout(20000),ids=p.filter(f=>!f.en).map(f=>f.src.slice(2)),j=ids.length?await jget(WD+'action=wbgetentities&props=sitelinks&sitefilter=enwiki&ids='+ids.join('|'),sig):{};
   const t=p.map(f=>[f.id,f.en||j.entities?.[f.src.slice(2)]?.sitelinks?.enwiki?.title]),m=await wikiThumbs(t.map(x=>x[1]).filter(Boolean),sig);
   for(const[id,x]of t){const f=F(id);if(!f)continue;if(x&&m[x])f.poster=m[x];else f.np=1;ch=true}}}catch(e){}
 if(ch){save();capaSoon();if(!sheet&&document.activeElement?.dataset?.i!=='lq')render()}setTimeout(()=>{filling=false;if(ch)fillPosters()},30000)}
