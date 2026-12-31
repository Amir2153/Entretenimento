'use strict';
const KEY='entretenimento.v1', PREV='entretenimento.anterior', VER='1.6';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const dt=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const today=()=>iso(new Date());
const addD=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const DIAS=['domingo','segunda','terça','quarta','quinta','sexta','sábado'],DS=['dom','seg','ter','qua','qui','sex','sáb'];
const MS=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const fd=s=>{const d=dt(s);return `${d.getDate()} ${MS[d.getMonth()]}`+(d.getFullYear()!==new Date().getFullYear()?` ${d.getFullYear()}`:'')};
const quando=s=>s===today()?'hoje':s===addD(today(),-1)?'ontem':s===addD(today(),1)?'amanhã':`${DS[dt(s).getDay()]}, ${fd(s)}`;
const hm=m=>{m=Math.round(m||0);const h=Math.floor(m/60),r=m%60;return h?(r?`${h}h${pad(r)}`:`${h}h`):`${r} min`};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
const sum=(a,f)=>a.reduce((t,x)=>t+(f(x)||0),0);

const seed=()=>({v:3,ready:false,people:[],
 types:[
  {id:'casa',name:'Filme em casa',icon:'🍿',kind:'filme',tela:true},
  {id:'cinema',name:'Cinema',icon:'🎬',kind:'filme',tela:true},
  {id:'mesa',name:'Jogo de tabuleiro',icon:'🎲',kind:'jogo',tela:false},
  {id:'video',name:'Videogame',icon:'🎮',kind:'video',tela:true},
  {id:'parque',name:'Parque',icon:'🌳',kind:'passeio',tela:false},
  {id:'esporte',name:'Esporte',icon:'⚽',kind:'outro',tela:false}],
 cats:[
  {id:'quero',name:'Queremos assistir',icon:'🍿',kind:'fila'},
  {id:'pref',name:'Preferidos',icon:'❤️',kind:'fila'},
  {id:'filhos',name:'Para os filhos conhecerem',icon:'🧒',kind:'fila'},
  {id:'ideia',name:'Ideário',icon:'💡',kind:'guardar'},
  {id:'visto',name:'Já assistidos',icon:'✅',kind:'visto'}],
 films:[],games:[],logs:[],plan:{},
 set:{porSemana:2,diasJogo:[2],inicioSemana:0,limPessoa:0,limPor:{},limFamilia:0,tmdb:'',tema:'auto',ultBackup:'',backupDias:14,sugIdade:1,nao:[]}});

