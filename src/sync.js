/* ---------- os mesmos registros em todos os aparelhos (Firebase Realtime Database, pela API REST) ----------
   Cada filme, jogo, registro etc. é gravado separado, com a hora da mudança: vale a mais recente.
   O endereço do banco e a chave ficam só no link secreto, nunca no código. */
const LKEY='entretenimento.link',SKEY='entretenimento.sinc',COLS=['people','types','cats','games','films','logs'],LOCAL=['tema','ultBackup','inicio'];
const REGRAS='{"rules":{"f":{"$k":{".read":"$k.length >= 24",".write":"$k.length >= 24"}}}}';
let LK=null,sh={},pend={},es=null,live=false,sy={st:'',at:0,err:''},ft=0,rt=0,flying=false,visto=0;
// código curto do grupo: aparelhos com o mesmo código estão espelhados (não revela o link)
const grupo=()=>LK?hash('grupo:'+LK.k).slice(-4).toUpperCase():'';
const lsGet=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const syStore=()=>{try{localStorage.setItem(SKEY,JSON.stringify({sh,pend}))}catch(e){}};
const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const kenc=s=>encodeURIComponent(s).replace(/\./g,'%2E'); // o banco não aceita . # $ [ ] / nas chaves
function recs(st){const m=new Map();
 for(const c of COLS)for(const x of st[c])m.set(kenc(c+':'+x.id),JSON.stringify(x));
 for(const c of['people','types','cats'])m.set('ord%3A'+c,JSON.stringify(st[c].map(x=>x.id)));
 for(const d in st.plan)m.set(kenc('plan:'+d),JSON.stringify(st.plan[d]));
 for(const k in st.set)if(!LOCAL.includes(k)&&st.set[k]!==undefined)m.set(kenc('set:'+k),JSON.stringify(st.set[k]));
 return m}
function applyTo(st,ch){const ord=[];
 for(const[k0,d]of ch){const k=decodeURIComponent(k0),i=k.indexOf(':'),c=k.slice(0,i),id=k.slice(i+1);let v=null;try{v=d===null?null:JSON.parse(d)}catch(e){continue}
  if(COLS.includes(c)){const j=st[c].findIndex(x=>x.id===id);if(v===null){if(j>=0)st[c].splice(j,1)}else if(v&&v.id===id){if(j>=0)st[c][j]=v;else st[c].push(v)}}
  else if(c==='ord'&&Array.isArray(v))ord.push([id,v]);
  else if(c==='plan'){if(v===null)delete st.plan[id];else st.plan[id]=v}
  else if(c==='set'&&!LOCAL.includes(id)&&v!==null)st.set[id]=v}
 for(const[c,o]of ord)if(st[c]){const p=x=>{const i=o.indexOf(x.id);return i<0?1e6:i};st[c].sort((a,b)=>p(a)-p(b))}
 return st}
function syncMark(){if(!LK)return;const r=recs(S),t=Date.now();let d=false;
 for(const[k,j]of r){const h=hash(j);if(sh[k]===h)delete pend[k];else{d=true;if(pend[k]?.[0]!==h)pend[k]=[h,t]}}
 for(const k in sh)if(!r.has(k)){d=true;if(pend[k]?.[0]!=='x')pend[k]=['x',t]}
 syStore();if(d){clearTimeout(ft);ft=setTimeout(flush,700)}}
const node=()=>LK.u+'/f/'+LK.k;
async function flush(keep){
 if(!LK||!live||flying)return;const my=LK,r=recs(S),ks=Object.keys(pend).filter(k=>pend[k][0]==='x'?!r.has(k):r.has(k)).slice(0,150);if(!ks.length)return;
 flying=true;let ok=false;const my_=my,body={},sent={};
 for(const k of ks){const j=r.get(k);sent[k]=j===undefined?'x':hash(j);body[k]=j===undefined?{t:pend[k][1],x:1}:{t:pend[k][1],d:j}}
 try{const txt=JSON.stringify(body),vivo=keep===true&&txt.length<60000; // o navegador recusa envio grande ao fechar
  const q=await fetch(node()+'.json?print=silent',{method:'PATCH',body:txt,keepalive:vivo,signal:vivo?undefined:AbortSignal.timeout(20000)});ok=q.ok;if(!ok)sErr(q.status)}catch(e){}
 flying=false;if(my!==LK)return;
 if(ok){for(const k of ks){if(sent[k]==='x')delete sh[k];else sh[k]=sent[k];if(pend[k]?.[0]===sent[k])delete pend[k]}sy={st:'on',at:Date.now(),err:''};syStore();syncMark();sDraw()}
 else{clearTimeout(ft);ft=setTimeout(flush,15000)}}
