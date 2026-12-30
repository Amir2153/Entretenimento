/* ---------- filmes e jogos repetidos ----------
   Cada filme ou jogo guarda em si mesmo: nd = com quem já foi comparado e mantido; ids = os que foram unificados nele.
   Assim as escolhas sincronizam junto com o registro, e sane() religa partidas que ainda chegarem com o id antigo. */
const dNome=s=>{s=String(s??'').replace(/\(\d{4}\)/g,' ');const n=norm(s)||s.trim().toLowerCase();return n.replace(/^(os?|as?|the|uma?) (?=.)/,'')};
const dCapa=x=>{if(x.foto)return x.foto;const u=src(x.poster);if(!u)return'';const m=u.match(/wikimedia\.org\/.*?\/[0-9a-f]\/[0-9a-f]{2}\/([^/?]+)/);let n=m?m[1]:u;try{n=decodeURIComponent(n)}catch(e){}return n};
const dSub=s=>{const m=String(s).match(/^(.+?)(?::| [–-] )/);return m?m[1]:''};
const dAno=(x,y)=>!x.year||!y.year||Math.abs(x.year-y.year)<=1;
const dKeys={
 filme:f=>[['id',f.imdb&&'i'+f.imdb],['id',f.src&&'s'+f.src],['nome',dNome(f.title)],['en',f.en&&dNome(f.en.replace(/\([^)]*\)/g,''))],['en',dNome(f.title)],['capa',dCapa(f)],['sub',f.year&&f.year+dNome(dSub(f.title)||f.title)]],
 jogo:g=>[['nome',dNome(g.name)],['nome',ptg(g.name)&&dNome(ptg(g.name))],['ver',g.ver&&dNome(g.ver)],['ver',dNome(g.name)],['capa',dCapa(g)]]};
const dList=k=>k==='filme'?S.films:S.games,dGet=(k,id)=>dList(k).find(x=>x.id===id),dTit=x=>x.title??x.name;
const dOk=(x,y)=>[y.id,...(y.ids||[])].some(i=>x.nd?.includes(i))||[x.id,...(x.ids||[])].some(i=>y.nd?.includes(i));
const DR={id:'Mesmo filme no cadastro',nome:'Mesmo nome',en:'Mesmo filme, com nomes diferentes',ver:'Mesmo jogo, com nomes diferentes',sub:'Mesmo filme, com e sem subtítulo',capa:'Mesma imagem'},DO=['id','nome','en','ver','sub','capa'];
function dups(k){const B=new Map(),pai=new Map(),L=dList(k),why=new Map();
 for(const x of L)for(const[t,v]of dKeys[k](x))if(v){const c=t+'|'+v;if(!B.has(c))B.set(c,new Set());B.get(c).add(x)}
 const raiz=x=>{while(pai.has(x))x=pai.get(x);return x},P=[];
 for(const[c,s]of B){if(s.size<2)continue;const t=c.slice(0,c.indexOf('|')),X=[...s];
  for(let i=0;i<X.length;i++)for(let j=i+1;j<X.length;j++){const x=X[i],y=X[j];if(dOk(x,y)||(t==='en'&&!dAno(x,y))||(t==='sub'&&dSub(x.title)&&dSub(y.title)))continue;P.push([x,t]);const a=raiz(x),b=raiz(y);if(a!==b)pai.set(b,a)}}
 for(const[x,t]of P){const r=raiz(x);if(!why.has(r))why.set(r,new Set());why.get(r).add(t)}
 return[...why].map(([r,w])=>{const X=L.filter(x=>raiz(x)===r);return{k,L:X,w:DR[DO.find(t=>w.has(t))]+(w.has('capa')&&!w.has('id')&&w.size>1?' e mesma imagem':''),ano:X.some(x=>X.some(y=>!dAno(x,y)))}})}
const dupN=k=>(k?[k]:['filme','jogo']).reduce((n,k)=>n+dups(k).length,0);
function dupNote(k){const f=k!=='jogo'?dups('filme').length:0,j=k!=='filme'?dups('jogo').length:0;if(!f&&!j)return'';
 return`<div class="note dupn" role="status"><span><b>⚠ ${[f&&pl(f,'filme','filmes'),j&&pl(j,'jogo','jogos')].filter(Boolean).join(' e ')}</b> ${f+j===1?'parece repetido':'parecem repetidos'}.</span><button ${a('dups',k||'')}>Resolver</button></div>`}