function sane(o){ // aceita só um backup com o formato esperado
 if(!o||typeof o!=='object'||!Array.isArray(o.logs)||!Array.isArray(o.films)||!Array.isArray(o.people))return null;
 const b=seed(),arr=k=>(Array.isArray(o[k])?o[k]:b[k]).filter(x=>x&&typeof x==='object'&&x.id);
 const r={...b,...o,set:{...b.set,...(o.set||{})},plan:{...(o.plan||{})}};
 for(const k of['people','types','cats','films','games','logs'])r[k]=arr(k);
 r.logs=r.logs.filter(l=>/^\d{4}-\d\d-\d\d$/.test(l.date)).map(l=>({...l,min:Math.max(0,+l.min||0),people:Array.isArray(l.people)?l.people:[]}));
 if(!(o.v>=2)&&!r.types.some(t=>t.id==='esporte'||/^esporte/.test(norm(t.name))))r.types.push(b.types.find(t=>t.id==='esporte')); // tipo novo da 1.2
 if(!(o.v>=3)){ // O Senhor dos Anéis: duração das versões estendidas
  for(const[tt,de,pa]of[['tt0120737',178,228],['tt0167261',179,235],['tt0167260',201,263]]){const ids=new Set(r.films.filter(f=>f&&f.imdb===tt).map(f=>{if(Math.abs((+f.min||0)-de)<=2)f.min=pa;return f.id}));r.logs.forEach(l=>{if(ids.has(l.filmId)&&Math.abs(l.min-de)<=2)l.min=pa})}
  r.films.forEach(f=>{delete f.np})}
 r.v=3;
 for(const t of b.types)if(!r.types.some(x=>x.id===t.id))r.types.push({...t,off:true});
 for(const k of['fila','visto'])if(!r.cats.some(c=>c.kind===k))r.cats.push({...b.cats.find(c=>c.kind===k),id:uid()});
 const ok=new Set(r.cats.map(c=>c.id));r.films.forEach((f,i)=>{if(!ok.has(f.cat))f.cat=r.cats[0].id;if(typeof f.pos!=='number')f.pos=i;f.min=+f.min||0;f.genres=Array.isArray(f.genres)?f.genres:[]});
 r.games.forEach((g,i)=>{if(typeof g.pos!=='number')g.pos=i;g.min=+g.min||0});
 // registro que ainda aponta para um filme ou jogo já unificado (veio de outro aparelho): religa ao que ficou
 for(const[c,k]of[['films','filmId'],['games','gameId']]){const viv=new Set(r[c].map(x=>x.id)),m=new Map();for(const x of r[c])if(Array.isArray(x.ids))for(const i of x.ids)if(!viv.has(i))m.set(i,x);
  if(!m.size)continue;for(const l of r.logs){const x=m.get(l[k]);if(x){l[k]=x.id;l.title=x.title??x.name}}
  if(c==='games')for(const d in r.plan)if(m.has(r.plan[d]))r.plan[d]=m.get(r.plan[d]).id}
 return r}
let S=seed(),loadErr=false;
function load(){try{const t=localStorage.getItem(KEY);if(t){const s=sane(JSON.parse(t));if(s)S=s;else loadErr=true}}catch(e){loadErr=true}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));syncMark();return true}catch(e){toast('Não consegui salvar: o espaço do celular acabou. Faça um backup agora.');return false}}
let undoSnap=null;
const snap=()=>{undoSnap=JSON.stringify(S)};

const T=id=>S.types.find(t=>t.id===id)||{id,name:'Outro',icon:'✨',kind:'passeio',tela:false};
const F=id=>S.films.find(f=>f.id===id), G=id=>S.games.find(g=>g.id===id), C=id=>S.cats.find(c=>c.id===id);
const people=()=>S.people.filter(p=>!p.off), types=()=>S.types.filter(t=>!t.off);
const catV=()=>S.cats.find(c=>c.kind==='visto'), catF=()=>S.cats.find(c=>c.kind==='fila');
const kindOf=l=>T(l.type).kind;

const wkStart=s=>{const w=dt(s).getDay();return addD(s,-((w-S.set.inicioSemana+7)%7))};
const inR=(l,a,b)=>l.date>=a&&l.date<b;
const imdbUrl=f=>/^tt\d+$/.test(f.imdb||'')?`https://www.imdb.com/title/${f.imdb}/`:`https://www.imdb.com/find/?s=tt&q=${encodeURIComponent(f.title)}`;
const byPos=(a,b)=>a.pos-b.pos;
const queue=()=>S.films.filter(f=>C(f.cat)?.kind==='fila').sort(byPos);
const homeWeek=()=>{const a=wkStart(today()),b=addD(a,7);return S.logs.filter(l=>kindOf(l)==='filme'&&l.type!=='cinema'&&inR(l,a,b))};
function filmPlan(){ // esta semana = meta menos o que já foi visto em casa; depois, blocos de N
 const n=S.set.porSemana,done=homeWeek(),q=queue(),w0=wkStart(today());
 let i=Math.max(0,n-done.length);const out=[{start:w0,done,films:q.slice(0,i)}];
 for(let k=1;i<q.length;k++,i+=n)out.push({start:addD(w0,7*k),done:[],films:q.slice(i,i+n)});
 return out}
