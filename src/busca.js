/* ---------- pesquisa de filmes em conversa ----------
   A pessoa escreve o nome ou a descrição; o app responde com os filmes achados na Wikipédia, no Wikidata ou no TMDB.
   O Google e o IMDb só abrem fora do app. A escolha feita lá volta por "Compartilhar" (Android) ou pelo link copiado. */
const BK='entretenimento.busca'; // o que estava em andamento ao sair para o site: vale por 3 horas, só neste aparelho
const idaL=()=>{try{const o=JSON.parse(localStorage[BK]||'null');return o&&Date.now()-o.at<108e5?o:null}catch(e){return null}};
const idaP=o=>{try{o?localStorage[BK]=JSON.stringify({...o,at:Date.now()}):localStorage.removeItem(BK)}catch(e){}};
let B={mode:'add',cat:'',msgs:[]},bq='';
function abreChat(mode='add',q=''){stopSearch();if(!C(B.cat))B.cat=catF().id;B.mode=mode;bq='';open_(sChat);if(q)perguntar(q);else{rolar();$('#cq')?.focus()}}
const siteBt=(site,q,t)=>`<a class="btn" target="_blank" rel="noopener" ${a('fora',site)} href="${esc(site==='imdb'?'https://www.imdb.com/find/?s=tt&q='+encodeURIComponent(q):google(q+' filme'))}">${t}</a>`;
const sites=q=>`<div class="btns">${siteBt('google',q,'Abrir no Google')}${siteBt('imdb',q,'Abrir no IMDb')}</div>`;
const comoVolta='<b>Para trazer o filme de lá:</b> no celular, toque em Compartilhar e escolha Entretenimento. Ou copie o link do filme, volte aqui e toque em Colar link.';
const colarBt=(c='btn')=>`<button class="${c}" ${a('colar')}>Colar link</button>`;
function bFilme(f,i,j){const ja=S.films.find(x=>same(x,f)),log=B.mode==='log';
 return`<article>${poster(f)}<div class="bd2"><h3 class="cl">${esc(f.title)}</h3><span class="mut sm">${[f.year||'',f.min?hm(f.min):'',f.orig&&f.orig!==f.title?f.orig:''].filter(Boolean).map(esc).join(' · ')}</span>${f.sin?`<span class="why sin">${esc(f.sin)}</span>`:''}<span class="lk">${ext(imdbUrl(f),'Ver no IMDb','link sm2')}${ext(trailer(f),'Ver trailer','link sm2')}</span>${ja&&!log?`<span class="sm"><b>✓ Em ${esc(C(ja.cat).name)}</b></span><div class="do two"><button ${a('film',ja.id)}>Abrir</button></div>`:`<div class="do two"><button ${a('bpega',i+':'+j)}>${B.busy===f?'Trazendo…':log?'Escolher':'Adicionar'}</button></div>`}</div></article>`}
function bMsg(m,i){if(m.eu)return`<p class="eu">${esc(m.eu)}</p>`;
 if(m.info)return`<div class="ap"><p>${m.info}</p></div>`;
 if(m.st==='wait')return'<div class="ap"><p>Procurando na internet…</p></div>';
 if(m.st==='err')return`<div class="ap"><p>${esc(m.err)}</p><button class="btn" ${a('bdenovo',i)}>Tentar de novo</button></div>`;
 const L=m.res,n=m.n||4,ult=i===B.msgs.length-1;
 return`<div class="ap"><p>${L.length?m.certo?'Este é o filme que você escolheu no site:':L.length===1?'Achei este:':'Achei estes:':m.opaco?'Esse link não diz qual é o filme. Escreva o nome dele aqui.':'Não achei nenhum filme assim. Tente outro nome, ou procure em um destes sites.'}</p>${L.length?`<div class="sg">${L.slice(0,n).map((f,j)=>bFilme(f,i,j)).join('')}</div>`:''}${L.length>n?`<button class="btn w" ${a('bmais',i)}>Mostrar mais ${L.length-n}</button>`:''}${ult&&!m.certo&&m.q?`${L.length?'<p class="mut sm">Não é nenhum destes?</p>':''}${sites(m.q)}<button class="link" ${a('bmanual',i)}>Cadastrar "${esc(m.q)}" com uma foto</button>`:''}</div>`}
