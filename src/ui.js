const $=s=>document.querySelector(s);
const IC={home:'<path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10"/>',film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14M16 5v14M3 12h18"/>',dice:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01"/>',bars:'<path d="M5 20v-8M12 20V4M19 20v-5"/>',plus:'<path d="M12 5v14M5 12h14"/>',gear:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',check:'<path d="M5 12.5 10 17.5 19.5 7"/>',back:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',find:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.500 4.500"/>',imp:'<path d="M12 4v11M7.500 11 12 15.500 16.500 11M5 20h14"/>',spark:'<path d="M12 4l1.800 5.200L19 11l-5.200 1.800L12 18l-1.800-5.200L5 11l5.200-1.800z"/>'};
const svg=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const COL=i=>`var(--c${(i%8)+1})`;
const pawn=c=>`<svg class="pawn" viewBox="0 0 16 21" aria-hidden="true"><path fill="${c}" d="M8 0a4.3 4.3 0 0 1 2.5 7.8C11 12 14 14.500 14.600 19c.1 1.100-.6 2-1.700 2H3.100c-1.100 0-1.800-.9-1.700-2C2 14.500 5 12 5.500 7.800A4.300 4.300 0 0 1 8 0z"/></svg>`;
const pcol=id=>id==='visit'?'var(--mut)':COL(Math.max(0,S.people.findIndex(p=>p.id===id)));
const pname=id=>id==='visit'?'Visitantes':S.people.find(p=>p.id===id)?.name||'?';
const hue=t=>[...norm(t)].reduce((h,c)=>(h*31+c.charCodeAt(0))%360,7);
const src=(p,w='w342')=>/^\/[\w.-]+$/.test(p||'')?`https://image.tmdb.org/t/p/${w}${p}`:/^https:\/\/(upload|thumb)\.wikimedia\.org\/[\w%./()!',~+&-]+$/.test(p||'')?p:'';
// k: '' miniatura, 'l' grande, 'g' grade (sem capa, mostra o título)
const poster=(f,k='')=>{const t=f?.title||'?',u=/^data:image\/jpeg;base64,[\w+/=]+$/.test(f?.foto||'')?f.foto:src(f?.poster),x=k==='g'?t:t[0].toUpperCase(),c=k==='l'?'po l':'po';
 return u?`<img class="${c}" src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-ini="${esc(x)}" data-h="${hue(t)}">`:`<span class="${c}" style="--h:${hue(t)}" aria-hidden="true">${esc(x)}</span>`};
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'&&t.dataset.ini){const s=document.createElement('span');s.className=t.className;s.style.setProperty('--h',t.dataset.h);s.textContent=t.dataset.ini;t.replaceWith(s)}},true);
const a=(act,arg)=>`data-a="${act}"${arg!==undefined?` data-v="${esc(arg)}"`:''}`;
const chip=(on,act,v,t,x='')=>`<button class="chip ${on?'on':''} ${x}" aria-pressed="${!!on}" ${a(act,v)}>${t}</button>`;
const filmMeta=f=>[f.year||'',f.min?hm(f.min):'',f.cls||'',(f.genres||[]).slice(0,2).join(', ')].filter(Boolean).map(esc).join(' · ')||'sem duração';
const bars=(R,fmt,wd)=>{const max=Math.max(1,...R.map(r=>r.v));return `<div class="bars ${wd?'wd':''}">${R.map(r=>`<div class="bar"><span class="n">${r.ic||''}<span class="cl">${esc(r.n)}</span></span><div class="tr"><i class="${r.c||''}" style="width:${Math.min(100,r.v/(r.max||max)*100)}%"></i></div><span class="v">${fmt(r.v,r)}</span></div>`).join('')}</div>`};
const box=(t,h,x='',c='')=>h?`<section class="card ${c}"><div class="ch"><h2>${t}</h2>${x}</div>${h}</section>`:'';
const tabs=(act,cur,L)=>`<div class="tabs" role="group">${L.map(([k,t])=>`<button class="${cur===k?'on':''}" aria-pressed="${cur===k}" ${a(act,k)}>${t}</button>`).join('')}</div>`;
const empty=(t,b='')=>`<div class="card empty">${t}${b?'<br>'+b:''}</div>`;
const step=(k,v,lab,ed)=>`<div class="step"><button ${a('step',k+':-1')} aria-label="Diminuir ${lab}">−</button>${ed?`<button class="ed" ${a('edmin',k)} aria-label="${lab}: ${v}. Toque para digitar os minutos">${v}</button>`:`<b aria-live="polite">${v}</b>`}<button ${a('step',k+':1')} aria-label="Aumentar ${lab}">+</button></div>`;

/* ---------- navegação (o botão voltar do Android fecha a janela aberta) ---------- */
let tab='home',sheet=null,after=null;
let V={films:'fila',cat:'',q:'',st:'geral',per:'semana',off:0,de:'',ate:'',hist:'',hn:40,sel:null};
function go(t){if(t===tab){scrollTo(0,0);return}
 if(t==='home')history.back();
 else{history[tab==='home'?'pushState':'replaceState']({tab:t},'');show(t)}}
function show(t){tab=t;V.off=0;V.sel=null;render();scrollTo(0,0)}
function open_(fn){const was=sheet;sheet=fn;$('#toast').classList.remove('on');if(!was)history.pushState({tab,sheet:1},'');drawSheet(true)}
function close_(cb){if(!sheet){cb&&cb();return}after=cb||null;history.back()}
addEventListener('popstate',e=>{
 if(sheet){sheet=null;volta=null;stopSearch();$('#ov').classList.remove('on');document.body.style.overflow='';render();const f=after;after=null;f&&f();return}
 const t=e.state?.tab||'home';if(e.state?.sheet){history.back();return}if(t!==tab)show(t)});
function drawSheet(fresh){const o=sheet(),b=$('#sb'),y=b?b.scrollTop:0;
 $('#sheet').innerHTML=`<header>${o.bk?`<button class="ib" ${a(o.bk===1?'settings':o.bk)} aria-label="Voltar" style="margin-left:-12px">${svg('back')}</button>`:''}<h2 style="flex:1" tabindex="-1">${o.t}</h2><button class="ib" ${a('close')} aria-label="Fechar">${svg('x')}</button></header><div id="sb">${o.b}</div><div id="sf">${o.f||''}</div>`;
 $('#sheet').classList.toggle('full',!!o.full);$('#ov').classList.add('on');document.body.style.overflow='hidden';
 $('#sb').scrollTop=fresh?0:y;if(fresh){const i=$('#sb [autofocus]');(i||$('#sheet h2')).focus()}}
const redraw=()=>sheet&&drawSheet(false);
let tt;function toast(m,undo){const e=$('#toast');e.innerHTML=`<div role="status"><span>${esc(m)}</span>${undo?`<button ${a('undo')}>Desfazer</button>`:''}</div>`;e.classList.toggle('up',!!sheet||!S.ready);e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),undo?7000:4000)}