const lastPlay=g=>S.logs.reduce((m,l)=>l.gameId===g.id&&l.date>m?l.date:m,'');
const rot=()=>S.games.filter(g=>!g.off).map(g=>{const l=lastPlay(g),s=g.skip||'';return{g,k:l>s?l:s}}).sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:a.g.pos-b.g.pos).map(x=>x.g);
function gamePlan(n=6){
 let q=rot();if(!q.length||!S.set.diasJogo.length)return[];
 const out=[];let d=today();
 if(S.logs.some(l=>l.date===d&&kindOf(l)==='jogo'))d=addD(d,1);
 for(let i=0;i<400&&out.length<n;i++,d=addD(d,1)){
  if(!S.set.diasJogo.includes(dt(d).getDay()))continue;
  const o=q.find(g=>g.id===S.plan[d]),g=o||q[0];
  q=[...q.filter(x=>x!==g),g];out.push({date:d,g,fixed:!!o})}
 return out}
const limOf=id=>S.set.limPor[id]??S.set.limPessoa;
function videoWeek(date=today(),skipLog){
 const a=wkStart(date),b=addD(a,7),L=S.logs.filter(l=>kindOf(l)==='video'&&l.id!==skipLog&&inR(l,a,b));
 return{total:sum(L,l=>l.min),by:Object.fromEntries(S.people.map(p=>[p.id,sum(L.filter(l=>l.people.includes(p.id)),l=>l.min)]))}}

/* ---------- busca de filmes ---------- */
const WD='https://www.wikidata.org/w/api.php?format=json&origin=*&';
const FT=new Set(['Q11424','Q202866','Q29168811','Q24869','Q506240','Q20650540','Q24862','Q93204','Q18011172','Q17517379','Q226730','Q13593818','Q31235','Q24865','Q459290','Q28026639','Q229390','Q2484376','Q157443','Q130232','Q188473','Q319221','Q20656232','Q1054574','Q471839']);
async function jget(u,sig,h,again=true){
 const r=await fetch(u,{signal:sig,headers:h});
 if(r.status===429&&again){await new Promise(k=>setTimeout(k,1e3*Math.min(10,+r.headers.get('retry-after')||3)));return jget(u,sig,h,false)} // o site pediu para esperar
 if(!r.ok){const e=new Error('http '+r.status);e.status=r.status;throw e}return r.json()}
const tm=(p,q='')=>{const k=S.set.tmdb.trim(),v4=k.length>40;return['https://api.themoviedb.org/3'+p+'?language=pt-BR'+q+(v4?'':'&api_key='+encodeURIComponent(k)),v4?{Authorization:'Bearer '+k}:undefined]};
const ttOf=q=>(String(q).match(/\btt\d{6,10}\b/)||[])[0]||'';
const tmFilm=m=>({src:'tm'+m.id,title:m.title,orig:m.original_title,year:+(m.release_date||'').slice(0,4)||0,min:0,genres:[],poster:m.poster_path||'',sin:m.overview||''});
async function searchFilms(q,sig){
 const tt=ttOf(q);
 if(S.set.tmdb){const[u,h]=tt?tm('/find/'+tt,'&external_source=imdb_id'):tm('/search/movie','&include_adult=false&query='+encodeURIComponent(q));
  const j=await jget(u,sig,h);return(j.results||j.movie_results||[]).slice(0,15).map(tmFilm)}
 if(tt){const j=await jget(WD+'action=query&list=search&srlimit=3&srsearch='+encodeURIComponent('haswbstatement:P345='+tt),sig);
  return(await wdGet((j.query?.search||[]).map(x=>x.title),sig)).map(e=>wdFilm(e,true)).filter(Boolean)}
 return wdSearch(q,sig,'P31=Q11424|P31=Q202866|P31=Q29168811|P31=Q24869|P31=Q506240|P31=Q20650540',wdFilm)}
