/* ---------- buscar nova versão ---------- */
let NV={st:'',v:''}; // st: '', busca, atual, nova, baixa, err
const maisNova=(x,y)=>{const a=x.split('.').map(Number),b=y.split('.').map(Number);for(let i=0;i<3;i++)if((a[i]||0)!==(b[i]||0))return(a[i]||0)>(b[i]||0);return false};
const nvTxt=()=>({busca:'Procurando…',baixa:'Atualizando…',atual:`Você já tem a mais nova, a ${VER}`,nova:`A versão ${NV.v} está pronta. Toque para atualizar`,err:NV.v})[NV.st]||`Você está na ${VER}`;
const nvRow=()=>`<button class="row" ${a('versao')}><span class="g"><b>${NV.st==='nova'?'⬇ Atualizar o app':'Buscar nova versão'}</b><span class="mut sm" role="status">${esc(nvTxt())}</span></span></button>`;
const nvSt=(st,v='')=>{NV={st,v};const e=$('#nv');if(e)e.innerHTML=nvRow()};
const nvLer=async u=>{const r=await fetch(u,{cache:'reload',signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error('http '+r.status);return r.text()};
async function versao(){if(['busca','baixa'].includes(NV.st))return;
 if(!navigator.onLine)return nvSt('err','Você está sem internet.');
 try{if(NV.st!=='nova'){nvSt('busca');const v=((await nvLer('sw.js')).match(/CACHE=PRE\+'([\d.]+)'/)||[])[1];if(!v)throw new Error('sem versão');return maisNova(v,VER)?nvSt('nova',v):nvSt('atual')}
  // baixa a página nova e só recarrega se ela já for a versão anunciada; os registros ficam no aparelho
  const v=NV.v;nvSt('baixa');const h=await nvLer('./');if(!h.includes(`VER='${v}'`))return nvSt('err','A versão nova ainda está sendo publicada. Tente em alguns minutos.');
  if('serviceWorker'in navigator)try{await(await navigator.serviceWorker.getRegistration())?.update()}catch(e){}
  location.reload()}
 catch(e){nvSt('err','Não consegui procurar agora. Tente de novo.')}}