/* ---------- telas ---------- */
function render(){
 const t=S.set.tema;if(t==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;
 document.body.classList.toggle('new',!S.ready);$('nav').hidden=!S.ready;if(!S.ready){$('#app').innerHTML=vWelcome();return}
 document.querySelectorAll('nav [data-t]').forEach(b=>{const on=b.dataset.t===tab;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
 $('#app').innerHTML='<div class="in">'+({home:vHome,films:vFilms,games:vGames,stats:vStats}[tab])()+'</div>';if(tab==='home'||tab==='films')fillPosters();if(tab==='home'||tab==='games')fillGames();if(tab==='home')homeCapas();if(tab==='films'&&V.films==='sug'){if(U.mode==='top')topPosters();else if(U.mode!=='own'&&!U.st&&$('#sug'))runSug()}document.querySelectorAll('.scroll,.tabs').forEach(c=>{const o=c.querySelector('.on');if(o)c.scrollLeft=o.offsetLeft-c.offsetLeft-60})}
const head=t=>`<div class="top"><h1>${t}</h1><button class="ib bd cfgb" ${a('settings')} aria-label="Configurações">${svg('gear')}</button></div>`;
let W={names:'',film:2,dias:[2],lim:0};
const limTxt=v=>v?hm(v):'sem limite';
function vWelcome(){return `<div class="welcome"><div class="top"><h1>Entretenimento</h1></div>
 ${loadErr?'<div class="note bad">Não consegui ler os dados salvos neste celular. Restaure um backup antes de começar de novo.</div>':''}
 <div class="f"><label for="wn">Quem participa?</label><input type="text" id="wn" data-i="wn" value="${esc(W.names)}" placeholder="Nomes separados por vírgula" autocapitalize="words"><p class="mut sm" style="margin-top:6px">"Visitantes" já vem incluído. Já usa em outro aparelho? Abra aqui o link que o app gera em Configurações, e tudo vem pronto.</p></div>
 <div class="f"><div class="lb">Dia de jogos na família</div><div class="chips">${DS.map((d,i)=>chip(W.dias.includes(i),'wdia',i,cap(d))).join('')}</div></div>
 <div class="f"><div class="lb">Filmes por semana, em casa</div>${step('wfilm',W.film,'filmes por semana')}</div>
 <div class="f"><div class="lb">Limite de videogame por pessoa, na semana</div>${step('wlim',limTxt(W.lim),'limite',1)}</div>
 <div class="btns one"><button class="btn p" ${a('start')}>Começar</button><button class="btn" ${a('restore')}>Restaurar um backup</button></div></div>`}
const needBackup=()=>{if(!S.logs.length&&!S.films.length&&!S.games.length)return false;const u=S.set.ultBackup||S.set.inicio||today();return today()>=addD(u,S.set.backupDias)};
function limRows(vw){const R=people().filter(p=>limOf(p.id)>0).map(p=>{const l=limOf(p.id),v=vw.by[p.id]||0;return{n:p.name,ic:pawn(pcol(p.id)),v,max:l,l,c:v>l?'b':v>=l*.8?'w':''}});
 if(S.set.limFamilia)R.push({n:'Família toda',v:vw.total,max:S.set.limFamilia,l:S.set.limFamilia,c:vw.total>S.set.limFamilia?'b':vw.total>=S.set.limFamilia*.8?'w':''});return R}
const limFmt=(v,r)=>`${v>r.l?'⚠ ':''}${hm(v)} de ${hm(r.l)}`;
const quem=l=>{const all=people(),fam=all.length>1&&all.every(p=>l.people.includes(p.id)),v=l.people.includes('visit')?[l.visit>1?l.visit+' visitantes':'visitante']:[];return[...(fam?['família toda']:l.people.filter(p=>p!=='visit').map(pname)),...v].join(', ')};
function logRow(l){const t=T(l.type),f=t.kind==='filme'&&F(l.filmId),w=(t.kind==='jogo'&&placar(l))||quem(l);
 return `<button class="row" ${a('log',l.id)}>${f?poster(f):`<span class="em">${esc(t.icon)}</span>`}<span class="g"><b class="cl">${esc(l.title||t.name)}</b><span class="mut sm">${f?esc(t.name)+' · ':''}${esc(quando(l.date))}${l.min?' · '+hm(l.min):''}</span>${w?`<br><span class="mut sm">${esc(w)}</span>`:''}</span>${l.rate?`<span class="sm num" aria-label="nota ${l.rate} de 5" style="flex:none">★ ${l.rate}</span>`:''}</button>`}
const stub=(act,v,t)=>`<button class="st" ${a(act,v)}><i>${svg('check')}</i>${t}</button>`;
const gameTicket=p=>`<div class="tk gm"><div class="m"><button ${a('game',p.g.id)} aria-label="Abrir ${esc(p.g.name)}">${p.g.foto||p.g.poster?gpo(p.g,'t'):'<span class="die">🎲</span>'}</button><span class="t"><button ${a('game',p.g.id)}><span class="k">Jogo de ${p.date===today()?'hoje':esc(DIAS[dt(p.date).getDay()])+', '+fd(p.date)}</span><h2 class="cl">${esc(p.g.name)}</h2><span class="k">${lastPlay(p.g)?'última vez: '+fd(lastPlay(p.g)):'ainda não jogado'}</span></button><button class="tj" ${a('trocaj',p.date)}>↻ Trocar jogo</button></span></div>${stub('played',p.g.id,'Jogamos')}</div>`;
const filmTicket=(f,lab)=>`<div class="tk"><button class="m" ${a('film',f.id)}>${poster(f)}<span class="t"><span class="k">${lab}</span><h2 class="cl">${esc(f.title)}</h2><span class="k">${[f.year||'',f.min?hm(f.min):''].filter(Boolean).join(' · ')}</span><span class="k" style="text-decoration:underline">Ver opções</span></span></button>${stub('watched',f.id,'Assistimos')}</div>`;
const noTicket=(t,b='')=>`<div class="tk no"><span>${t}</span>${b}</div>`;
function weekCard(){const a0=wkStart(today()),plan=new Set(gamePlan(7).map(p=>p.date)),wl=S.logs.filter(l=>inR(l,a0,addD(a0,7)));
 const cells=[...Array(7)].map((_,i)=>{const d=addD(a0,i),L=wl.filter(l=>l.date===d),ic=[...new Set(L.map(l=>T(l.type).icon))];
  return `<button class="${d===today()?'now':''}" ${a('day',d)} aria-label="${esc(cap(DIAS[dt(d).getDay()]))}, ${fd(d)}: ${pl(L.length,'registro','registros')}"><span>${DS[dt(d).getDay()]}</span><b>${dt(d).getDate()}</b><span class="e">${ic.slice(0,2).map(x=>`<span>${esc(x)}</span>`).join('')}${ic.length>2?`<span style="font-size:12px">+${ic.length-2}</span>`:''}${!L.length&&plan.has(d)?'<span class="pl">🎲</span>':''}</span></button>`}).join('');
 return box('Esta semana',`<div class="week">${cells}</div><div class="tot sm"><span><b class="num">${hm(sum(wl.filter(l=>T(l.type).tela),l=>l.min))}</b> <span class="mut">de tela</span></span><span><b class="num">${hm(sum(wl.filter(l=>!T(l.type).tela),l=>l.min))}</b> <span class="mut">fora da tela</span></span><span><b class="num">${wl.length}</b> <span class="mut">${wl.length===1?'atividade':'atividades'}</span></span></div>`,`<button class="link" ${a('tab','stats')}>Painéis</button>`)}
let dayS='',preDate='';
function sDay(){const L=S.logs.filter(l=>l.date===dayS),p=gamePlan(60).find(x=>x.date===dayS);return{t:cap(quando(dayS)),b:L.length?`<div class="list">${L.map(logRow).join('')}</div>`:empty(p?`Planejado: ${esc(p.g.name)}.`:dayS>today()?'Nada planejado.':'Nada registrado neste dia.'),f:dayS<=today()?`<button class="btn a w" ${a('addon',dayS)}>Registrar neste dia</button>`:''}}
function vHome(){
 const gp=gamePlan(1)[0],fp=filmPlan(),n=S.set.porSemana,done=fp[0].done.length,nx=fp[0].films[0],lr=limRows(videoWeek());
 const rec=[...S.logs].sort((x,y)=>x.date<y.date?1:x.date>y.date?-1:(y.at||0)-(x.at||0)).slice(0,5);
 return head(cap(DIAS[new Date().getDay()])+', '+fd(today()))
 +dupNote('')
 +(needBackup()?`<div class="note"><span>${S.set.ultBackup?'Último backup: '+fd(S.set.ultBackup):'Você ainda não fez backup'}.</span><button ${a('backup')}>Fazer backup</button></div>`:'')
 +`<div class="tks">${nx?filmTicket(nx,`Filme da semana · ${done} de ${n}`):queue().length?noTicket(`Meta da semana cumprida: ${pl(done,'filme','filmes')} em casa.`):noTicket('A fila de filmes está vazia.',`<button class="btn" ${a('addfilm')}>Pesquisar um filme</button>`)}${gp?gameTicket(gp):S.set.diasJogo.length?noTicket('Cadastre os jogos para planejar o dia de jogos.',`<button class="btn" ${a('addgame')}>Adicionar jogos</button>`):''}</div>`
 +`<div class="grid g2"><div class="grid">${homeSug()}${lr.length?box('Videogame na semana',bars(lr,limFmt,1)):''}</div>
 <div class="grid">${weekCard()}${box('Últimos registros',rec.length?rec.map(logRow).join(''):`<p class="mut" style="padding:4px 16px 18px">Toque em + para registrar a primeira atividade.</p>`,S.logs.length>5?`<button class="link" ${a('hist')}>Ver todos</button>`:'','fl')}</div></div>`}

const filmRow=(f,first)=>`<div class="row"><button class="g" style="display:flex;gap:12px;align-items:center" ${a('film',f.id)}>${poster(f)}<span class="g"><b class="cl">${esc(f.title)}</b><span class="mut sm cl">${filmMeta(f)}</span></span></button>${first?'':`<button class="ib" ${a('fup',f.id)} aria-label="Subir ${esc(f.title)} na fila" style="color:var(--mut)">${svg('up')}</button>`}<button class="ib bd" ${a('watched',f.id)} aria-label="Assistimos ${esc(f.title)}">${svg('check')}</button></div>`;
function vFilms(){
 let h=head('Filmes')+dupNote('filme')+`<div class="find"><button class="fk" ${a('addfilm')}>${svg('find')}Pesquisar filme</button><button class="btn" ${a('csv','filme')} aria-label="Importar lista CSV">Importar</button></div>`+tabs('fseg',V.films,[['fila','Fila'],['sug','Sugestões'],['lib','Todos']]);
 if(V.films==='sug')return h+vSug();
 if(V.films==='fila'){
  const P=filmPlan(),q=queue();
  h+=`<div class="bar1"><span style="display:flex;align-items:center;gap:10px"><b>Por semana</b>${step('por',S.set.porSemana,'filmes por semana')}</span>${q.length>2?`<button class="link" ${a('shuffle')}>Misturar</button>`:''}</div>`;
  if(!q.length&&!P[0].done.length)return h+empty('Nenhum filme na fila.',`<button class="btn" ${a('fseg','sug')}>Ver sugestões</button>`);
  return h+`<div class="grid g3">${P.map((w,i)=>box(i===0?'Esta semana':i===1?'Próxima semana':'Semana de '+fd(w.start),(w.done.map(logRow).join('')+w.films.map(f=>filmRow(f,f===q[0])).join(''))||'<p class="mut" style="padding:4px 16px 18px">Nada para esta semana.</p>',i===0?`<span class="mut sm">${w.done.length} de ${S.set.porSemana} vistos</span>`:'','fl')).join('')}</div>`}
 return h+`<div class="chips scroll">${chip(!V.cat,'fcat','',`Todos ${S.films.length}`)}${S.cats.map(c=>chip(V.cat===c.id,'fcat',c.id,`${esc(c.icon+' '+c.name)} ${S.films.filter(f=>f.cat===c.id).length}`)).join('')}</div>
 ${S.films.length>9?`<input type="search" data-i="lq" aria-label="Procurar nos meus filmes" placeholder="Procurar nos meus filmes" value="${esc(V.q)}" style="margin-bottom:14px;max-width:640px">`:''}<div id="lib">${libList()}</div>`}
const semDados=f=>!f.min||(f.imdb&&!f.src)||(!f.poster&&!f.foto&&!f.src&&!f.np);
function libList(){const q=norm(V.q),L=S.films.filter(f=>(!V.cat||f.cat===V.cat)&&(!q||norm(f.title).includes(q))).sort((x,y)=>x.title.localeCompare(y.title,'pt',{numeric:true})),m=S.films.filter(semDados).length;
 const sc=semCapa().length;return (sc?`<div class="note"><span>${buscaC?'Procurando capas…':pl(sc,'filme sem capa','filmes sem capa')+'.'}</span>${buscaC?'':`<button ${a('buscacapa')}>Procurar</button>`}</div>`:'')+(m?`<div class="note"><span>${pl(m,'filme está','filmes estão')} com dados incompletos.</span><button ${a('enrich')}>${enr?'Buscando…':'Buscar na internet'}</button></div>`:'')+(L.length?`<div class="pg">${L.map(f=>`<button ${a('film',f.id)}>${poster(f,'g')}<b class="cl">${esc(f.title)}</b><span class="mut sm">${[f.year||'',V.cat?'':C(f.cat).icon].filter(Boolean).map(esc).join(' · ')}</span></button>`).join('')}</div>`:empty('Nenhum filme aqui.'))}

function vGames(){
 const P=gamePlan(8),act=rot(),off=S.games.filter(g=>g.off),cnt=g=>S.logs.filter(l=>l.gameId===g.id).length;
 return head('Jogos')+dupNote('jogo')+`<div class="find"><button class="fk" ${a('addgame')}>${svg('find')}Pesquisar jogo</button><button class="btn" ${a('csv','jogo')} aria-label="Importar lista CSV">Importar</button></div>`
 +(S.games.some(faltaG)?`<div class="note"><span>${pl(S.games.filter(faltaG).length,'jogo está','jogos estão')} com dados incompletos.</span><button ${a('completar')}>${enrG?'Buscando…':'Buscar dados'}</button></div>`:'')+(!S.games.length?empty('Adicione os jogos que vocês têm. O app alterna entre todos, começando pelo que está há mais tempo sem ser jogado.'):
 `<div class="grid g2"><div class="grid">${P.length?`<div>${gameTicket(P[0])}</div>${P.length>1?box('Próximos dias de jogos',P.slice(1).map(p=>`<button class="row" ${a('swap',p.date)}>${gpo(p.g)}<span class="g"><b>${esc(p.g.name)}</b><span class="mut sm">${esc(DIAS[dt(p.date).getDay()])}, ${fd(p.date)}${p.fixed?' · escolhido por você':''}</span></span><span class="link">Trocar</span></button>`).join(''),'','fl'):''}`:empty(act.length?'Escolha o dia de jogos em Configurações para ver o rodízio.':'Nenhum jogo no rodízio.')}</div>
 ${box('Todos os jogos',[...act,...off].map(g=>`<button class="row" ${a('game',g.id)} ${g.off?'style="opacity:.6"':''}>${gpo(g)}<span class="g"><b>${esc(g.name)}</b><span class="mut sm">${g.off?'fora do rodízio':lastPlay(g)?`${pl(cnt(g),'partida','partidas')} · última ${fd(lastPlay(g))}`:'ainda não jogado'}</span></span>${svg0('next')}</button>`).join(''),`<span class="mut sm">${act.length} no rodízio</span>`,'fl')}</div>`)}

/* ---------- painéis ---------- */
function range(){const p=V.per,o=V.off,n=new Date();
 if(p==='dia'){const d=addD(today(),o);return[d,addD(d,1),cap(quando(d))]}
 if(p==='pers'){const[x,y]=[V.de,V.ate].sort();return[x,addD(y,1),x===y?fd(x):`${fd(x)} a ${fd(y)}`]}
 if(p==='semana'){const s=addD(wkStart(today()),7*o);return[s,addD(s,7),o===0?'Esta semana':`${fd(s)} a ${fd(addD(s,6))}`]}
 if(p==='mes'){const d=new Date(n.getFullYear(),n.getMonth()+o,1),e=new Date(n.getFullYear(),n.getMonth()+o+1,1);return[iso(d),iso(e),cap(d.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}))]}
 if(p==='ano'){const y=n.getFullYear()+o;return[`${y}-01-01`,`${y+1}-01-01`,''+y]}
 const f=S.logs.reduce((m,l)=>l.date<m?l.date:m,today());return[f,addD(S.logs.reduce((m,l)=>l.date>m?l.date:m,today()),1),'Desde '+fd(f)]}
function buckets(A,B){let p=V.per;const o=[];
 if(p==='pers'){const n=Math.round((dt(B)-dt(A))/864e5);if(n<=14){for(let d=A;d<B;d=addD(d,1))o.push([''+dt(d).getDate(),d,addD(d,1),cap(DIAS[dt(d).getDay()])+', '+fd(d)]);return o}if(n<=92)p='mes'}
 if(p==='semana')for(let d=A;d<B;d=addD(d,1))o.push([DS[dt(d).getDay()],d,addD(d,1),cap(DIAS[dt(d).getDay()])+', '+fd(d)]);
 else if(p==='mes')for(let d=wkStart(A);d<B;d=addD(d,7)){const s=d<A?A:d,e=addD(d,7)>B?B:addD(d,7);o.push([''+dt(s).getDate(),s,e,`${fd(s)} a ${fd(addD(e,-1))}`])}
 else{const a0=dt(A),b0=dt(addD(B,-1)),nM=(b0.getFullYear()-a0.getFullYear())*12+b0.getMonth()-a0.getMonth()+1;
  if(p==='ano'||nM<=12)for(let i=0;i<(p==='ano'?12:nM);i++){const s=new Date(a0.getFullYear(),a0.getMonth()+i,1),e=new Date(a0.getFullYear(),a0.getMonth()+i+1,1);o.push([p==='ano'?MS[i][0].toUpperCase():MS[s.getMonth()],iso(s),iso(e),`${cap(MS[s.getMonth()])} ${s.getFullYear()}`])}
  else for(let y=a0.getFullYear();y<=b0.getFullYear();y++)o.push([''+y,`${y}-01-01`,`${y+1}-01-01`,''+y])}
 return o}
let CH=[]; // barras do gráfico na tela, para abrir os registros de cada uma
function chart(t,L,f,fmt,A,B,q){if(V.per==='dia')return'';const R=buckets(A,B).map(([s,x,y,full])=>({s,full,x,y,v:sum(L.filter(l=>inR(l,x,y)),f)})),m=Math.max(1,...R.map(r=>r.v)),k=V.sel!=null&&R[V.sel]?V.sel:null;
 const mx=R.reduce((b,r)=>r.v>b.v?r:b,R[0]);
 CH=R.map(r=>({a:r.x<A?A:r.x,b:r.y>B?B:r.y,lab:r.full,v:r.v,...q}));
 return box(t,`<div class="cv">${k!=null?`<b>${esc(R[k].full)}:</b> ${fmt(R[k].v)}`:mx.v?`Maior: ${fmt(mx.v)}, ${esc(mx.full)}`:'Nada registrado neste período'}${mx.v?'<div class="mut sm">Toque em uma barra para ver os registros.</div>':''}</div><div class="cols">${R.map((r,i)=>`<button class="${r.v?'':'z'} ${k===i?'on':''}" ${a('col',i)} title="${esc(r.full)}: ${fmt(r.v)}" aria-label="${esc(r.full)}: ${fmt(r.v)}"><i style="height:${r.v/m*100}%"></i>${r.s}</button>`).join('')}</div>`)}
const tile=(v,l,r)=>r?`<button ${a('regs',r)}><span class="big num">${v}</span><span class="mut sm">${l.replace(/ (\S+)$/,'&nbsp;$1')}&nbsp;›</span></button>`:`<div><div class="big num">${v}</div><div class="mut sm">${l}</div></div>`;
const perP=(L,f=l=>l.min)=>[...S.people.map(p=>p.id),'visit'].map(id=>({id,n:pname(id),ic:pawn(pcol(id)),v:sum(L.filter(l=>l.people.includes(id)),f)})).filter(r=>r.v>0||(r.id!=='visit'&&people().some(p=>p.id===r.id)));
function topo(L,k,f=()=>1,n=8){const m=new Map();for(const l of L){const key=norm(k(l));if(!key)continue;const e=m.get(key)||{n:k(l),v:0};e.v+=f(l);m.set(key,e)}return[...m.values()].sort((x,y)=>y.v-x.v).slice(0,n)}
function weeksIn(A,B){const f=S.logs.reduce((m,l)=>l.date<m?l.date:m,today()),s=A>f?A:f,e=B<addD(today(),1)?B:addD(today(),1);return Math.max(1,Math.round((dt(e)-dt(s))/864e5)/7)}
const dec=x=>x.toLocaleString('pt-BR',{maximumFractionDigits:1});
const un=x=>v=>pl(v,x[0],x[1]);
const dash=(k,...b)=>{b=b.filter(Boolean);const c=[[],[]];b.forEach((x,i)=>c[i%2].push(x));return `<div class="kpi">${k}</div><div class="grid g2">${c.map(x=>`<div class="grid">${x.join('')}</div>`).join('')}</div>`};
function vStats(){
 let h=head('Painéis')+tabs('st',V.st,[['geral','Geral'],['filmes','Filmes'],['jogos','Jogos'],['video','Videogame'],['passeio','Passeios'],['hist','Histórico']]);
 if(V.st==='hist'){const L=S.logs.filter(l=>!V.hist||l.type===V.hist).sort((x,y)=>x.date<y.date?1:x.date>y.date?-1:(y.at||0)-(x.at||0));let mes='';const by=[];
  for(const l of L.slice(0,V.hn)){const m=l.date.slice(0,7);if(m!==mes){mes=m;by.push([cap(dt(l.date).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})),[]])}by.at(-1)[1].push(l)}
  return h+`<div class="chips scroll">${chip(!V.hist,'hty','','Tudo')}${S.types.filter(t=>!t.off||S.logs.some(l=>l.type===t.id)).map(t=>chip(V.hist===t.id,'hty',t.id,esc(t.icon+' '+t.name))).join('')}</div>`+(L.length?`<div class="grid g3">${by.map(([m,x])=>box(m,x.map(logRow).join(''),`<span class="mut sm">${x.length}</span>`,'fl')).join('')}</div>${L.length>V.hn?`<button class="btn w" style="margin-top:16px" ${a('more')}>Mostrar mais</button>`:''}`:empty('Nenhum registro ainda.'))}
 const lab=range()[2];
 h+=`<div class="bar1"><div class="seg pr">${[['dia','Dia'],['semana','Semana'],['mes','Mês'],['ano','Ano'],['tudo','Tudo'],['pers','Personalizado']].map(([k,t])=>`<button class="${V.per===k?'on':''}" aria-pressed="${V.per===k}" ${a('per',k)}>${t}</button>`).join('')}</div>${V.per==='pers'?`<div class="datas"><label>De<input type="date" data-i="pde" value="${V.de}" max="${today()}"></label><label>Até<input type="date" data-i="pate" value="${V.ate}" max="${today()}"></label></div>`:`<div class="per">${V.per==='tudo'?'':`<button class="ib" ${a('off',-1)} aria-label="Período anterior">${svg('back')}</button>`}<b>${esc(lab)}</b>${V.per==='tudo'?'':`<button class="ib" ${a('off',1)} aria-label="Próximo período" ${V.off>=0?'disabled style="opacity:.25"':''}>${svg('next')}</button>`}</div>`}</div>`; return h+`<div id="stb">${stBody()}</div>`}