const searchGames=(q,sig)=>wdSearch(q,sig,'P31=Q131436|P31=Q3244175|P31=Q142714|P31=Q3177859',wdGame);
async function wdSearch(q,sig,P,map){
 const rs=await Promise.allSettled([
  jget(WD+'action=wbsearchentities&type=item&language=pt&uselang=pt&limit=25&search='+encodeURIComponent(q),sig),
  jget(WD+'action=query&list=search&srlimit=20&srsearch='+encodeURIComponent(q+' haswbstatement:'+P),sig)]);
 if(rs.every(r=>r.status==='rejected'))throw rs[0].reason;
 const ids=[...new Set([...(rs[0].value?.search||[]).map(x=>x.id),...(rs[1].value?.query?.search||[]).map(x=>x.title)])].filter(x=>/^Q\d+$/.test(x)).slice(0,45);
 return(await wdGet(ids,sig)).map(e=>map(e)).filter(Boolean).sort((a,b)=>score(b,q)-score(a,q)).slice(0,15)}
const wdGet=async(ids,sig)=>ids.length?Object.values((await jget(WD+'action=wbgetentities&props=labels|claims|sitelinks&languages=pt-br|pt|mul|en&ids='+ids.join('|'),sig)).entities||{}):[];
const wdName=e=>{const L=e.labels||{};return(L['pt-br']||L.pt)?.value||(e.sitelinks?.ptwiki?.title||'').replace(/ \([^)]*\)$/,'')||(L.mul||L.en)?.value||''};
const wdMin=d=>{const u=(''+d.unit).split('/').pop();return Math.round(Math.abs(+d.amount)*(u==='Q25235'?60:u==='Q11574'?1/60:1))};
const GT=new Set(['Q131436','Q3244175','Q142714','Q3177859','Q1368898','Q1191150']);
function wdGame(e){
 if(!vals(e,'P2339').length&&!vals(e,'P31').some(v=>GT.has(v.id)))return null;
 const title=wdName(e);return title?{src:'wd'+e.id,title,orig:(e.labels.mul||e.labels.en)?.value||'',year:0,min:Math.max(0,...vals(e,'P2047').map(wdMin)),genres:[],en:e.sitelinks?.enwiki?.title||'',links:Object.keys(e.sitelinks||{}).length}:null}
const score=(f,q)=>{const n=norm(q),t=norm(f.title),o=norm(f.orig);return(t===n||o===n?120:t.startsWith(n)||o.startsWith(n)?60:(' '+t+' '+o+' ').includes(' '+n+' ')?45:0)+Math.min(f.links||0,100)};
const vals=(e,p)=>{const c=(e.claims?.[p]||[]).filter(x=>x.rank!=='deprecated'&&x.mainsnak?.datavalue);const b=c.filter(x=>x.rank==='preferred');return(b.length?b:c).map(x=>x.mainsnak.datavalue.value)};
function wdFilm(e,any){
 if(!any&&!vals(e,'P31').some(v=>FT.has(v.id)))return null;
 const title=wdName(e);if(!title)return null;
 const ds=vals(e,'P577').map(v=>v.time.slice(1,11)).sort(),y=ds.map(x=>+x.slice(0,4)).filter(Boolean),d=vals(e,'P2047')[0],L=e.labels;
 return{src:'wd'+e.id,title,orig:(L.en||L.mul)?.value||'',year:y.length?Math.min(...y):0,min:d?wdMin(d):0,genres:thQ(vals(e,'P136').map(v=>v.id),vals(e,'P31').map(v=>v.id)),en:e.sitelinks?.enwiki?.title||'',pt:e.sitelinks?.ptwiki?.title||'',date:ds[0]||'',poster:'',imdb:vals(e,'P345')[0]||'',links:Object.keys(e.sitelinks||{}).length}}