function applyRemote(map,full){
 const cur=recs(S),ch=[];
 for(const k in map){const v=map[k];if(!v||typeof v!=='object'){delete sh[k];continue}
  const dh=v.x?'x':hash(String(v.d)),lh=cur.has(k)?hash(cur.get(k)):'x';
  if(lh===dh){if(v.x)delete sh[k];else sh[k]=dh;delete pend[k];continue}
  if(!v.x&&sh[k]===dh)continue; // o aparelho está na frente e ainda vai enviar
  if(pend[k]&&pend[k][1]>v.t){if(v.x)delete sh[k];else sh[k]=dh;continue}
  ch.push([k,v.x?null:String(v.d)]);if(v.x)delete sh[k];else sh[k]=dh;delete pend[k]}
 if(full)for(const k in sh)if(!(k in map))delete sh[k];
 if(ch.length){S=sane(applyTo(S,ch));if(undoSnap)undoSnap=JSON.stringify(applyTo(JSON.parse(undoSnap),ch));save()}
 else syncMark();
 return ch.length}
function sErr(st){sy={...sy,st:'err',err:st===401||st===403?'O banco recusou o acesso. Confira se as regras foram publicadas.':st===404?'Não encontrei esse banco. Confira o endereço.':'Sem conexão com o banco. O app continua funcionando e envia depois.'};sDraw()}
const sDraw=()=>{const e=$('#syst');if(e)e.innerHTML=syTxt()};
function connect(){
 if(!LK||es||document.hidden)return;clearTimeout(rt);const my=es=new EventSource(node()+'.json');visto=Date.now();
 my.addEventListener('keep-alive',()=>{visto=Date.now()});
 const got=(e,full)=>{if(es!==my)return;visto=Date.now();let o;try{o=JSON.parse(e.data)}catch(x){return}if(!o)return;
  let m=o.path==='/'?o.data||{}:{[o.path.split('/')[1]]:o.path.split('/').length>2?undefined:o.data};if(o.path.split('/').length>2)return;
  live=true;const all=full&&o.path==='/',n=applyRemote(m,all);sy={st:'on',at:Date.now(),err:''};sDraw();
  if(n&&!sheet&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName))render();if(all)flush()};
 my.addEventListener('put',e=>got(e,true));my.addEventListener('patch',e=>got(e,false));
 my.addEventListener('cancel',()=>{sErr(401);disconnect()});
 my.onerror=()=>{if(es!==my)return;live=false;if(my.readyState===2){es=null;fetch(node()+'.json?shallow=true').then(r=>sErr(r.ok?0:r.status),()=>sErr(0));rt=setTimeout(connect,20000)}else if(sy.st!=='err')sErr(0)}}