function stBody(){
 const[A,B]=range(),L=S.logs.filter(l=>inR(l,A,B)),h='',K=k=>L.filter(l=>kindOf(l)===k),wk=weeksIn(A,B);
 const conta=(M,f)=>bars(topo(M,f),v=>v+'×');
 if(V.st==='geral'){const tl=L.filter(l=>T(l.type).tela);
  return h+dash(tile(hm(sum(L,l=>l.min)),'de entretenimento','tudo')+tile(hm(sum(tl,l=>l.min)),'de tela, família toda','tela')+tile(L.length,L.length===1?'atividade':'atividades','tudo')+tile(new Set(L.map(l=>l.date)).size,'dias com atividade'),
   chart('Tempo de tela',tl,l=>l.min,hm,A,B,{k:TODOS,tela:1,t:'Tempo de tela'}),box('Tempo de tela por pessoa',tl.length?bars(perP(tl),hm):''),
   box('Tempo por atividade',L.length?bars(S.types.map(t=>({n:t.name,ic:esc(t.icon),v:sum(L.filter(l=>l.type===t.id),l=>l.min),q:L.filter(l=>l.type===t.id).length})).filter(r=>r.q).sort((x,y)=>y.v-x.v),(v,r)=>`${hm(v)} · ${r.q}×`):''))}
 if(V.st==='filmes'){const M=K('filme'),ci=M.filter(l=>l.type==='cinema').length,best=new Map(),gen=new Map(),vis=seen().length;
  M.filter(l=>l.rate).sort((x,y)=>y.rate-x.rate).forEach(l=>{const k=norm(l.title);if(!best.has(k))best.set(k,{n:l.title,v:l.rate,max:5})});
  M.forEach(l=>(F(l.filmId)?.genres||[]).forEach(g=>gen.set(g,(gen.get(g)||0)+1)));
  return h+dash(tile(M.length,M.length===1?'filme assistido':'filmes assistidos','filme')+tile(hm(sum(M,l=>l.min)),'de tela com filmes','filme')+tile(dec(M.length/wk),'por semana, em média','filme')+(ci?tile(ci,'no cinema','filme/cinema'):tile(M.length,'em casa','filme')),
   chart('Frequência',M,()=>1,un(['filme','filmes']),A,B,{k:['filme'],t:'Filmes assistidos'}),
   M.length?box('Mais assistidos',conta(M,l=>l.title||'')):vis?box('Já assistidos',`<p class="mut">${pl(vis,'filme está marcado','filmes estão marcados')} como já assistido, sem data. Os painéis contam só os registros com data, feitos no botão +.</p>`):'',
   M.length?box('Tempo por pessoa',bars(perP(M),hm)):'',best.size?box('Mais bem avaliados',bars([...best.values()].slice(0,8),v=>'★ '+v)):'',
   gen.size?box('Gêneros',bars([...gen].map(([n,v])=>({n,v})).sort((x,y)=>y.v-x.v).slice(0,8),v=>v+'×')):'')}
 if(V.st==='jogos'){const M=K('jogo'),R=rot();
  return h+dash(tile(M.length,M.length===1?'partida':'partidas','jogo')+tile(hm(sum(M,l=>l.min)),'à mesa','jogo')+tile(new Set(M.map(l=>norm(l.title))).size,'jogos diferentes','jogo')+tile(R.filter(g=>!lastPlay(g)).length,'ainda não jogados'),
   chart('Partidas',M,()=>1,un(['partida','partidas']),A,B,{k:['jogo'],t:'Partidas'}),M.length?box('Mais jogados',conta(M,l=>l.title||'')):'',
   R.length?box('Há mais tempo sem jogar',R.slice(0,5).map(g=>`<button class="row" ${a('game',g.id)}><span class="g"><b>${esc(g.name)}</b><span class="mut sm">${lastPlay(g)?'última vez: '+fd(lastPlay(g)):'ainda não jogado'}</span></span></button>`).join(''),'','fl'):'',
   vitorias(M).length?box('Quem mais venceu',bars(vitorias(M),v=>pl(v,'vitória','vitórias'))):'',M.length?box('Partidas por pessoa',bars(perP(M,()=>1),v=>v+'×')):'')}
 if(V.st==='video'){const M=K('video'),r=limRows(videoWeek());
  return h+dash(tile(hm(sum(M,l=>l.min)),'total da família','video')+tile(hm(sum(M,l=>l.min)/wk),'por semana, em média','video')+tile(M.length,M.length===1?'sessão':'sessões','video')+tile(M.length?hm(sum(M,l=>l.min)/M.length):'0 min','por sessão, em média','video'),
   chart('Tempo de videogame',M,l=>l.min,hm,A,B,{k:['video'],t:'Videogame'}),box('Limite desta semana',r.length?bars(r,limFmt,1):'<p class="mut">Nenhum limite definido.</p>',`<button class="link" ${a('limits')}>${r.length?'Ajustar':'Definir'}</button>`),M.length?box('Tempo por pessoa',bars(perP(M),hm)):'')}
 const M=L.filter(l=>['passeio','outro'].includes(kindOf(l)));
 return h+dash(tile(M.length,M.length===1?'passeio':'passeios','passeio,outro')+tile(hm(sum(M,l=>l.min)),'de passeio','passeio,outro')+tile(new Set(M.map(l=>norm(l.title||T(l.type).name))).size,'lugares diferentes','passeio,outro')+tile(dec(M.length/wk),'por semana, em média','passeio,outro'),
  chart('Frequência',M,()=>1,v=>v+'×',A,B,{k:['passeio','outro'],t:'Passeios e atividades'}),M.length?box('Lugares e atividades',conta(M,l=>l.title||T(l.type).name)):'',M.length?box('Por pessoa',bars(perP(M,()=>1),v=>v+'×')):'')}

