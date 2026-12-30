/* ---------- configurações ---------- */
const kinds={fila:'Entra na fila',guardar:'Fica guardado',visto:'Já assistido'};
const tkinds={filme:'Filme',jogo:'Jogo com rodízio',video:'Só tempo',passeio:'Passeio',outro:'Outro'};
const navr=(act,t,s,v)=>`<button class="row" ${a(act,v)}><span class="g"><b>${t}</b>${s?`<span class="mut sm">${s}</span>`:''}</span>${svg0('next')}</button>`;
function sSet(){return{t:'Configurações',b:`<div class="list" style="margin-bottom:20px">
 ${navr('sub','Usar em vários aparelhos',LK?(sy.st==='err'?'⚠ '+esc(sy.err):'Ligado · código '+grupo()):'Os mesmos registros nos celulares e no computador','sync')}
 ${navr('sub','Família',people().map(p=>esc(p.name)).join(', '),'people')}
 ${navr('sub','Categorias de filmes',pl(S.cats.length,'categoria','categorias'),'cats')}
 ${navr('sub','Tipos de atividade',pl(types().length,'tipo','tipos'),'types')}
 ${navr('sub','Limites de videogame',S.set.limPessoa||S.set.limFamilia||Object.values(S.set.limPor).some(Boolean)?'Definidos':'Sem limite','limits')}
 ${navr('sub','Pesquisa de filmes',S.set.tmdb?'TMDB':'Wikidata','tmdb')}
 ${navr('dups','Filmes e jogos repetidos',dupN()?pl(dupN(),'caso para resolver','casos para resolver'):'Nenhum','')}
 <button class="row" ${a('capas')}><span class="g"><b>Baixar as capas</b><span class="mut sm" id="capn">${capaTxt()}</span></span></button></div>
 <div class="f"><div class="lb">Dias de jogos na família</div><div class="chips">${DS.map((d,i)=>chip(S.set.diasJogo.includes(i),'gday',i,cap(d))).join('')}</div></div>
 <div class="f"><div class="lb">A semana começa</div><div class="chips">${chip(S.set.inicioSemana===0,'wst',0,'No domingo')}${chip(S.set.inicioSemana===1,'wst',1,'Na segunda')}</div></div>
 <div class="f"><div class="lb">Aparência</div><div class="chips">${[['auto','Igual ao celular'],['light','Clara'],['dark','Escura']].map(([k,t])=>chip(S.set.tema===k,'tema',k,t)).join('')}</div></div>
 <h2 style="margin:26px 0 10px">Backup</h2><p class="mut sm" style="margin-bottom:10px">${S.set.ultBackup?'Último: '+fd(S.set.ultBackup):'Nenhum backup ainda'}</p>
 <div class="btns one"><button class="btn p" ${a('backup')}>Fazer backup</button><button class="btn" ${a('restore')}>Restaurar backup</button></div>
 <h2 style="margin:26px 0 10px">Baixar listas em CSV</h2><div class="chips"><button class="chip" ${a('csvout','logs')}>Registros</button><button class="chip" ${a('csvout','films')}>Filmes</button><button class="chip" ${a('csvout','games')}>Jogos</button></div>
 <div style="margin-top:34px"><button class="btn d w" ${a('wipe')}>Apagar todos os dados</button></div><p class="mut sm" style="margin-top:14px;text-align:center">Versão ${VER}</p>`}}