const bMsgs=()=>`<div class="ap"><p>Qual filme você procura? Escreva o nome ou conte como ele é, por exemplo "ogro verde e burro falante".</p>${B.msgs.length?'':`<p class="mut sm">Se preferir procurar em um site: ${comoVolta.replace('Para trazer','para trazer')}</p>${sites('')}`}</div>`+B.msgs.map(bMsg).join('');
function sChat(){return{full:1,chat:1,t:B.mode==='log'?'Qual filme vocês viram?':'Pesquisar filme',b:`<div id="cm" class="cm" aria-live="polite">${bMsgs()}</div>`,
 f:`<div class="cf">${B.mode==='log'?'':`<label class="cg"><span class="mut sm">Guardar em</span><select data-i="bcat">${S.cats.map(c=>`<option value="${esc(c.id)}" ${B.cat===c.id?'selected':''}>${esc(c.icon+' '+c.name)}</option>`).join('')}</select></label>`}${colarBt('btn cl1')}<div class="ce"><input type="search" id="cq" data-i="cq" aria-label="Nome, descrição ou link do filme" placeholder="Nome, descrição ou link" value="${esc(bq)}" enterkeyhint="send" autocomplete="off"><button class="ib env" ${a('benvia')} aria-label="Enviar">${svg('up')}</button></div></div>`}}
const drawChat=()=>{const e=$('#cm');if(e&&sheet===sChat)e.innerHTML=bMsgs()};
// a última pergunta fica no alto, com as respostas logo abaixo
const rolar=()=>{const L=document.querySelectorAll('#cm .eu'),u=L[L.length-1];if(u)u.scrollIntoView({block:'start'});else if($('#sb'))$('#sb').scrollTop=0};