/* ---------- registrar ---------- */
let D=null;
const MINS={filme:[90,105,120,150],jogo:[30,45,60,90,120],video:[15,30,45,60,90,120],passeio:[60,120,180,240],outro:[30,60,90,120]};
function newLog(type,extra={}){const t=T(type); // a família toda já vem marcada
 return{type,date:preDate||today(),min:{filme:0,jogo:60,video:30,passeio:120,outro:60}[t.kind]||0,people:people().map(p=>p.id),visit:1,rate:0,note:'',title:'',...extra}}
function warns(d){if(kindOf(d)!=='video'||!d.min)return'';const w=videoWeek(d.date,d.id),o=[];
 d.people.forEach(p=>{const l=limOf(p);if(p!=='visit'&&l&&w.by[p]+d.min>l)o.push(`${pname(p)}: ${hm(w.by[p]+d.min)} de ${hm(l)}`)});
 if(S.set.limFamilia&&w.total+d.min>S.set.limFamilia)o.push(`Família: ${hm(w.total+d.min)} de ${hm(S.set.limFamilia)}`);
 return o.length?`<div class="note bad" role="alert"><span><b>⚠ Passa do limite da semana</b><br>${o.map(esc).join('<br>')}</span></div>`:''}
// a duração digitada também vale para o filme, se a pessoa mexeu nela agora
const fmOn=d=>d.fm??(d.min!==S.logs.find(l=>l.id===d.id)?.min);
function sLog(){const d=D,t=T(d.type),k=t.kind;let b='';const irm=types().filter(x=>x.kind===k);
 if(k==='filme'&&irm.length>1)b+=`<div class="f"><div class="chips">${irm.map(x=>chip(d.type===x.id,'dtype',x.id,esc(x.icon+' '+x.name))).join('')}</div></div>`;
 if(k==='filme'){const f=F(d.filmId)||d.nf;b+=`<div class="f"><div class="lb">Filme</div><button class="card" style="display:flex;gap:12px;align-items:center;width:100%" ${a('pickfilm')}>${d.title?poster(f||d):''}<span style="flex:1"><b>${d.title?esc(d.title):'Toque para escolher ou pesquisar'}</b>${f?`<br><span class="mut sm">${filmMeta(f)}</span>`:''}</span>${d.title?'<span class="link">Trocar</span>':svg0('next')}</button></div>`}
 if(k==='jogo')b+=`<div class="f"><div class="lb">Jogo</div><div class="chips">${rot().map(g=>chip(d.gameId===g.id,'dgame',g.id,esc(g.name))).join('')}</div>${S.games.length?'':`<p class="mut sm">Cadastre os jogos uma vez e depois é só tocar no nome.</p>`}<button class="link" ${a('addgame','log')}>+ Adicionar jogo</button></div>`;
 if(k==='passeio'||k==='outro'){const pr=topo(S.logs.filter(l=>l.type===d.type),l=>l.title||'',()=>1,8);b+=`<div class="f"><label for="dt">${k==='passeio'?'Onde?':'O quê?'} <span class="mut sm">(opcional)</span></label>${pr.length?`<div class="chips" style="margin-bottom:8px">${pr.map(x=>chip(d.title===x.n,'dtitle',x.n,esc(x.n))).join('')}</div>`:''}<input type="text" id="dt" data-i="dtitle" value="${esc(d.title)}" autocapitalize="sentences"></div>`}
 const qs=[...new Set([...(k==='filme'&&(F(d.filmId)||d.nf)?.min?[(F(d.filmId)||d.nf).min]:[]),...(MINS[k]||MINS.outro)])];
 b+=`<div class="f"><div class="lb">Duração</div><div class="chips" style="margin-bottom:10px">${qs.map(m=>chip(d.min===m,'dmin',m,hm(m))).join('')}</div>${step('dmin',hm(d.min),'duração',1)}${k==='filme'&&F(d.filmId)?.min&&d.min&&F(d.filmId).min!==d.min?`<button class="row card" style="margin-top:12px" role="switch" aria-checked="${fmOn(d)}" ${a('guardaf')}><span class="g"><b>Usar ${hm(d.min)} sempre neste filme</b><span class="mut sm">Hoje está ${hm(F(d.filmId).min)}</span></span><span class="sw"></span></button>`:''}</div>
 <div class="f"><div class="lb" style="display:flex;justify-content:space-between;align-items:center">Quem participou<button class="link" style="min-height:0" ${a('editfam')}>Editar família</button></div><div class="chips">${people().map(p=>chip(d.people.includes(p.id),'dp',p.id,pawn(pcol(p.id))+esc(p.name),`person" style="--pc:${pcol(p.id)}`)).join('')}${chip(d.people.includes('visit'),'dp','visit',pawn('var(--mut)')+'Visitantes','person" style="--pc:var(--mut)')}</div>${d.people.includes('visit')?`<div style="margin-top:10px">${step('dvis',pl(d.visit||1,'visitante','visitantes'),'visitantes')}</div>`:''}</div>${warns(d)}${k==='jogo'?resBox(d):''}
 <div class="f"><div class="lb">Quando</div><div class="chips">${[0,-1,-2].map(n=>{const x=addD(today(),n);return chip(d.date===x,'ddate',x,n===-2?cap(DIAS[dt(x).getDay()]):cap(quando(x)))}).join('')}</div><input type="date" data-i="ddate" aria-label="Outra data" value="${d.date}" max="${today()}" style="margin-top:10px"></div>`;
 if(k!=='video')b+=`<div class="f"><div class="lb">Nota <span class="mut sm">(opcional)</span></div><div class="stars">${[1,2,3,4,5].map(n=>`<button class="${d.rate>=n?'on':''}" ${a('drate',n)} aria-label="${pl(n,'estrela','estrelas')}" aria-pressed="${d.rate===n}">★</button>`).join('')}</div></div>`;
 if(k==='filme'&&!d.id)b+=`<p class="mut sm">Ao salvar, o filme sai da fila e vai para "${esc(catV().name)}".</p>`;
 if(d.id)b+=`<button class="btn d w" ${a('dellog',d.id)}>Excluir registro</button>`;
 return{...(volta?{bk:'voltar'}:{}),t:esc(t.icon+' '+t.name),b,f:`<button class="btn a w" ${a('savelog')}>${d.id?'Salvar alterações':'Registrar'}</button>`}}