function sBackup(){return{t:'Fazer backup',b:`<p style="margin-bottom:16px">O arquivo leva tudo: ${pl(S.logs.length,'registro','registros')}, ${pl(S.films.length,'filme','filmes')}, ${pl(S.games.length,'jogo','jogos')} e suas configurações.</p><div class="btns one">${navigator.canShare?`<button class="btn p" ${a('bkshare')}>Enviar para o Google Drive</button>`:''}<button class="btn" ${a('bkdown')}>Baixar no celular</button></div><p class="mut sm" style="margin-top:14px">Guarde uma cópia no Drive. O arquivo que fica só no celular se perde junto com ele.</p>`}}
function sPeople(){return{bk:D&&famLog?'voltalog':1,t:'Família',b:`<div class="list" style="margin-bottom:14px">${S.people.map(p=>`<div class="row">${pawn(pcol(p.id))}<input type="text" class="g" data-i="pn" data-id="${esc(p.id)}" value="${esc(p.name)}" aria-label="Nome" style="${p.off?'opacity:.5':''}"><button class="link" ${a('poff',p.id)}>${p.off?'Trazer de volta':'Remover'}</button></div>`).join('')}</div><p class="mut sm" style="margin-bottom:14px">Todos já vêm marcados em cada registro novo. Quem sai da família some dos botões, e os registros antigos continuam.</p><button class="btn w" ${a('padd')}>Adicionar pessoa</button>`}}
function sCats(){return{bk:1,t:'Categorias de filmes',b:`<div class="list" style="margin-bottom:14px">${S.cats.map(c=>`<button class="row" ${a('edcat',c.id)}><span class="em">${esc(c.icon)}</span><span class="g"><b>${esc(c.name)}</b><span class="mut sm">${kinds[c.kind]} · ${pl(S.films.filter(f=>f.cat===c.id).length,'filme','filmes')}</span></span>${svg0('next')}</button>`).join('')}</div><button class="btn w" ${a('edcat','')}>Nova categoria</button>`}}
function sTypes(){return{bk:1,t:'Tipos de atividade',b:`<div class="list" style="margin-bottom:14px">${S.types.map(t=>`<button class="row" ${a('edtype',t.id)} style="${t.off?'opacity:.55':''}"><span class="em">${esc(t.icon)}</span><span class="g"><b>${esc(t.name)}</b><span class="mut sm">${t.off?'Oculto':t.tela?'Conta como tempo de tela':'Fora da tela'}</span></span>${svg0('next')}</button>`).join('')}</div><button class="btn w" ${a('edtype','')}>Novo tipo</button>`}}
const EM={cat:['🍿','❤️','🧒','💡','✅','⭐','🎄','😂','😱','🦸','🐾','🚀','📖','⛪','🏆','👎'],type:['🌳','🎨','🎵','📚','🏖️','⛺','🚲','⚽','🏊','🎳','🎭','🏛️','🦁','🍕','🎡','🧩','📺','♟️','🎤','🏕️']};
let E=null;
function sEdit(){const c=E.what==='cat',o=E.o;return{bk:1,t:E.nw?(c?'Nova categoria':'Novo tipo'):esc(o.name),b:`<div class="f"><label for="en">Nome</label><input type="text" id="en" data-i="en" value="${esc(o.name)}" autocapitalize="sentences"></div>
 <div class="f"><div class="lb">Símbolo</div><div class="chips">${[...new Set([o.icon,...EM[E.what]])].map(x=>chip(o.icon===x,'eicon',x,x)).join('')}</div></div>
 ${c?`<div class="f"><div class="lb">O que acontece com os filmes</div><div class="chips">${Object.entries(kinds).map(([k,t])=>chip(o.kind===k,'ekind',k,t)).join('')}</div></div>`
 :`${E.nw?`<div class="f"><div class="lb">Aparece nos painéis como</div><div class="chips">${[['passeio','Passeio'],['outro','Outra atividade'],['filme','Filme']].map(([k,t])=>chip(o.kind===k,'ekind',k,t)).join('')}</div></div>`:''}<button class="row card" style="margin-bottom:12px" role="switch" aria-checked="${!!o.tela}" ${a('etela')}><b style="flex:1">Conta como tempo de tela</b><span class="sw"></span></button>${E.nw?'':`<button class="row card" role="switch" aria-checked="${!o.off}" ${a('eoff')}><b style="flex:1">Mostrar ao registrar</b><span class="sw"></span></button>`}`}
 ${c&&!E.nw?`<button class="btn d w" ${a('delcat',o.id)}>Excluir categoria</button>`:''}`,f:`<button class="btn p w" ${a('esave')}>Salvar</button>`}}