/* telas */
let DK='',UN=null;
const dLogs=(k,x)=>S.logs.filter(l=>l[k==='filme'?'filmId':'gameId']===x.id);
const dPo=(k,x)=>k==='filme'?poster(x,'g'):gpo(x,'g');
const dMeta=(k,x)=>{const n=dLogs(k,x).length;return[[x.year||'',x.min?hm(x.min):''].filter(Boolean).join(' · '),k==='filme'?C(x.cat).icon+' '+C(x.cat).name:x.off?'fora do rodízio':'',n?pl(n,k==='filme'?'registro':'partida',k==='filme'?'registros':'partidas'):k==='filme'?'sem registro com data':'nenhuma partida'].filter(Boolean).map(esc).join('<br>')};
const dTodos=n=>n===2?'os dois':'todos';
function sDup(){const G=(DK?[DK]:['filme','jogo']).flatMap(dups);
 return{full:G.length>1,t:'Repetidos',b:G.length?`<p class="mut" style="margin-bottom:14px"><b>Unificar</b> junta tudo em um só e soma o histórico. <b>Manter</b> guarda como está e não avisa mais.</p>${G.map(g=>{const v=g.k+':'+g.L.map(x=>x.id).join(',');
  return`<section class="card dg"><h3>${g.k==='jogo'?'🎲':'🍿'} ${g.w}</h3>${g.ano?'<p class="mut sm">Os anos são diferentes: podem ser versões diferentes.</p>':''}<div class="di">${g.L.map(x=>`<div>${dPo(g.k,x)}<b>${esc(dTit(x))}</b><span class="mut sm">${dMeta(g.k,x)}</span><button class="link" ${a(g.k==='filme'?'film':'game',x.id)}>Abrir</button><button class="link del" ${a('dupdel',g.k+':'+x.id)} aria-label="Excluir ${esc(dTit(x))}">Excluir este</button></div>`).join('')}</div><div class="btns"><button class="btn p" ${a('dupuni',v)}>Unificar</button><button class="btn" ${a('dupok',v)}>Manter ${dTodos(g.L.length)}</button></div></section>`}).join('')}`:empty('Nada repetido.')}}
const dSep=v=>{const i=v.indexOf(':'),k=v.slice(0,i);return[k,v.slice(i+1).split(',').map(id=>dGet(k,id)).filter(Boolean)]};
// quem tem mais dados e histórico vem sugerido
const dPeso=(k,x)=>dLogs(k,x).length*10+(x.foto||x.poster?4:0)+(x.min?2:0)+(x.year?1:0)+(x.imdb||x.ver?1:0);
const dCat=(L,x)=>L.find(y=>C(y.cat).kind==='visto')?.cat||x.cat;
function sUni(){const{k,fora}=UN,L=UN.ids.map(id=>dGet(k,id)).filter(Boolean),J=L.filter(x=>!fora.includes(x.id)),x=J.find(x=>x.id===UN.fica)||J[0];if(!x)return{bk:'dups1',t:'Unificar',b:empty('Este item não existe mais.')};UN.fica=x.id;
 const R=J.flatMap(y=>dLogs(k,y)),dd=[...new Set(R.filter(l=>R.some(m=>m!==l&&m.date===l.date)).map(l=>l.date))];
 return{bk:'dups1',t:'Qual deve ficar?',b:`<p class="mut" style="margin-bottom:12px">O nome e a capa serão os do escolhido. O que faltar nele vem do outro.</p><div class="list" style="margin-bottom:16px">${L.map(y=>{const no=fora.includes(y.id);return`<div class="row"><button class="g un" ${no?'disabled':''} aria-pressed="${y===x}" ${a('dupfica',y.id)}>${k==='filme'?poster(y):gpo(y)}<span class="g" style="${no?'opacity:.5':''}"><b>${esc(dTit(y))}</b><span class="mut sm">${dMeta(k,y)}</span></span>${y===x?svg0('check'):''}</button>${L.length>2?`<button class="link" ${a('dupfora',y.id)}>${no?'Juntar':'Deixar de fora'}</button>`:''}</div>`}).join('')}</div>
 <div class="card"><b>Como fica</b><p>${esc(dTit(x))}${k==='filme'?`, em ${esc(C(dCat(J,x)).icon+' '+C(dCat(J,x)).name)}`:''}, com ${R.length?pl(R.length,k==='filme'?'registro':'partida',k==='filme'?'registros':'partidas')+' no histórico':'nenhum '+(k==='filme'?'registro com data':'registro de partida')}.</p></div>${dd.length?`<p class="mut sm" style="margin-top:10px">Há mais de um registro em ${dd.slice(0,3).map(fd).join(', ')}. Todos serão mantidos. Se for a mesma ocasião, exclua um deles depois, pelo histórico.</p>`:''}`,f:`<button class="btn p w" ${J.length<2?'disabled':''} ${a('dupgo')}>Unificar em um só</button>`}}