const svg0=n=>`<span style="width:24px;height:24px;display:block" class="ib0">${svg(n)}</span>`;
function saveLog(){const d=D,k=kindOf(d);
 if(k==='filme'&&!d.title)return toast('Escolha o filme antes de registrar.');
 if(k==='jogo'&&!d.gameId)return toast('Escolha o jogo antes de registrar.');
 if(!d.people.length)return toast('Marque quem participou.');
 if(!d.min&&k!=='passeio'&&k!=='outro')return toast('Informe a duração.');
 snap();d.title=(d.title||'').trim();
 if(k==='filme'){if(d.nf){d.filmId=addFilm(d.nf,catV().id)[0].id;delete d.nf}const f=F(d.filmId);if(f){if(d.min&&(!f.min||fmOn(d)))f.min=d.min;if(!d.id&&C(f.cat).kind!=='visto'){f.cat=catV().id}}}
 delete d.fm;if(k==='jogo'){limpaRes(d);if(!d.res?.length)delete d.res;d.title=G(d.gameId)?.name||d.title;if(!d.id&&d.date===today())delete S.plan[d.date]}
 if(!d.people.includes('visit'))delete d.visit;
 const w=warns(d);
 if(d.id){const i=S.logs.findIndex(l=>l.id===d.id);S.logs[i]=d}else S.logs.push({...d,id:uid(),at:Date.now()});
 const ok=save(),fim=cb=>{const v=volta;volta=null;if(v){open_(v);cb()}else close_(cb)};fim(()=>ok&&toast(w?'Registrado. O limite de videogame da semana foi ultrapassado.':d.id?'Registro atualizado.':'Registrado.',true))}