function sLimits(){return{bk:1,t:'Limites de videogame',b:`<p class="mut" style="margin-bottom:18px">Tempo máximo por semana. O app avisa ao chegar perto e ao passar.</p><div class="f"><div class="lb">Para cada pessoa</div>${step('limP',limTxt(S.set.limPessoa),'limite por pessoa',1)}</div>
 <div class="f"><div class="lb">Total da família</div>${step('limF',limTxt(S.set.limFamilia),'limite da família',1)}</div><h3 style="margin:24px 0 10px">Ajustar uma pessoa</h3><div class="list">${people().map(p=>`<div class="row" style="flex-wrap:wrap">${pawn(pcol(p.id))}<span class="g"><b>${esc(p.name)}</b>${S.set.limPor[p.id]!==undefined?`<button class="link sm" ${a('limdef',p.id)}>Usar o geral</button>`:'<span class="mut sm">usa o geral</span>'}</span>${step('lim_'+p.id,limTxt(limOf(p.id)),'limite de '+esc(p.name),1)}</div>`).join('')}</div>`}}
function sTmdb(){return{bk:1,t:'Pesquisa de filmes',b:`<p style="margin-bottom:14px">Sem configurar nada, o app pesquisa no Wikidata, e busca as capas na Wikipédia. Com uma chave gratuita do TMDB, costuma achar mais filmes em português, com capa.</p>
 <ol style="padding-left:22px;margin:0 0 18px"><li>Crie uma conta em <a href="https://www.themoviedb.org/signup" target="_blank" rel="noopener" style="color:var(--pri)">themoviedb.org</a>.</li><li>Abra <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener" style="color:var(--pri)">Configurações, API</a> e peça a chave.</li><li>Copie a chave e cole aqui.</li></ol>
 <div class="f"><label for="tk">Chave do TMDB</label><input type="text" id="tk" data-i="tmdb" value="${esc(S.set.tmdb)}" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
 <p class="mut sm">A chave fica nos seus aparelhos e no arquivo de backup. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>`,f:`<button class="btn p w" ${a('tmtest')}>Salvar e testar</button>`}}
const subs={people:sPeople,cats:sCats,types:sTypes,limits:sLimits,tmdb:sTmdb,sync:sSync};let famLog=false;