function unificar(k,x,O){const film=k==='filme',id=film?'filmId':'gameId',old=new Set(O.map(o=>o.id)),L=[x,...O];
 if(film)x.cat=dCat(L,x);
 for(const o of O){for(const c of film?['year','min','src','imdb','cls','en']:['year','min','pmin','pmax','tmin','tmax','age','ver','en'])if(!x[c]&&o[c])x[c]=o[c];
  if(!x.foto&&!x.poster){if(o.poster)x.poster=o.poster;if(o.foto)x.foto=o.foto}
  if(film&&!x.genres.length)x.genres=o.genres;if(o.added&&(!x.added||o.added<x.added))x.added=o.added;if((o.skip||'')>(x.skip||''))x.skip=o.skip}
 if(film){if(C(x.cat).kind==='fila')x.pos=Math.min(...L.filter(y=>C(y.cat).kind==='fila').map(y=>y.pos))}
 else{x.pos=Math.min(...L.map(y=>y.pos));if(L.some(y=>!y.off))delete x.off}
 delete x.np;x.ids=[...new Set([...(x.ids||[]),...O.flatMap(o=>[o.id,...(o.ids||[])])])];
 const nd=[...new Set(L.flatMap(y=>y.nd||[]))].filter(i=>!old.has(i)&&i!==x.id);if(nd.length)x.nd=nd;else delete x.nd;
 for(const l of S.logs)if(l[id]===x.id||old.has(l[id])){l[id]=x.id;l.title=dTit(x)}
 if(film)S.films=S.films.filter(f=>!old.has(f.id));else{for(const d in S.plan)if(old.has(S.plan[d]))S.plan[d]=x.id;S.games=S.games.filter(g=>!old.has(g.id))}}
const dFim=m=>{if(!save())return redraw();if(dupN(DK)){open_(sDup);toast(m,true)}else close_(()=>toast(m,true))};
const dupA={
 dups:v=>{DK=v;open_(sDup)},dups1:()=>open_(sDup),
 dupok:v=>{const[,L]=dSep(v);if(L.length<2)return redraw();snap();L.forEach((x,i)=>{const r=L.slice(i+1).map(y=>y.id);if(r.length)x.nd=[...new Set([...(x.nd||[]),...r])]});dFim(`Mantive ${dTodos(L.length)}. Não aviso mais sobre eles.`)},
 dupdel:v=>{const[k,[x]]=dSep(v);if(!x)return redraw();const n=dLogs(k,x).length;snap();if(k==='filme')S.films=S.films.filter(f=>f!==x);else S.games=S.games.filter(g=>g!==x);dFim(`"${dTit(x)}" excluído.${n?' Os registros continuam no histórico.':''}`)},
 dupuni:v=>{const[k,L]=dSep(v);if(L.length<2)return redraw();UN={k,ids:L.map(x=>x.id),fora:[],fica:[...L].sort((x,y)=>dPeso(k,y)-dPeso(k,x))[0].id};open_(sUni)},
 dupfica:v=>{UN.fica=v;redraw()},dupfora:v=>{UN.fora=UN.fora.includes(v)?UN.fora.filter(x=>x!==v):[...UN.fora,v];redraw()},
 dupgo:()=>{const{k,fora,fica}=UN,L=UN.ids.filter(i=>!fora.includes(i)).map(i=>dGet(k,i)).filter(Boolean),x=L.find(x=>x.id===fica);if(!x||L.length<2)return redraw();snap();unificar(k,x,L.filter(y=>y!==x));dFim(`Unificado em "${dTit(x)}".`)}};
