"""Junta os arquivos de src/ em um único index.html. Uso: python3 build.py <fonte.woff2> <destino>"""
import base64,re,shutil,sys,pathlib
from PIL import Image,ImageDraw
src=pathlib.Path(__file__).parent;out=pathlib.Path(sys.argv[2]);out.mkdir(exist_ok=True)
r=lambda n:(src/n).read_text(encoding='utf-8')
font=base64.b64encode(open(sys.argv[1],'rb').read()).decode()
css=f"@font-face{{font-family:Bric;src:url(data:font/woff2;base64,{font}) format('woff2');font-weight:200 800}}\n"+r('style.css')
js='\n'.join(r(n) for n in('core.js','sync.js','top.js','sug.js','ui.js','pick.js','jogos.js','dup.js','busca.js','apagar.js','versao.js','main.js'))
IC=dict(re.findall(r"(\w+):'(<[^']+)'",r('ui.js')))
S=lambda n:f'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">{IC[n]}</svg>'
t=lambda k,i,l:f'<button data-a="tab" data-v="{k}" data-t="{k}">{S(i)}{l}</button>'
nav='<div class="brand"><img src="icon-192.png" alt="">Entretenimento</div>'+t('home','home','Início')+t('films','film','Filmes')+f'<button class="add" data-a="add" aria-label="Registrar atividade">{S("plus")}<span>Registrar</span></button>'+t('games','dice','Jogos')+t('stats','bars','Painéis')+f'<button class="cfg" data-a="settings">{S("gear")}Configurações</button>'
h=r('shell.html')
for k,v in(('/*CSS*/',css),('/*NAV*/',nav),('/*JS*/',js)):h=h.replace(k,v)
(out/'index.html').write_bytes(h.encode('utf-8'))
for n in('sw.js','manifest.json','jogos.json'):shutil.copy(src/n,out/n)
# ícone: ingresso com um peão
im=Image.new('RGB',(2048,2048),'#0d5c56');d=ImageDraw.Draw(im)
d.rounded_rectangle((400,560,1648,1488),110,fill='#eef3f1')
for x in(400,1648):d.ellipse((x-110,914,x+110,1134),fill='#0d5c56')
for y in range(640,1440,120):d.rounded_rectangle((1310,y,1334,y+60),12,fill='#0d5c56')
o='#c8401a';d.ellipse((770,690,1010,930),fill=o);d.polygon([(840,880),(940,880),(1030,1300),(750,1300)],fill=o);d.rounded_rectangle((700,1270,1080,1370),50,fill=o)
for s in(192,512):im.resize((s,s),Image.LANCZOS).save(out/f'icon-{s}.png')