/* ---------- pesquisa de filme ---------- */
let Q=null,ctl=null,tq;
function stopSearch(){clearTimeout(tq);ctl?.abort();ctl=null}
function openFind(mode,q='',fid){Q={mode,q,fid,res:[],st:'',cat:catF().id};open_(sFind);if(q)runFind(0)}
function sFind(){return{t:Q.mode==='log'?'Qual filme?':Q.mode==='data'?'Buscar dados do filme':Q.mode==='game'?'Adicionar jogo':'Pesquisar filme',b:`<div style="position:sticky;top:-4px;background:var(--bg);padding:4px 0 12px;z-index:2"><input type="search" id="fq" data-i="fq" autofocus aria-label="Pesquisar" placeholder="${Q.mode==='game'?'Nome do jogo':'Nome do filme ou link do IMDb'}" value="${esc(Q.q)}" enterkeyhint="search"></div>${Q.mode==='add'?`<div class="f"><div class="lb">Guardar em</div><div class="chips">${S.cats.map(c=>chip(Q.cat===c.id,'qcat',c.id,esc(c.icon+' '+c.name))).join('')}</div></div>`:''}${Q.mode==='game'?`<button class="link" style="margin-bottom:10px" ${a('manygames')}>Escrever vários nomes de uma vez</button>`:''}<div id="fr">${findRes()}</div>`}}
function findRes(){const q=norm(Q.q);let h='';
 if(Q.mode==='log'){const inQ=queue(),oth=S.films.filter(f=>C(f.cat).kind!=='fila').sort((x,y)=>x.title.localeCompare(y.title,'pt'));const L=(q?[...inQ,...oth].filter(f=>norm(f.title).includes(q)):inQ).slice(0,8);
  if(L.length)h+=`<h3 style="margin:4px 0 8px">${q?'Nos meus filmes':'Na fila'}</h3><div class="list" style="margin-bottom:18px">${L.map(f=>`<button class="row" ${a('usefilm',f.id)}>${poster(f)}<span class="g"><b>${esc(f.title)}</b><span class="mut sm">${filmMeta(f)}</span></span></button>`).join('')}</div>`}
 if(q){h+=`<h3 style="margin:4px 0 8px">Na internet</h3>`;
  if(Q.st==='wait')h+=empty('Pesquisando…');
  else if(Q.st==='err')h+=empty(esc(Q.err),`<button class="btn" ${a('refind')}>Tentar de novo</button>`);
  else if(Q.st==='ok'&&!Q.res.length)h+=empty('Nada encontrado com esse nome.');
  else if(Q.res.length)h+=`<div class="list">${Q.res.map((f,i)=>`<button class="row" ${a('pickres',i)}>${Q.mode==='game'?'<span class="em">🎲</span>':poster(f)}<span class="g"><b>${esc(f.title)}</b><span class="mut sm">${f.pmin||f.tmax?esc(jgMeta(f)):[f.year||'',f.min?hm(f.min):'',f.orig&&f.orig!==f.title?f.orig:''].filter(Boolean).map(esc).join(' · ')}</span></span></button>`).join('')}</div>`;
  if(Q.mode!=='data'&&!ttOf(Q.q))h+=`<button class="btn w" style="margin-top:12px" ${a('manual')}>Usar "${esc(Q.q.trim())}" sem pesquisar</button>`;
  const ext=(u,t)=>`<a class="btn w" style="margin-top:10px;color:inherit;text-decoration:none" target="_blank" rel="noopener" href="${u}">${t}</a>`;
  if(!ttOf(Q.q))h+=Q.mode==='game'?ext(google(Q.q.trim()+' jogo de tabuleiro'),'Pesquisar no Google'):ext('https://www.imdb.com/find/?s=tt&q='+encodeURIComponent(Q.q.trim()),'Procurar no IMDb')}
 return h}