/* ---------- backup ---------- */
const bkJSON=()=>JSON.stringify({app:'entretenimento',versao:VER,feito:new Date().toISOString(),dados:S});
function dl(name,txt,type){const u=URL.createObjectURL(new Blob([txt],{type})),l=document.createElement('a');l.href=u;l.download=name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
const bkDone=()=>{S.set.ultBackup=today();save();close_(()=>toast('Backup feito.'))};
function pickFile(cb,tipo){const i=document.createElement('input');i.type='file';if(tipo)i.accept=tipo;i.style.display='none';document.body.append(i);i.onchange=()=>{const f=i.files[0];i.remove();f&&cb(f)};i.click()}
let R=null;
function sRestore(){return{t:'Restaurar backup',b:`<p style="margin-bottom:14px">Este backup${R.quando?` é de ${esc(R.quando)} e`:''} tem ${pl(R.s.logs.length,'registro','registros')}, ${pl(R.s.films.length,'filme','filmes')} e ${pl(R.s.games.length,'jogo','jogos')}.</p>${S.ready?`<div class="note"><span>Ele substitui o que está no app agora: ${pl(S.logs.length,'registro','registros')}, ${pl(S.films.length,'filme','filmes')} e ${pl(S.games.length,'jogo','jogos')}${LK?', em todos os aparelhos ligados a este':''}.</span></div>`:''}`,f:`<button class="btn p w" ${a('dorestore')}>Restaurar</button>`}}

const lim30=(v,d)=>Math.max(0,Math.min(6000,(v||0)+d*30));
const steps={
 por:d=>{S.set.porSemana=Math.max(1,Math.min(21,S.set.porSemana+d));save();render()},
 wfilm:d=>{W.film=Math.max(1,Math.min(21,W.film+d));render()},wlim:d=>{W.lim=lim30(W.lim,d);render()},
 dmin:d=>{D.min=Math.max(0,Math.min(1440,D.min+d*5));redraw()},
 dvis:d=>{D.visit=Math.max(1,(D.visit||1)+d);redraw()},
 fmin:d=>{const f=F(fid);f.min=f.min?Math.max(0,f.min+d*5):d>0?90:0;save();redraw()},
 gmin:d=>{const g=G(gid);g.min=g.min?Math.max(0,g.min+d*5):d>0?30:0;save();redraw()},
 limP:d=>{S.set.limPessoa=lim30(S.set.limPessoa,d);save();redraw()},limF:d=>{S.set.limFamilia=lim30(S.set.limFamilia,d);save();redraw()}};
const A={...syA,...pkA,...jgA,...dupA,
 dtype:v=>{D.type=v;redraw()},editfam:()=>{famLog=true;open_(sPeople)},voltalog:()=>{famLog=false;D.people=D.people.filter(p=>p==='visit'||people().some(x=>x.id===p)||S.logs.some(l=>l.id===D.id));open_(sLog)},
 step:v=>{const i=v.lastIndexOf(':'),k=v.slice(0,i),d=+v.slice(i+1);if(k.startsWith('lim_')){const p=k.slice(4);S.set.limPor[p]=lim30(limOf(p),d);save();redraw()}else steps[k](d)},
 tab:go,close:()=>close_(),
 undo:()=>{if(!undoSnap)return;S=sane(JSON.parse(undoSnap));undoSnap=null;save();$('#toast').classList.remove('on');sheet?close_():render()},
 wdia:v=>{v=+v;W.dias=W.dias.includes(v)?W.dias.filter(x=>x!==v):[...W.dias,v];render()},
 start:()=>{const n=[...new Set(W.names.split(/[,;\n]| e /).map(x=>x.trim()).filter(x=>x&&norm(x)!=='visitantes'))];if(!n.length)return toast('Escreva pelo menos um nome.');
  S.people=n.map(x=>({id:uid(),name:x}));S.set.porSemana=W.film;S.set.diasJogo=W.dias;S.set.limPessoa=W.lim;S.set.inicio=today();S.ready=true;loadErr=false;if(save()){navigator.storage?.persist?.();render();scrollTo(0,0)}},
 add:()=>{D=null;preDate='';P.k='';LF=L0();open_(sPick)},addon:v=>{D=null;preDate=v;P.k='';LF=L0();open_(sPick)},day:v=>{dayS=v;open_(sDay)},
 type:v=>{D=newLog(v);open_(sLog)},
 log:v=>{volta=null;const l=S.logs.find(x=>x.id===v);if(!l)return;D=JSON.parse(JSON.stringify(l));open_(sLog)},
 dmin:v=>{D.min=+v;redraw()},dgame:v=>{D.gameId=v;const g=G(v);D.title=g.name;if(g.min)D.min=g.min;redraw()},dtitle:v=>{D.title=D.title===v?'':v;redraw()},
 dp:v=>{D.people=D.people.includes(v)?D.people.filter(x=>x!==v):[...D.people,v];redraw()},ddate:v=>{D.date=v;redraw()},drate:v=>{D.rate=D.rate===+v?0:+v;redraw()},
 savelog:saveLog,dellog:v=>{snap();S.logs=S.logs.filter(l=>l.id!==v);save();const v2=volta;volta=null;if(v2){open_(v2);toast('Registro excluído.',true)}else close_(()=>toast('Registro excluído.',true))},
 pickfilm:()=>openFind('log'),addfilm:()=>openFind('add'),
 usefilm:v=>useFilm(F(v)),pickres:v=>pickRes(Q.res[+v]),manual:()=>pickRes({title:Q.q.trim(),genres:[]}),refind:()=>runFind(0),qcat:v=>{Q.cat=v;redraw()},
 watched:v=>{const f=F(v);D=newLog(types().find(t=>t.kind==='filme'&&t.id!=='cinema')?.id||'casa',{filmId:f.id,title:f.title,min:f.min||0});open_(sLog)},
 film:v=>{fid=v;open_(sFilm)},fup:v=>{const f=F(v);move(f,'up');save();render()},mv:v=>{move(F(fid),v);save();redraw()},
 fsetcat:v=>{F(fid).cat=v;save();redraw()},
 requeue:v=>{snap();const f=F(v);f.cat=catF().id;f.pos=nextPos();save();redraw();toast('Voltou para o fim da fila.')},
 fdata:v=>openFind('data',F(v).title,v),
 delfilm:v=>{snap();S.films=S.films.filter(f=>f.id!==v);save();close_(()=>toast('Filme excluído. Os registros continuam no histórico.',true))},
 fseg:v=>{V.films=v;render()},simil:v=>{U.lado='fora';U.seed=F(v);U.mode='sim';U.th=[];U.st='';V.films='sug';close_(()=>tab==='films'?(render(),scrollTo(0,0)):go('films'))},gosug:()=>{V.films='sug';go('films')},
 sugrun:()=>runSug(),sugnext:()=>{runSug(true);scrollTo(0,0)},sugmode:v=>{U.mode=v;if(v!=='sim')U.seed=null;U.st='';U.tn=24;render()},sugth:()=>open_(sTh),sugage:()=>open_(sAge),sugseed:()=>{U.seed=null;U.st='';render()},sugclear:()=>{U.th=[];U.st='';redraw()},
 sugpick:v=>{U.th=U.th.includes(v)?U.th.filter(x=>x!==v):U.th.length<3?[...U.th,v]:U.th;U.st='';redraw()},suglvl:v=>{if(U.mode==='top')U.tage=+v;else{S.set.sugIdade=+v;save()}U.st='';close_()},
 sugadd:v=>sugTo(v,catF().id),sugseen:v=>sugTo(v,catV().id),sugno:v=>{snap();const f=U.res.find(x=>x.src===v);S.set.nao=[...S.set.nao,f.src,...(f.imdb?['im'+f.imdb]:[])].slice(-600);U.res=U.res.filter(x=>x!==f);save();render();toast('Não vou mais sugerir esse filme.',true)},topall:topAll,topmore:()=>{U.tn+=24;drawSug();topPosters()},tofirst:v=>{snap();const f=F(v);if(C(f.cat).kind!=='fila')f.cat=catF().id;move(f,'top');save();render();toast(`"${f.title}" é o próximo da fila.`,true)},seenlib:v=>{snap();F(v).cat=catV().id;save();render();toast('Marcado como já assistido.',true)},fcat:v=>{V.cat=v;render()},
 shuffle:()=>{snap();const q=queue();for(let i=q.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]]}q.forEach((f,k)=>f.pos=k);save();render();toast('Fila misturada.',true)},
 enrich,
 addgame:v=>{gret=v||'';openFind('game')},manygames:()=>{gtxt='';stopSearch();open_(sAddGame)},
 savegames:()=>{const it=gtxt.split('\n').map(t=>({title:t}));const[n,last]=addGames(it);if(!last)return toast('Escreva o nome de um jogo.');save();if(gret==='log'&&D){D.gameId=last.id;D.title=last.name;open_(sLog)}else close_(()=>toast(n?`${pl(n,'jogo adicionado','jogos adicionados')}.`:'Esses jogos já estavam na lista.'))},
 game:v=>{gid=v;open_(sGame)},goff:v=>{const g=G(v);g.off=!g.off;save();redraw()},
 delgame:v=>{snap();S.games=S.games.filter(g=>g.id!==v);save();close_(()=>toast('Jogo excluído. As partidas continuam no histórico.',true))},
 played:v=>{const g=G(v);D=newLog('mesa',{gameId:g.id,title:g.name,min:g.min||60});open_(sLog)},
 swap:v=>{sd=v;open_(sSwap)},
 setplan:v=>{S.plan[sd]=v;for(const k in S.plan)if(k<today())delete S.plan[k];save();close_(()=>toast(`${G(v).name} ficou para ${quando(sd)}.`))},
 skip:v=>{snap();const g=G(v);g.skip=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString();for(const k in S.plan)if(S.plan[k]===v)delete S.plan[k];save();close_(()=>toast(`${g.name} foi para o fim do rodízio.`,true))},
 csv:v=>{I={kind:v,cat:catF().id};open_(sCsv)},icat:v=>{I.cat=v;redraw()},
 csvfile:()=>pickFile(async f=>{const it=csvItems(await readText(f));if(!it.length)return toast('Não encontrei nenhum nome nesse arquivo.');if(!I||!sheet)return;I.items=it;drawSheet(true)}),
 csvmodel:()=>I.kind==='jogo'?dl('modelo-jogos.csv',toCSV([['nome','duração'],['Dominó',30]]),'text/csv'):dl('modelo-filmes.csv',toCSV([['título','ano','duração','categoria'],['O Rei Leão',1994,88,catF().name]]),'text/csv'),
 csvgo:()=>{snap();const it=I.items;if(I.kind==='jogo'){const[n]=addGames(it);save();return close_(()=>toast(`${pl(n,'jogo importado','jogos importados')}${it.length-n?`, ${it.length-n} já estavam na lista`:''}.`,true))}
  if(I.prog)return;I.prog='Importando…';redraw();const my=I;importarFilmes(it,I.cat).then(R=>{if(!R)return;const{n,falta,er}=R;if(I!==my||!sheet)return;I=null;if(falta.length){NF={falta,er,cat:my.cat};return open_(sFalta)}
  close_(()=>{toast(n?`${pl(n,'filme importado','filmes importados')}${it.length-n?`, ${it.length-n} já estavam na lista`:''}.`:`Os ${it.length} filmes já estavam na lista. Completei as capas e os dados que faltavam.`,true);if(S.films.some(semDados)){V.films='lib';V.cat='';if(tab==='films')render()}})})},
 st:v=>{V.st=v;V.sel=null;V.hn=40;render()},per:v=>{V.per=v;if(v==='pers'&&!V.de){V.ate=today();V.de=addD(V.ate,-29)}V.off=0;V.sel=null;render()},off:v=>{V.off=Math.min(0,V.off+ +v);V.sel=null;render()},col:v=>{V.sel=+v;render();const c=CH[+v];if(c?.v){RG={...c,f:''};open_(sRegs)}},
 hty:v=>{V.hist=v;V.hn=40;render()},more:()=>{V.hn+=60;render()},hist:()=>{V.st='hist';go('stats')},
 settings:()=>{famLog=false;open_(sSet);contaCapas().then(()=>{const e=$('#capn');if(e)e.textContent=capaTxt()})},sub:v=>open_(subs[v]),limits:()=>open_(sLimits),
 gday:v=>{v=+v;const d=S.set.diasJogo;S.set.diasJogo=d.includes(v)?d.filter(x=>x!==v):[...d,v];save();redraw()},wst:v=>{S.set.inicioSemana=+v;save();redraw()},tema:v=>{S.set.tema=v;save();render();redraw()},
 poff:v=>{const p=S.people.find(p=>p.id===v);if(!p.off&&people().length<2)return toast('Deixe pelo menos uma pessoa.');snap();if(p.off)delete p.off;else if(S.logs.some(l=>l.people.includes(v)))p.off=true;else S.people=S.people.filter(x=>x!==p);if(D&&famLog)D.people=D.people.filter(x=>x!==v);save();redraw()},padd:()=>{const np={id:uid(),name:'Nova pessoa'};S.people.push(np);if(D&&famLog)D.people.push(np.id);save();redraw();const i=[...document.querySelectorAll('[data-i=pn]')].pop();i.focus();i.select()},
 edcat:v=>{E={what:'cat',nw:!v,o:v?{...C(v)}:{id:uid(),name:'',icon:'⭐',kind:'fila'}};open_(sEdit)},
 edtype:v=>{E={what:'type',nw:!v,o:v?{...T(v)}:{id:uid(),name:'',icon:'🎨',kind:'passeio',tela:false}};open_(sEdit)},
 eicon:v=>{E.o.icon=v;redraw()},ekind:v=>{E.o.kind=v;if(E.what==='type'&&v==='filme')E.o.tela=true;redraw()},etela:()=>{E.o.tela=!E.o.tela;redraw()},eoff:()=>{E.o.off=!E.o.off;redraw()},
 esave:()=>{const o=E.o;o.name=o.name.trim();if(!o.name)return toast('Escreva um nome.');const L=E.what==='cat'?S.cats:S.types,i=L.findIndex(x=>x.id===o.id),n=[...L];i<0?n.push(o):n[i]=o;
  if(E.what==='cat')for(const k of['fila','visto'])if(!n.some(c=>c.kind===k))return toast(`É preciso ter pelo menos uma categoria "${kinds[k]}".`);
  S[E.what==='cat'?'cats':'types']=n;save();open_(E.what==='cat'?sCats:sTypes)},
 delcat:v=>{const n=S.cats.filter(c=>c.id!==v),o=C(v);for(const k of['fila','visto'])if(!n.some(c=>c.kind===k))return toast(`É preciso ter pelo menos uma categoria "${kinds[k]}".`);snap();const to=n.find(c=>c.kind===o.kind)||n.find(c=>c.kind!=='fila');S.films.forEach(f=>{if(f.cat===v)f.cat=to.id});S.cats=n;if(V.cat===v)V.cat='';save();open_(sCats);toast(`Os filmes foram para "${to.name}".`,true)},
 limdef:v=>{delete S.set.limPor[v];save();redraw()},
 tmtest:async()=>{S.set.tmdb=S.set.tmdb.trim();save();if(!S.set.tmdb)return toast('Pesquisa pelo Wikidata.');try{await searchFilms('Shrek',AbortSignal.timeout(10000));toast('Funcionou. As pesquisas agora trazem as capas.')}catch(e){toast(e.status===401?'O TMDB não aceitou essa chave.':'Não consegui testar agora. Verifique a internet.')}},
 backup:()=>open_(sBackup),
 bkdown:()=>{dl(`entretenimento-backup-${today()}.json`,bkJSON(),'application/json');bkDone()},
 // o Android só compartilha alguns formatos; .txt é aceito e a restauração lê do mesmo jeito
 bkshare:async()=>{const f=new File([bkJSON()],`entretenimento-backup-${today()}.txt`,{type:'text/plain'});if(!navigator.canShare({files:[f]}))return A.bkdown();try{await navigator.share({files:[f],title:'Backup do Entretenimento'});bkDone()}catch(e){if(e.name!=='AbortError')toast('Não consegui compartilhar. Use "Baixar no celular".')}},
 restore:()=>pickFile(async f=>{let o,s;try{o=JSON.parse(await readText(f));s=sane(o.dados||o)}catch(e){}if(!s)return toast('Esse arquivo não é um backup deste app.');R={s,quando:o.feito?fd(iso(new Date(o.feito))):''};open_(sRestore)}),
 dorestore:()=>{const had=S.ready;if(had)snap();S=R.s;S.ready=true;loadErr=false;if(save())close_(()=>{render();toast('Backup restaurado.',had)})},
 csvout:v=>{const d=today();if(v==='logs')dl(`registros-${d}.csv`,toCSV([['data','tipo','título','duração (min)','quem','visitantes','nota','conta como tela'],...[...S.logs].sort((x,y)=>x.date<y.date?-1:1).map(l=>[l.date,T(l.type).name,l.title,l.min,l.people.map(pname).join(', '),l.people.includes('visit')?l.visit||1:0,l.rate||'',T(l.type).tela?'sim':'não'])]),'text/csv');
  if(v==='films')dl(`filmes-${d}.csv`,toCSV([['título','ano','duração','categoria','gêneros'],...[...S.films].sort(byPos).map(f=>[f.title,f.year||'',f.min||'',C(f.cat).name,f.genres.join(', ')])]),'text/csv');
  if(v==='games')dl(`jogos-${d}.csv`,toCSV([['nome','duração','partidas','última vez'],...S.games.map(g=>[g.name,g.min||'',S.logs.filter(l=>l.gameId===g.id).length,lastPlay(g)])]),'text/csv');toast('Lista baixada.')},
 wipe:()=>open_(()=>({bk:1,t:'Apagar todos os dados?',b:`<p>Isso apaga ${pl(S.logs.length,'registro','registros')}, ${pl(S.films.length,'filme','filmes')} e ${pl(S.games.length,'jogo','jogos')} deste aparelho.${LK?' Ele deixa de sincronizar, e os outros aparelhos continuam com tudo.':''} Faça um backup antes, se ainda não fez.</p>`,f:`<div class="btns"><button class="btn" ${a('backup')}>Fazer backup</button><button class="btn d" ${a('dowipe')}>Apagar tudo</button></div>`})),
 dowipe:()=>{snap();unlink();S=seed();save();close_(()=>{if(tab!=='home')go('home');else render();toast('Tudo apagado.',true)})}
};
const IN={
 wn:v=>W.names=v,lq:v=>{V.q=v;$('#lib').innerHTML=libList()},dtitle:v=>D.title=v,ddate:v=>{if(v){D.date=v>today()?today():v;redraw()}},
 fq:v=>{Q.q=v;runFind()},gname:v=>{const g=G(gid);if(v.trim()){g.name=v.trim();delete g.np;S.logs.forEach(l=>{if(l.gameId===g.id)l.title=g.name});save()}},gtxt:v=>gtxt=v,
 pn:(v,e)=>{if(v.trim()){S.people.find(p=>p.id===e.dataset.id).name=v.trim();save()}},en:v=>E.o.name=v,tmdb:v=>S.set.tmdb=v,dbu:v=>ne=v,vq:v=>{vq=v;$('#vr').innerHTML=resVers()},pt:(v,e)=>{const r=D.res?.find(r=>r.p===e.dataset.k);if(!r)return;r.n=v===''?null:Math.round(+v)||0;const L=lugares(D);$('.podio').outerHTML=podio(L,1);document.querySelectorAll('.pts label>span').forEach((s,i)=>s.textContent=L[i].l+'º')},gf:(v,e)=>{const g=G(gid),k=e.dataset.k;v=v.trim();if(k==='name'){if(!v)return;IN.gname(v)}else if(k==='ver'){if(v)g.ver=v;else delete g.ver}else{const n=Math.round(+v)||0;if(n>0)g[k]=n;else delete g[k]}save()},lfq:v=>{LF.q=v;LF.n=40;drawL()},lf:(v,e)=>{LF[e.dataset.k]=v;LF.n=40;e.classList.toggle('on',!!v&&v!=='nome');drawL()},mn:(v,e)=>poeMin(e.dataset.k,Math.max(0,Math.min(6000,Math.round(+v)||0)))};