async function detail(f,sig){ // completa duração, gêneros e capa do filme escolhido
 if(f.src.startsWith('tm')){const[u,h]=tm('/movie/'+f.src.slice(2));const m=await jget(u,sig,h);
  return{...f,min:m.runtime||0,genres:(m.genres||[]).map(g=>g.name),poster:m.poster_path||f.poster,imdb:m.imdb_id||f.imdb||''}}
 if(!f.poster&&f.en){f={...f};await addPosters([f],sig)}
 return f}

/* ---------- CSV ---------- */
function parseCSV(t){
 t=t.replace(/^\ufeff/,'');const l1=t.split(/\r?\n/).find(x=>x.trim())||'';
 const cnt=c=>l1.split(c).length,sep=[';','\t',','].sort((a,b)=>cnt(b)-cnt(a))[0],R=[];let r=[],c='',q=false;
 for(let i=0;i<t.length;i++){const x=t[i];
  if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}
  else if(x==='"'&&!c.trim()){q=true;c=''}
  else if(x===sep){r.push(c.trim());c=''}
  else if(x==='\n'||x==='\r'){if(x==='\r'&&t[i+1]==='\n')i++;r.push(c.trim());c='';if(r.some(Boolean))R.push(r);r=[]}
  else c+=x}
 r.push(c.trim());if(r.some(Boolean))R.push(r);return R}
const HD={wd:['wikidata'],capa:['capa'],title:['titulo','nome','filme','jogo','title','name','titulo do filme','nome do filme','nome do jogo'],year:['ano','year','lancamento'],imdb:['const','imdb'],min:['runtime mins','duracao','minutos','duracao min','duration','runtime','tempo','min'],cat:['categoria','lista','category','status'],genres:['genero','generos','genre','genres']};
const mins=s=>{s=String(s||'').toLowerCase().trim();let m=s.match(/^(\d+)\s*(?:h|:)\s*(\d*)/);return m?+m[1]*60+(+m[2]||0):+(s.match(/\d+/)||[0])[0]};
function csvItems(t){
 const R=parseCSV(t);if(!R.length)return[];
 const h=R[0].map(norm),ix={};for(const k in HD)ix[k]=h.findIndex(x=>HD[k].includes(x));
 const head=ix.title>=0;
 const oneCol=!head&&!R.some(r=>/^\d+\s*(min|h.*)?$/i.test(r[1]||''));
 // lista simples de nomes: uma vírgula dentro do título não vira coluna
 if(oneCol)return t.replace(/^\ufeff/,'').split(/\r?\n/).map(x=>({title:x.trim().replace(/[;,\t]+$/,'').replace(/^"|"$/g,''),year:0,min:0,cat:'',genres:[]})).filter(x=>x.title);
 if(!head){ix.title=0;ix.year=ix.min=ix.cat=ix.genres=ix.imdb=ix.wd=ix.capa=-1;if(R.some(r=>/^(18|19|20)\d\d$/.test(r[1]||'')))ix.year=1;else if(R.some(r=>/^\d+/.test(r[1]||'')))ix.min=1}
 return R.slice(head?1:0).map(r=>({title:r[ix.title]||'',year:+(((r[ix.year]||'').match(/\d{4}/)||[0])[0]),min:mins(r[ix.min]),cat:r[ix.cat]||'',imdb:ttOf(r[ix.imdb]||''),poster:/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(r[ix.capa]||'')?r[ix.capa]:'',src:/^Q\d+$/.test(r[ix.wd]||'')?'wd'+r[ix.wd]:'',genres:(r[ix.genres]||'').split(/[,|/]/).map(x=>x.trim()).filter(Boolean)})).filter(x=>x.title)}
const toCSV=R=>'\ufeff'+R.map(r=>r.map(c=>{c=String(c??'');return/[";\n\r]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(';')).join('\r\n');
async function readText(file){const b=await file.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){return new TextDecoder('windows-1252').decode(b)}}