const drawFind=()=>{const e=$('#fr');if(e&&Q)e.innerHTML=findRes()};
function runFind(ms=550){stopSearch();if(norm(Q.q).length<2){Q.st='';Q.res=[];return drawFind()}
 Q.st='wait';drawFind();const my=Q;
 tq=setTimeout(async()=>{const c=ctl=new AbortController(),to=setTimeout(()=>c.abort('t'),25000);
  try{const r=await(my.mode==='game'?buscaJogos:searchFilms)(my.q.trim(),c.signal);if(c!==ctl)return;my.res=r;my.st='ok';if(my.mode!=='game')addPosters(r,c.signal).then(()=>{if(Q===my&&my.res===r)drawFind()})}
  catch(e){if(c!==ctl)return;my.st='err';my.err=!navigator.onLine?'Você está sem internet.':e.status===429?'Muitas pesquisas seguidas. Espere um minuto e tente de novo.':e.status===401?'A chave do TMDB não foi aceita. Confira em Configurações.':'A pesquisa não respondeu.'}
  finally{clearTimeout(to)}
  if(Q===my)drawFind()},ms)}
const nextPos=()=>Math.max(0,...S.films.map(f=>f.pos))+1;
const same=(f,x)=>(x.src&&f.src===x.src)||(x.imdb&&f.imdb===x.imdb)||(norm(f.title)===norm(x.title)&&(!f.year||!x.year||f.year===x.year));
function addFilm(x,cat){let f=S.films.find(f=>same(f,x));if(f){for(const k of['year','min','poster','foto','src','imdb','cls','en'])if(!f[k]&&x[k])f[k]=x[k];if(!f.genres.length)f.genres=x.genres||[];return[f,false]}
 f={id:uid(),title:x.title,year:x.year||0,min:x.min||0,genres:x.genres||[],poster:x.poster||'',src:x.src||'',imdb:x.imdb||'',...(x.cls?{cls:x.cls}:{}),...(x.en?{en:x.en}:{}),...(x.foto?{foto:x.foto}:{}),cat,pos:nextPos(),added:today()};S.films.push(f);return[f,true]}
let busy=false;
async function pickRes(x){if(busy)return;
 if(Q.mode==='game'){const[n,g]=addGames([x]);if(x.tmax||x.pmax||x.age||x.year)poeDados(g,x,false);save();if(gret==='log'&&D){D.gameId=g.id;D.title=g.name;if(g.min)D.min=g.min;stopSearch();return open_(sLog)}
  Q.q='';Q.res=[];Q.st='';drawSheet(true);return toast(n?`"${g.name}" entrou no rodízio.`:`"${g.name}" já estava na lista.`)}
 busy=true;const my=Q;if(x.src){try{x=await detail(x,AbortSignal.timeout(20000))}catch(e){toast('Não consegui trazer todos os dados do filme.')}}if(my.mode!=='data'&&!S.films.some(f=>same(f,x)&&temCapa(f)))x=await acharCapa(x);busy=false;
 if(Q!==my||!sheet)return;
 if(my.mode==='data'){snap();const f=F(my.fid);Object.assign(f,{title:x.title,year:x.year,min:x.min||f.min,genres:x.genres,poster:x.poster||f.poster,src:x.src,imdb:x.imdb||f.imdb||''});S.logs.forEach(l=>{if(l.filmId===f.id)l.title=f.title});save();fid=f.id;open_(sFilm);return toast('Dados do filme atualizados.',true)}
 const ja=S.films.find(f=>same(f,x));if(my.mode==='log'){if(ja||temCapa(x))return useFilm(ja||x);NF={x,ok:useFilm};return open_(sCapa)}
 if(!ja&&!temCapa(x)){NF={x,ok:y=>{snap();const[f]=addFilm(y,my.cat);save();close_(()=>toast(`"${f.title}" adicionado em ${C(f.cat).name}.`,true))}};return open_(sCapa)}
 snap();const[f,nw]=addFilm(x,my.cat);if(!nw)f.cat=my.cat;save();Q.q='';Q.res=[];Q.st='';drawSheet(true);toast(nw?`"${f.title}" adicionado em ${C(f.cat).name}.`:`"${f.title}" já estava na lista; movi para ${C(f.cat).name}.`,true)}
function useFilm(f){if(f.id){D.filmId=f.id;delete D.nf}else{D.filmId='';D.nf=f}D.title=f.title;if(f.min)D.min=f.min;stopSearch();open_(sLog)}