const DEP=/^(ddate|lf|pde|pate)$/; // campos que só valem depois de escolhidos
const poeP=k=>v=>{if(!v||v<'2000')return;V[k]=v>today()?today():v;V.sel=null;$('#stb').innerHTML=stBody()};IN.pde=poeP('de');IN.pate=poeP('ate');
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){if(!b.disabled)A[b.dataset.a]?.(b.dataset.v??'');return}if(e.target.id==='ov')close_()});
document.addEventListener('input',e=>{const k=e.target.dataset?.i;if(k&&!DEP.test(k))IN[k](e.target.value,e.target)});
document.addEventListener('change',e=>{const k=e.target.dataset?.i;if(DEP.test(k||''))IN[k](e.target.value,e.target)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet)close_();if(e.key==='Enter'&&e.target.dataset?.i==='mn')e.target.blur();if(e.key==='Enter'&&e.target.dataset?.i==='fq'){runFind(0);e.target.blur()}});
addEventListener('storage',e=>{if(e.key===SKEY){const s=lsGet(SKEY,{});sh=s.sh||{};pend=s.pend||{}}if(e.key===KEY){load();if(!sheet)render()}});
let day=today();document.addEventListener('visibilitychange',()=>{if(document.hidden){flush(true);disconnect()}else connect();if(!document.hidden&&today()!==day){day=today();if(!sheet)render()}});
const shared=new URLSearchParams(location.search),hash0=location.hash;LK=lsGet(LKEY,null);{const s=lsGet(SKEY,{});sh=s.sh||{};pend=s.pend||{}}
history.replaceState({tab:'home'},'',location.pathname);load();if(LK)syncMark();render();const abriu=openLink(hash0);connect();capaSoon();setTimeout(()=>buscarCapas(),9000);addEventListener('online',reconnect);
addEventListener('hashchange',()=>{const h=location.hash;if(!/familia=/.test(h))return;history.replaceState(history.state||{tab},'',location.pathname);openLink(h)});
// "Compartilhar" do Android: link do IMDb vira pesquisa de filme, link do Compara Jogos vira jogo
{const t=['title','text','url'].map(k=>shared.get(k)||'').join(' ').trim(),g=t.match(/comparajogos\.com\.br\/item\/([\w-]+)/);
 if(abriu);else if(S.ready&&g)openFind('game',g[1].replace(/-/g,' '));
 else if(S.ready&&t)openFind('add',ttOf(t)||t.replace(/https?:\S+/g,'').trim().slice(0,80))}
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