function disconnect(){es?.close();es=null;live=false;clearTimeout(rt)}
function reconnect(){if(!LK)return;disconnect();sy={...sy,st:'',err:''};sDraw();connect()}
// o banco manda sinal a cada 30 s; sem sinal, a conexão caiu calada (troca de rede no celular)
setInterval(()=>{if(es&&!document.hidden&&Date.now()-visto>75000)reconnect()},20000);
function unlink(){disconnect();clearTimeout(ft);LK=null;sh={};pend={};sy={st:'',at:0,err:''};localStorage.removeItem(LKEY);localStorage.removeItem(SKEY)}
const dbUrl=s=>{s=String(s||'').trim().replace(/^(?!https?:)/i,'https://');try{const u=new URL(s);return/^[a-z0-9-]+(\.[a-z0-9-]+)?\.(firebaseio\.com|firebasedatabase\.app)$/i.test(u.hostname)?'https://'+u.hostname.toLowerCase():/^(localhost|127\.0\.0\.1)$/.test(u.hostname)?u.origin:''}catch(e){return''}};
const b64=s=>btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const linkUrl=()=>location.origin+location.pathname+'#familia='+b64(LK.u+' '+LK.k);
function readLink(h){const m=String(h).match(/#familia=([\w-]+)/);if(!m)return null;try{const[u,k]=atob(m[1].replace(/-/g,'+').replace(/_/g,'/')).split(' ');return dbUrl(u)===u&&/^[a-z0-9]{24,64}$/.test(k)?{u,k}:null}catch(e){return null}}
// junta o que já existia neste aparelho com o que está no banco, sem repetir pessoa, filme ou jogo de mesmo nome
function juntar(R,L){const map={people:{},types:{},cats:{},films:{},games:{}},nm=x=>norm(x.name);
 for(const c of['people','types','cats','games'])for(const x of L[c]){const y=R[c].find(y=>y.id===x.id||y.ids?.includes(x.id))||R[c].find(y=>nm(y)===nm(x));if(y)map[c][x.id]=y.id;else if(c==='people'||c==='games'||L.logs.some(l=>l.type===x.id)||L.films.some(f=>f.cat===x.id)){R[c].push(x);map[c][x.id]=x.id}}
 for(const x of L.films){const y=R.films.find(y=>y.id===x.id||y.ids?.includes(x.id))||R.films.find(y=>same(y,x));if(y){map.films[x.id]=y.id;if(!y.poster&&x.poster)y.poster=x.poster;if(C2(L,x.cat)==='visto'&&C2(R,y.cat)!=='visto')y.cat=R.cats.find(c=>c.kind==='visto').id}else{R.films.push({...x,cat:map.cats[x.cat]||x.cat});map.films[x.id]=x.id}}
 for(const l of L.logs)if(!R.logs.some(y=>y.id===l.id))R.logs.push({...l,type:map.types[l.type]||l.type,people:l.people.map(p=>map.people[p]||p),...(l.filmId?{filmId:map.films[l.filmId]||l.filmId}:{}),...(l.gameId?{gameId:map.games[l.gameId]||l.gameId}:{})});
 return sane(R)}
const C2=(st,id)=>st.cats.find(c=>c.id===id)?.kind;
async function join(lk,novo){
 const r=await fetch(lk.u+'/f/'+lk.k+'.json',{signal:AbortSignal.timeout(25000)});if(!r.ok){const e=new Error;e.status=r.status;throw e}
 const map=await r.json()||{},ch=Object.entries(map).filter(([,v])=>v&&!v.x).map(([k,v])=>[k,String(v.d)]);
 if(!ch.length&&!novo){const e=new Error;e.vazio=1;throw e}
 if(novo){const o=await fetch(lk.u+'/f.json?shallow=true').catch(()=>null);if(o?.ok){const e=new Error;e.aberto=1;throw e}}
 try{localStorage.setItem(PREV,JSON.stringify(S))}catch(e){}
 disconnect();clearTimeout(ft);undoSnap=null;sh={};pend={};
 if(ch.length){const b=seed();for(const c of COLS)b[c]=[];const loc=S.set,R=sane(applyTo(b,ch));for(const[k,d]of ch)sh[k]=hash(d);S=S.ready?juntar(R,S):R;for(const k of LOCAL)if(loc[k]!==undefined)S.set[k]=loc[k]}
 S.ready=true;loadErr=false;LK=lk;localStorage.setItem(LKEY,JSON.stringify(lk));save();connect()}
const joinErr=e=>e.vazio?'Esse link não tem registros. Peça um link novo no aparelho principal.':e.aberto?'O banco está aberto para qualquer pessoa. Troque as regras pelas do passo 4 e publique.':e.status===401||e.status===403?'O banco recusou o acesso. Confira se as regras foram publicadas.':e.status===404?'Não encontrei esse banco. Confira o endereço.':navigator.onLine?'O banco não respondeu. Confira o endereço e tente de novo.':'Você está sem internet.';
/* telas */
let ne='',nl=null,joining=false;
const syHora=()=>sy.at?` · conferido às ${new Date(sy.at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`:'';
const syTxt=()=>{const n=Object.keys(pend).length;return sy.st==='err'?`<b>⚠ ${esc(sy.err)}</b>`:sy.st==='on'?(n?`Enviando ${pl(n,'mudança','mudanças')}…`:'✓ Este aparelho está em dia'+syHora()):'Conectando…'};
function sSync(){
 if(LK)return{bk:1,t:'Usar em vários aparelhos',b:`<div class="card" id="syst" style="margin-bottom:12px;padding:14px 16px" aria-live="polite">${syTxt()}</div>
 <div class="card" style="margin-bottom:12px;padding:14px 16px"><div class="mut sm">Código do grupo</div><div class="big num">${grupo()}</div><div class="mut sm">${pl(S.logs.length,'registro','registros')} · ${pl(S.films.length,'filme','filmes')} · ${pl(S.games.length,'jogo','jogos')}</div></div>
 <p class="mut sm" style="margin-bottom:14px">Os aparelhos espelhados mostram o <b>mesmo código</b>. Se o código for diferente, envie o link daqui e abra no outro aparelho: os registros dele são somados, sem apagar nada.</p>
 <button class="btn w" style="margin-bottom:18px" ${a('lksync')}>Sincronizar agora</button><p style="margin-bottom:14px">Envie este link para o outro celular ou para o computador e abra lá. Depois, no celular, instale pelo menu do Chrome em <b>Adicionar à tela inicial</b>.</p>
 <div class="btns one">${navigator.share?`<button class="btn p" ${a('lkshare')}>Enviar o link</button>`:''}<button class="btn ${navigator.share?'':'p'}" ${a('lkcopy')}>Copiar o link</button></div><p class="mut sm" style="margin:14px 0 28px">Quem tiver o link vê e altera tudo. Mande só para a família.</p><button class="btn d w" ${a('unlink')}>Parar de sincronizar neste aparelho</button>`};
 return{bk:1,t:'Usar em vários aparelhos',b:`<p style="margin-bottom:14px">Os registros ficam iguais nos celulares e no computador, por um banco gratuito do Google. Faça isto uma vez, em um só aparelho; os outros entram pelo link.</p>
 <ol style="padding-left:22px;margin:0 0 18px;display:grid;gap:8px"><li>Abra <a href="https://console.firebase.google.com" target="_blank" rel="noopener">console.firebase.google.com</a> e crie um projeto.</li><li>No menu, abra <b>Realtime Database</b> e crie o banco no <b>modo bloqueado</b>.</li><li>Na aba <b>Regras</b>, apague tudo.</li><li>Cole estas regras e toque em <b>Publicar</b>.<br><button class="btn" style="margin-top:8px" ${a('rulescopy')}>Copiar as regras</button></li><li>Na aba <b>Dados</b>, copie o endereço do banco e cole aqui.</li></ol>
 <div class="f"><label for="dbu">Endereço do banco</label><input type="text" id="dbu" data-i="dbu" value="${esc(ne)}" placeholder="https://….firebaseio.com" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="url"></div>`,f:`<button class="btn p w" ${joining?'disabled':''} ${a('dbgo')}>${joining?'Conectando…':'Conectar'}</button>`}}
function sJoin(){return{t:'Entrar no app da família',b:`<p style="margin-bottom:14px">Este aparelho vai mostrar os mesmos registros dos outros.</p>${S.ready&&(S.logs.length||S.films.length)?`<div class="note"><span>O que já está aqui (${pl(S.logs.length,'registro','registros')}, ${pl(S.films.length,'filme','filmes')}) será somado aos da família, sem repetir.</span></div>`:''}`,f:`<button class="btn p w" ${joining?'disabled':''} ${a('dojoin')}>${joining?'Conectando…':'Entrar'}</button>`}}
const copiar=async(t,m)=>{try{await navigator.clipboard.writeText(t);toast(m)}catch(e){toast('Não consegui copiar.')}};
const syA={
 lksync:()=>{reconnect();toast('Conferindo com os outros aparelhos…')},
 rulescopy:()=>copiar(REGRAS,'Regras copiadas.'),lkcopy:()=>copiar(linkUrl(),'Link copiado.'),
 lkshare:()=>navigator.share({title:'Entretenimento',text:'Nosso app de entretenimento',url:linkUrl()}).catch(()=>{}),
 unlink:()=>{unlink();redraw();toast('Este aparelho não sincroniza mais. Os dados continuam aqui.')},
 dbgo:async()=>{const u=dbUrl(ne);if(!u)return toast('O endereço termina em firebaseio.com ou firebasedatabase.app.');if(joining)return;joining=true;redraw();
  const k=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
  try{await join({u,k},true);joining=false;redraw();toast('Conectado. Agora envie o link para os outros aparelhos.')}catch(e){joining=false;redraw();toast(joinErr(e))}},
 dojoin:async()=>{if(joining||!nl)return;joining=true;redraw();try{await join(nl);joining=false;nl=null;close_(()=>{render();toast('Pronto. Este aparelho está igual aos outros.')})}catch(e){joining=false;redraw();toast(joinErr(e))}}};
function openLink(h){const l=readLink(h);if(!l)return false;if(LK&&LK.k===l.k)return true;nl=l;open_(sJoin);if(!S.ready)syA.dojoin();return true}
