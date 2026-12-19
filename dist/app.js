'use strict';
const el=id=>document.getElementById(id),all=s=>document.querySelectorAll(s);
const fmt=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const money=n=>'R$ '+fmt.format(n);
const decimal=n=>n.toFixed(1).replace('.',',');
const million=n=>'R$ '+decimal(n/1e6)+' mi';
const pct=n=>decimal(n*100)+'%';
const labels=['Jan–Fev','Mar–Abr','Mai–Jun','Jul–Ago','Set–Out','Nov–Dez'];
const entry=Date.now();
const clock=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'America/Sao_Paulo'});
let paused=null,period='year',lastSecond=-1,previousRate=0;
const reduceMotion=matchMedia('(prefers-reduced-motion:reduce)');
function tick(){
 const now=paused??Date.now(),second=Math.floor(now/1000);
 const {value,rate,y}=estimate(now,period,entry);
 if(second!==lastSecond){
  el('clock').textContent=clock.format(now).replace(',',' ·').split(' · ').pop(); el('clock').title=clock.format(now); if(innerWidth>720)el('clock').textContent=clock.format(now).replace(',',' ·');
  lastSecond=second;
  if(y!==2026)el('note').textContent='Simulação para '+y+' com o perfil de 2026. Base oficial até junho de 2026.';
 }
 value.forEach((v,k)=>{
  const [integer,fraction]=fmt.format(v).split(',');
  if(el('whole'+k).textContent!==integer)el('whole'+k).textContent=integer;
  el('cent'+k).textContent=','+fraction;
  if(previousRate!==rate[0])el('rate'+k).textContent=money(rate[k]);
 });
 previousRate=rate[0];
}
function frame(){
 if(!paused&&(!reduceMotion.matches||Math.floor(Date.now()/1000)!==lastSecond))tick();
 requestAnimationFrame(frame);
}
tick();requestAnimationFrame(frame);
all('[data-period]').forEach(button=>button.onclick=()=>{
 period=button.dataset.period;
 all('[data-period]').forEach(b=>b.setAttribute('aria-pressed',b===button));
 tick();
});
el('stop').onclick=()=>{
 paused=paused===null?Date.now():null;
 el('stop').querySelector('use').setAttribute('href',paused?'#play':'#pause');
 el('stop').title=paused?'Retomar na hora atual':'Pausar contadores';
 el('stop').setAttribute('aria-label',el('stop').title);
 el('live').textContent=paused?'Estimativa pausada':'Estimativa em tempo real';
 el('live').parentNode.classList.toggle('paused',!!paused);tick();
};
all('.waves').forEach((node,index)=>{
 const a=index?'M-5 68 C105 20 182 116 320 63 S510 61 605 13':'M-5 57 C117 94 168 24 305 62 S462 7 605 24';
 let lines='';
 for(let i=0;i<13;i++){
  let d=index?
   'M-5 '+(68+i*2.2)+' C105 '+(20+i*5)+' 182 '+(116-i*3)+' 320 '+(63+i*2)+' S510 '+(61-i*3.5)+' 605 '+(13+i*4):
   'M-5 '+(57+i*2.5)+' C117 '+(94-i*3)+' 168 '+(24+i*4)+' 305 '+(62+i*1.9)+' S462 '+(7+i*6)+' 605 '+(24+i*3.8);
  lines+='<path d="'+d+'" opacity="'+(.26-i*.012)+'"/>';
 }
 node.innerHTML='<svg viewBox="0 0 600 90" preserveAspectRatio="none"><defs><linearGradient id="wave'+index+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="currentColor" stop-opacity=".15"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs><path d="'+a+'V96H-5Z" stroke="none" fill="url(#wave'+index+')"/>'+lines+'</svg>';
});
function chart(){
 const cumulative=el('mode').value==='sum',rows=cumulative?totals.slice(1):increments;
 const step=cumulative?1e9:2e8;
 let html='';
 for(let i=0;i<=4;i++){
  const label=i?'R$ '+(cumulative?i+' bi':i*200+' mi'):'R$ 0';
  html+='<div class="gridline" style="bottom:'+i*25+'%"><span>'+label+'</span></div>';
 }
 rows.forEach((r,i)=>{
  const title=(cumulative?'Até '+labels[i].slice(-3).toLowerCase():labels[i])+' · '+(i<3?'Oficial':'Projeção');
  const desc=title+', gastos '+money(r[0])+', impostos '+money(r[1]);
  html+='<button class="group '+(i>2?'estimated':'')+'" aria-label="'+desc+'">'+r.map(n=>'<span class="bar" style="height:'+n/step*25+'%"></span>').join('')+
   '<span class="month">'+labels[i]+'</span><span class="tip"><b>'+title+'</b><br>Gastos '+money(r[0])+'<br>Impostos '+money(r[1])+'</span></button>';
 });
 el('chart').innerHTML=html;
 all('.group').forEach(g=>g.onclick=()=>g.focus());
}
el('mode').onchange=chart;chart();
const taxTotal=reports[2][1];
function highlight(i){
 el('pieLabel').textContent=i<0?'Total':taxParts[i][0];
 el('pieValue').textContent=million(i<0?taxTotal:taxParts[i][1]);
 all('#ring circle').forEach((node,j)=>node.style.opacity=i===j||i<0?1:.35);
}
let angle=0;
taxParts.forEach(([name,n,color,desc],idx)=>{
 const size=100*n/taxTotal,gap=Math.min(.44,size*.17);
 el('ring').innerHTML+='<circle r="84" cx="100" cy="100" stroke="'+color+'" stroke-width="29" pathLength="100" stroke-dasharray="'+(size-gap)+' 100" stroke-dashoffset="'+(-angle)+'"/>';
 angle+=size;
 const b=document.createElement('button');
 b.innerHTML='<span><i style="background:'+color+'"></i>'+name+'</span><b>'+pct(n/taxTotal)+'</b>';
 b.title=desc+' · '+money(n);b.setAttribute('aria-label',name+' '+money(n)+'. Ver composição');
 b.onmouseenter=b.onfocus=()=>highlight(idx);b.onmouseleave=b.onblur=()=>highlight(-1);b.onclick=()=>show('taxes');
 el('parts').appendChild(b);
});
all('#ring circle').forEach((s,i)=>{s.onmouseenter=()=>highlight(i);s.onmouseleave=()=>highlight(-1)});
highlight(-1);
function official(){
 const n=+el('cut').value-1,record=reports[n];
 el('records').innerHTML=['Despesas pagas','Impostos arrecadados','Receitas totais'].map((label,k)=>'<div><span>'+label+'</span><strong>'+money(record[k])+'</strong></div>').join('');
 el('share').textContent='Os impostos representam '+pct(record[1]/record[2])+' das receitas. O total também inclui transferências e outras fontes.';
 el('report').href=documents[n];
}
el('cut').onchange=official;official();
function detail(rows){
 return rows.map(([name,n])=>'<div class="detail"><span>'+name+'</span><b>'+money(n)+'</b></div>').join('');
}
const link=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener">'+label+'</a>';
const pages={
 expenses:['Gastos públicos','<p>O relógio estima os pagamentos do orçamento municipal de 2026. Usa a coluna de despesas pagas do Anexo 1, incluindo operações entre órgãos do próprio município. Compromissos ainda sem pagamento e restos a pagar de anos anteriores ficam fora.</p><h3>Pagamentos de janeiro a junho de 2026</h3>'+detail(expenses)+detail([['Total pago',reports[2][0]]])+'<h3>Fonte</h3>'+link(documents[2]+'#page=3','RREO de Piracicaba, páginas 2 e 3')],
 taxes:['Impostos arrecadados','<p>Entram os valores registrados pelo município na linha “Impostos” do Anexo 1. Ficam de fora taxas, contribuições, transferências e os demais tributos estaduais e federais pagos na cidade.</p><h3>Arrecadação de janeiro a junho de 2026</h3>'+detail(taxParts.map(([s,n,c,d])=>[s==='Outros'?s:s+' · '+d,n]))+detail([['Total',taxTotal]])+'<h3>Como conferir</h3><p>O detalhamento vem da página 25 do RREO. “Outros” é a diferença entre a linha de impostos da página 1 e os quatro valores discriminados na página 25. O IRRF corresponde ao imposto de renda retido na fonte registrado como receita municipal.</p>'+link(documents[2]+'#page=25','Ver o detalhamento da Prefeitura')],
 method:['Fontes e metodologia','<p>Este projeto independente usa os relatórios fiscais de Piracicaba. Os contadores mostram estimativas contínuas. A Prefeitura não transmite cada pagamento ou recolhimento a este painel.</p>'+
 '<h3>O que foi publicado</h3><p>A base desta versão vai até 30 de junho de 2026. Os totais vêm do Anexo 1 do RREO. O gráfico usa as diferenças entre acumulados consecutivos para mostrar cada bimestre. A incorporação de novos relatórios é manual.</p>'+
 '<h3>Como o relógio avança</h3><p>Para gastos e impostos, calculamos separadamente quanto o total do primeiro semestre de 2026 cresceu em relação a 2025. Multiplicamos cada bimestre seguinte de 2025 por esse fator. Usamos R$ 1,36 bilhão em gastos e R$ 434,52 milhões em impostos como bases arredondadas de junho de 2025.</p>'+
 '<p>Dividimos o valor de cada bimestre pelos segundos do período. O relógio soma ao acumulado anterior essa média multiplicada pelo tempo decorrido em horário de Brasília. A aba “Desde que entrei” usa o instante em que a página foi aberta. Ao retomar, o relógio volta à hora atual.</p>'+
 '<p>O modelo distribui pagamentos e impostos de maneira uniforme dentro de cada bimestre. Na prática, vencimentos, obras e folhas de pagamento concentram valores em dias específicos. Os centavos servem para visualizar o movimento. Fora de 2026, o relógio repete o perfil de 2026 como simulação.</p>'+
 '<h3>Por que os gastos superam os impostos?</h3><p>O município também recebe repasses estaduais e federais, receitas de serviços e outros recursos. A diferença entre os contadores não mede o déficit público.</p>'+
 '<h3>Relatórios utilizados</h3><p>2026 · '+documents.slice(0,3).map((url,i)=>link(url,(i+1)+'º bimestre')).join(' · ')+'<br>2025 · '+documents.slice(3).map((url,i)=>link(url,(i+3)+'º bim.')).join(' · ')+'</p>'+
 '<p>'+link('https://piracicaba.sp.gov.br/servicos/relatorio-resumido-de-execucao-orcamentaria-rreo/','Relatórios da Prefeitura')+' · '+link('https://transparencia.piracicaba.sp.gov.br/','Portal da Transparência')+'</p><p>Referência para o formato do relógio: '+link('https://gastobrasil.com.br/municipios','Gasto Brasil')+'. O cálculo deste painel é próprio.</p>']
};
function show(key){
 const [title,html]=pages[key];el('modalTitle').textContent=title;el('content').innerHTML=html;
 el('dialog').showModal();el('dialog').scrollTop=0;
}
all('[data-modal]').forEach(b=>b.onclick=()=>show(b.dataset.modal));
el('dismiss').onclick=()=>el('dialog').close();
el('dialog').onclick=e=>{
 const r=e.currentTarget.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close();
};
el('csv').onclick=()=>{
 const num=n=>n.toFixed(2).replace('.',',');
 const rows=[['Piracicaba - SP','Período','Tipo','Gastos pagos no bimestre (R$)','Impostos no bimestre (R$)','Gastos acumulados (R$)','Impostos acumulados (R$)','Receitas totais acumuladas (R$)','RREO de referência']];
 increments.forEach((r,i)=>rows.push([2026,labels[i],i<3?'Oficial':'Projeção',...r.map(num),...totals[i+1].map(num),i<3?num(reports[i][2]):'',documents[i<3?i:i+1]]));
 rows.push([],['Impostos de janeiro a junho de 2026','Valor em reais'],...taxParts.map(([s,n])=>[s,num(n)]),[],['Despesas de janeiro a junho de 2026','Valor em reais'],...expenses.map(([s,n])=>[s,num(n)]));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 a.download='piracicaba-2026.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
function navState(){
 const scrolled=window.scrollY>80&&el('oficiais').getBoundingClientRect().top<innerHeight-80;
 all('nav a').forEach((a,i)=>a.classList.toggle('active',i===Number(scrolled)));
}
addEventListener('scroll',navState,{passive:true});navState();