let fid=null;
function sFilm(){const f=F(fid);if(!f)return{t:'Filme',b:''};const L=S.logs.filter(l=>l.filmId===f.id).sort((x,y)=>x.date<y.date?1:-1),inq=C(f.cat).kind==='fila',i=queue().indexOf(f);
 return{t:esc(f.title),b:`<div style="display:flex;gap:16px;margin-bottom:20px">${poster(f,'l')}<div style="min-width:0"><p>${[f.year||'',f.min?hm(f.min):'',f.cls||''].filter(Boolean).map(esc).join(' · ')||'sem duração'}</p><p class="mut sm" style="margin-top:6px">${esc((f.genres||[]).join(', '))}</p><p style="margin-top:8px">${inq?`${i+1}º da fila`:!L.length&&C(f.cat).kind==='visto'?'Já assistido, sem data registrada':L.length?`Assistido ${pl(L.length,'vez','vezes')}, a última em ${fd(L[0].date)}`:'Fora da fila'}</p></div></div>
 ${inq?`<div class="f"><div class="lb">Posição na fila</div><div class="chips"><button class="chip" ${a('mv','top')}>Primeiro</button><button class="chip" ${a('mv','up')}>Subir</button><button class="chip" ${a('mv','down')}>Descer</button><button class="chip" ${a('mv','end')}>Último</button></div></div>`:`<button class="btn p w" style="margin-bottom:20px" ${a('requeue',f.id)}>Voltar para a fila</button>`}
 <div class="f"><div class="lb">Categoria</div><div class="chips">${S.cats.map(c=>chip(f.cat===c.id,'fsetcat',c.id,esc(c.icon+' '+c.name))).join('')}</div></div>
 <div class="f"><div class="lb">Duração</div>${step('fmin',f.min?hm(f.min):'não sei','duração',1)}</div>
 ${L.length?`<h3 style="margin-bottom:8px">Quando assistimos</h3><div class="list" style="margin-bottom:20px">${L.map(logRow).join('')}</div>`:''}
 <div class="btns" style="margin-bottom:10px">${ext(trailer(f),'Ver trailer','btn')}${ext(imdbUrl(f),'Ver no IMDb','btn')}</div><div class="btns" style="margin-bottom:10px"><button class="btn" ${a('fotof')}>Trocar capa por foto</button>${f.foto?`<button class="btn" ${a('tirafoto','f')}>Tirar a foto</button>`:`<button class="btn" ${a('fdata',f.id)}>Buscar na internet</button>`}</div><button class="btn w" style="margin-bottom:10px" ${a('simil',f.id)}>Sugerir filmes parecidos</button><button class="btn d w" ${a('delfilm',f.id)}>Excluir</button>`,f:`<button class="btn a w" ${a('watched',f.id)}>${L.length?'Assistimos de novo':'Assistimos'}</button>`}}
function move(f,w){const q=queue(),i=q.indexOf(f);q.splice(i,1);q.splice(w==='top'?0:w==='end'?q.length:w==='up'?Math.max(0,i-1):i+1,0,f);q.forEach((x,k)=>x.pos=k);S.films.filter(x=>!q.includes(x)).forEach((x,k)=>x.pos=q.length+k)}

/* ---------- jogos ---------- */
let gid=null,gtxt='',gret='';
function sAddGame(){return{t:'Adicionar jogos',b:`<div class="f"><label for="gt">Um jogo por linha</label><textarea id="gt" data-i="gtxt" autofocus autocapitalize="words" rows="6">${esc(gtxt)}</textarea></div>`,f:`<button class="btn p w" ${a('savegames')}>Adicionar</button>`}}
function addGames(items){let n=0,last=null;for(const x of items){const nm=x.title.trim();if(!nm)continue;let g=S.games.find(g=>norm(g.name)===norm(nm));if(!g){g={id:uid(),name:nm,min:x.min||0,...(x.poster?{poster:x.poster}:{}),...(x.en?{en:x.en}:{}),pos:S.games.length?Math.max(...S.games.map(y=>y.pos))+1:0};S.games.push(g);n++}else{if(!g.min&&x.min)g.min=x.min;if(!g.poster&&x.poster)g.poster=x.poster}last=g}return[n,last]}
let sd='';
function sSwap(){const p=gamePlan(60).find(x=>x.date===sd);return{t:`Jogo de ${DIAS[dt(sd).getDay()]}, ${fd(sd)}`,b:`${p?`<button class="btn w" style="margin-bottom:14px" ${a('skip',p.g.id)}>Pular "${esc(p.g.name)}" por agora</button>`:''}<div class="list">${rot().map(g=>`<button class="row" ${a('setplan',g.id)}>${gpo(g)}<span class="g"><b>${esc(g.name)}</b><span class="mut sm">${lastPlay(g)?'última vez: '+fd(lastPlay(g)):'ainda não jogado'}</span></span>${p?.g===g?svg0('check'):''}</button>`).join('')}</div>`}}

/* ---------- CSV: importar ---------- */
let I=null;
function sCsv(){const j=I.kind==='jogo';if(!I.items)return{t:j?'Importar jogos':'Importar filmes',b:`<p style="margin-bottom:14px">Escolha um arquivo CSV com um ${j?'jogo':'filme'} por linha. ${j?'A coluna <b>duração</b> é opcional.':'As colunas <b>ano</b>, <b>duração</b> e <b>categoria</b> são opcionais. Listas exportadas do IMDb também funcionam. O app procura a capa de cada um, e só entra filme com capa.'}</p><div class="btns one"><button class="btn p" ${a('csvfile')}>Escolher arquivo</button><button class="btn" ${a('csvmodel')}>Baixar modelo</button></div>`};
 const it=I.items,known=!j&&it.some(x=>x.cat&&S.cats.some(c=>norm(c.name)===norm(x.cat)));
 return{t:`${pl(it.length,j?'jogo encontrado':'filme encontrado',j?'jogos encontrados':'filmes encontrados')}`,b:`${j?'':`<div class="f"><div class="lb">${known?'Colocar os que não têm categoria em':'Colocar em'}</div><div class="chips">${S.cats.map(c=>chip(I.cat===c.id,'icat',c.id,esc(c.icon+' '+c.name))).join('')}</div></div>`}<div class="list">${it.slice(0,100).map(x=>`<div class="row" style="min-height:52px"><span class="g"><b>${esc(x.title)}</b>${x.year||x.min||x.cat?`<span class="mut sm">${[x.year||'',x.min?hm(x.min):'',x.cat].filter(Boolean).map(esc).join(' · ')}</span>`:''}</span></div>`).join('')}</div>${it.length>100?`<p class="mut" style="margin-top:10px">e mais ${it.length-100}</p>`:''}`,f:I.prog?`<p id="prog" class="mut" style="text-align:center;padding:10px" aria-live="polite">${I.prog}</p>`:`<button class="btn p w" ${a('csvgo')}>Importar ${it.length}</button>`}}
let enr=false;
async function enrich(){if(enr)return;enr=true;render();let ok=0,no=0,fail=0;
 for(const id of S.films.filter(semDados).map(f=>f.id)){const f=F(id);if(!f)continue;
  try{const sig=AbortSignal.timeout(25000),R=await searchFilms(f.imdb||f.title,sig),n=norm(f.title);
   // só aceita quando o nome bate exatamente, para não trocar um filme por outro
   const c=f.imdb?R:R.filter(x=>(norm(x.title)===n||norm(x.orig)===n)&&(!f.year||!x.year||Math.abs(f.year-x.year)<=1));
   if(c[0]&&(f.imdb||f.year||c.length===1||S.set.tmdb||(c[0].links||0)>2*(c[1].links||0))){const x=await detail(c[0],sig),g=F(id);if(g&&(x.min||g.min)){if(g.imdb&&x.title){g.title=x.title;S.logs.forEach(l=>{if(l.filmId===g.id)l.title=x.title})}g.min=g.min||x.min;g.imdb=g.imdb||x.imdb||'';g.year=g.year||x.year;g.genres=g.genres.length?g.genres:x.genres;g.poster=g.poster||x.poster;g.src=x.src;save();ok++;fail=0}else no++}else no++
  }catch(e){if(++fail>=3)break}
  if(tab==='films'&&!sheet&&V.films==='lib'){const e=$('#lib');if(e)e.innerHTML=libList()}
  await new Promise(r=>setTimeout(r,350))}
 enr=false;if(!sheet)render();toast(fail>=3?`A pesquisa parou de responder. ${pl(ok,'filme completado','filmes completados')}.`:`${pl(ok,'filme completado','filmes completados')}.${no?` ${no} sem resultado certo: abra o filme e toque em "Buscar na internet".`:''}`)}