/* o que veio de um site: link, texto compartilhado ou só um nome */
const deco=s=>{for(let i=0;i<2;i++)try{const d=decodeURIComponent(s);if(d===s)break;s=d}catch(e){break}return s};
const limpaT=s=>s.replace(/https?:\S+/g,' ').replace(/\s*[-–|]\s*(imdb|wikip[eé]dia.*|pesquisa google|google search|google|letterboxd|justwatch|adorocinema|rotten tomatoes|the movie database.*)\s*$/i,'').replace(/^check out\s+/i,'').replace(/\s+on (imdb|letterboxd).*$/i,'').replace(/[⭐★|].*$/,'').replace(/\((\d{4})\)/,'$1').replace(/["“”]/g,'').replace(/\s+/g,' ').replace(/[\s:–-]+$/,'').trim().slice(0,80);
function lerLink(t){t=String(t||'').trim();const d=deco(t),q=limpaT(t);let m;
 if(m=ttOf(d))return{tt:m,q};
 if(m=d.match(/themoviedb\.org\/(?:[a-z-]{2,5}\/)?movie\/(\d+)/i))return{tm:m[1],q};
 if(m=d.match(/\/\/([a-z-]{2,12})(?:\.m)?\.wikipedia\.org\/wiki\/([^?#\s]+)/i))return{wl:m[1].toLowerCase(),wt:m[2].replace(/_/g,' '),q:q||m[2].replace(/_/g,' ').replace(/ \([^)]*\)$/,'')};
 if(m=t.match(/google\.[a-z.]+\/search\?\S*?\bq=([^&\s]+)/i))return{site:1,url:1,q:limpaT(deco(m[1].replace(/\+/g,' '))).replace(/\s+(filmes?|imdb|p[oô]ster|cartaz)\b/gi,'').trim()};
 if(m=d.match(/(?:letterboxd\.com\/film|justwatch\.com\/\w+\/(?:filme|movie)|rottentomatoes\.com\/m)\/([\w-]+)/i))return{site:1,q:q||m[1].replace(/[-_]+/g,' ')};
 return{q,url:/https?:\/\//.test(t)}}
const FILLER=/^(?:(?:eu )?(?:quero|procur(?:a|e|ar|o)|pesquis(?:a|e|ar)|busc(?:a|ar|o)|busque|ach(?:a|e|ar)|adicion(?:a|e|ar)|coloc(?:a|ar)|coloque)\s+(?:(?:ver|assistir|adicionar|colocar|pesquisar)\s+)?)?(?:o |um |os |aquele )?filmes?\s+(?:chamado\s+|d[oae]s?\s+)?(?=\S)/i;
/* pesquisa pelo nome e, na Wikipédia, também pela descrição */
async function wikiQ(l,q,sig){const j=await jget(`https://${l}.wikipedia.org/w/api.php?format=json&origin=*&action=query&generator=search&gsrlimit=12&prop=pageprops&ppprop=wikibase_item&gsrsearch=`+encodeURIComponent(q+(l==='pt'?' filme':' film')),sig);
 return Object.values(j.query?.pages||{}).sort((x,y)=>x.index-y.index).map(p=>p.pageprops?.wikibase_item).filter(Boolean)}
async function buscaWeb(q0,sig){const q=q0.replace(FILLER,'').trim()||q0,ym=q.match(/^(.+?)\s+\(?((?:19|20)\d\d)\)?$/),nome=ym?ym[1]:q,yr=ym?+ym[2]:0;
 const[a1,p,e]=await Promise.allSettled([searchFilms(nome,sig),wikiQ('pt',q,sig),wikiQ('en',q,sig)]);
 if([a1,p,e].every(r=>r.status==='rejected'))throw a1.reason;
 const ids=[];for(let i=0;i<12;i++)for(const l of[p.value,e.value])if(l?.[i]&&!ids.includes(l[i]))ids.push(l[i]);
 let W=[];try{W=(await wdGet(ids,sig)).map(x=>wdFilm(x)).filter(Boolean)}catch(x){if(a1.status==='rejected')throw x}
 const pos=new Map(ids.map((x,i)=>['wd'+x,i])),n=norm(nome),forte=f=>[norm(f.title),norm(f.orig)].some(t=>t===n||t===norm(q)||(n.length>2&&t.startsWith(n+' '))),L=[];
 for(const f of[...(a1.value||[]),...W])if(!L.some(x=>x.src===f.src||(norm(x.title)===norm(f.title)&&x.year===f.year)))L.push(f);
 const nota=(f,i)=>(forte(f)?0:pos.has(f.src)?100+pos.get(f.src):200+i)-(yr&&Math.abs(f.year-yr)<=1?300:0);
 return L.map((f,i)=>[f,nota(f,i),i]).sort((x,y)=>x[1]-y[1]||x[2]-y[2]).map(x=>x[0]).slice(0,16)}
async function porLink(k,sig){const wd=async h=>{const j=await jget(WD+'action=query&list=search&srlimit=3&srsearch='+encodeURIComponent('haswbstatement:'+h),sig);return(await wdGet((j.query?.search||[]).map(x=>x.title),sig)).map(e=>wdFilm(e,true)).filter(Boolean).slice(0,1)};
 if(k.tt)return(await searchFilms(k.tt,sig)).slice(0,1).map(f=>({...f,imdb:f.imdb||k.tt}));
 if(k.tm){if(!S.set.tmdb)return wd('P4947='+k.tm);const[u,h]=tm('/movie/'+k.tm);return[tmFilm(await jget(u,sig,h))]}
 const j=await jget(`https://${k.wl}.wikipedia.org/w/api.php?format=json&origin=*&action=query&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=`+encodeURIComponent(k.wt),sig);
 return(await wdGet(Object.values(j.query?.pages||{}).map(p=>p.pageprops?.wikibase_item).filter(Boolean),sig)).map(e=>wdFilm(e)).filter(Boolean)}
// resumo em português, para reconhecer o filme
async function sinopses(L,sig){const n=L.filter(f=>!f.sin&&f.pt).slice(0,16);if(!n.length)return;try{const j=await jget('https://pt.wikipedia.org/w/api.php?format=json&origin=*&action=query&prop=extracts&exintro=1&explaintext=1&exsentences=2&exlimit=20&titles='+encodeURIComponent(n.map(f=>f.pt).join('|')),sig),m={};
 for(const p of Object.values(j.query?.pages||{}))m[p.title]=p.extract;n.forEach(f=>{if(m[f.pt])f.sin=m[f.pt].replace(/\s+/g,' ').trim()})}catch(e){}}
function perguntar(t){t=String(t).trim();if(!t)return;const k=lerLink(t),exato=k.tt||k.tm||k.wl;
 B.msgs.push({eu:exato||k.url||k.site?'🔗 '+(k.q||'Link do filme'):t.slice(0,200)});B.msgs.push({k,q:k.q,st:'wait'});if(B.msgs.length>24)B.msgs.splice(0,2);bq='';const i=$('#cq');if(i)i.value='';
 responder(B.msgs[B.msgs.length-1]);rolar()}
async function responder(m){const k=m.k,sig=AbortSignal.timeout(30000);m.st='wait';drawChat();
 if(!k.tt&&!k.tm&&!k.wl&&norm(k.q).length<2){m.res=[];m.opaco=k.url;m.st='ok';return drawChat()}
 try{let R=[];if(k.tt||k.tm||k.wl){R=await porLink(k,sig);m.certo=R.length>0}
  if(!R.length&&norm(k.q).length>1)R=await buscaWeb(k.q,sig);
  m.res=R;m.st='ok';drawChat();const ult=()=>sheet===sChat&&m===B.msgs[B.msgs.length-1];if(ult())rolar();const y=$('#sb')?.scrollTop;await Promise.all([addPosters(R,sig),sinopses(R,sig)]);drawChat();if(ult()&&$('#sb').scrollTop===y)rolar()}
 catch(e){if(m.st==='ok')return;m.st='err';m.err=!navigator.onLine?'Você está sem internet.':e.status===429?'Muitas pesquisas seguidas. Espere um minuto e tente de novo.':e.status===401?'A chave do TMDB não foi aceita. Confira em Configurações.':'A pesquisa não respondeu.';drawChat()}}
async function pegar(f){if(B.busy)return;B.busy=f;drawChat();const mode=B.mode,cat=B.cat;let x=f;
 try{if(x.src)try{x=await detail(x,AbortSignal.timeout(20000))}catch(e){toast('Não consegui trazer todos os dados do filme.')}
  if(!S.films.some(y=>same(y,x)&&temCapa(y)))x=await acharCapa(x)}finally{B.busy=null}
 if(sheet!==sChat)return;const ja=S.films.find(y=>same(y,x));
 if(mode==='log'&&D){idaP();if(ja||temCapa(x))return useFilm(ja||x);NF={x,ok:useFilm};return open_(sCapa)}
 const por=y=>{snap();const[g]=addFilm(y,cat);save();idaP();capaSoon();toast(`"${g.title}" adicionado em ${C(g.cat).name}.`,true)};
 if(!ja&&!temCapa(x)){NF={x,ok:y=>{open_(sChat);por(y);drawChat()}};return open_(sCapa)}
 por(x);drawChat()}
/* volta do site: compartilhado ou copiado */
function trazer(t){const p=idaL();idaP();if(p?.mode==='data'&&F(p.fid)){const k=lerLink(t);return openFind('data',k.tt||k.q||F(p.fid).title,p.fid)}
 if(p?.mode==='log'&&(D||p.D)){D??=p.D;B.mode='log'}else if(p)B.mode='add';else if(sheet!==sChat)B.mode='add';
 if(p?.cat&&C(p.cat))B.cat=p.cat;abreChat(B.mode,t)}
let clipU='';
async function colar(auto){let t='';try{if(auto&&(await navigator.permissions.query({name:'clipboard-read'})).state!=='granted')return;t=(await navigator.clipboard.readText()).trim()}
 catch(e){if(!auto){toast('O navegador não deixou ler o link copiado. Segure o dedo no campo e escolha Colar.');$('#cq')?.focus()}return}
 const k=lerLink(t);if(auto){if(t===clipU||!(k.tt||k.tm||k.wl)||!idaL())return}else if(!t||t.length>600)return toast('Copie primeiro o link do filme no site.');
 clipU=t;trazer(t)}
// voltou do site com o link copiado: se o navegador já tem permissão, o app lê sozinho
let volT=0;const voltou=()=>{if(document.hidden||!idaL()||![sChat,sFind].includes(sheet))return;clearTimeout(volT);volT=setTimeout(()=>colar(true),350)};
addEventListener('focus',voltou);document.addEventListener('visibilitychange',voltou);
// teclado do celular aberto: a conversa encolhe para o campo não ficar escondido
window.visualViewport?.addEventListener('resize',()=>{const v=visualViewport,h=innerHeight-v.height;$('#ov').style.bottom=sheet===sChat&&v.scale===1&&h>120?h+'px':''});
const buA={
 chat:()=>abreChat(D&&sheet===sFind&&Q?.mode==='log'?'log':'add',Q?.q?.trim()||''),benvia:()=>perguntar(bq),bdenovo:v=>responder(B.msgs[+v]),bmais:v=>{B.msgs[+v].n=99;drawChat()},
 bpega:v=>{const[i,j]=v.split(':');pegar(B.msgs[+i].res[+j])},bmanual:v=>{const m=B.msgs[+v];pegar({title:m.q,genres:[],imdb:m.k.tt||''})},colar:()=>colar(),
 // sai para o site (o link abre sozinho): guarda onde a pessoa estava
 fora:()=>{const d=sheet===sFind&&Q?.mode==='data',log=d?false:sheet===sFind?Q?.mode==='log':B.mode==='log';idaP({mode:d?'data':log?'log':'add',cat:B.cat,fid:d?Q.fid:'',D:log?D:null});
  if(sheet===sChat&&!B.msgs[B.msgs.length-1]?.info){B.msgs.push({info:comoVolta});setTimeout(()=>{drawChat();$('#sb').scrollTop=1e6},300)}}};
