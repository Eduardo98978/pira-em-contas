'use strict';
// RREO, Anexo 01. Colunas de despesas pagas, impostos e receitas realizadas acumuladas.
const reports=[
 [360796031.11,104939317.50,531919945.15],
 [857112065.74,247298974.13,1129023828.33],
 [1431537214.28,466740934.59,1859596683.24]
];
const baseURL='https://piracicaba.sp.gov.br/wp-content/uploads/';
const documents=[
 '2023/05/RREO-1o-Bim-2026.pdf','2026/06/RREO-2o-bimestre-2026.pdf','2023/05/SICONFI_RREO-3o-Bimestre-publicado.pdf',
 '2023/05/RREO-3o-bimestre-publicado-1_organized.pdf','2023/05/SICONFI_RREO_7611_BIMESTRAL_4-formatado.pdf','2023/05/declaracao-RREO-5o-Bimestre-enviado.pdf','2023/05/SICONFI_RREO-6o-Bimestre.pdf'
].map(s=>baseURL+s);
const history25=[
 [1360000000,434520000], // Totais de junho de 2025 arredondados, conforme descrito no painel.
 [1861584769.27,571265826.59],
 [2375933042.21,713537510.36],
 [3002859365.63,850028875.74]
];
const taxParts=[
 ['ISS',225084959.66,'#00a783','Serviços'],
 ['IPTU',111684807.65,'#2866e8','Propriedade urbana'],
 ['IRRF',70784953.73,'#78adfc','Imposto de renda retido na fonte'],
 ['ITBI',58473119.53,'#f3b44e','Transmissão de imóveis'],
 ['Outros',713094.02,'#a0b0c5','Diferença para o total de impostos']
];
const expenses=[['Outras despesas correntes',712614788.94],['Pessoal e encargos sociais',613748490.57],['Despesas intraorçamentárias',46713997.15],['Investimentos',25362940.87],['Juros e encargos da dívida',16750043.92],['Amortização da dívida',16346952.83]];
const totals=[[0,0],...reports.map(r=>r.slice(0,2)),...history25.slice(1).map(row=>row.map((amount,k)=>Math.round(amount*reports[2][k]/history25[0][k]*100)/100))];
const increments=totals.slice(1).map((row,i)=>row.map((v,k)=>+(v-totals[i][k]).toFixed(2)));
const offset=3*3600000; // Horário de Brasília (UTC−3)
const startOf=(y,m,d=1)=>Date.UTC(y,m,d,3);
function point(ms){
 const d=new Date(ms-offset),y=d.getUTCFullYear(),m=d.getUTCMonth(),b=Math.floor(m/2);
 const begin=startOf(y,2*b),span=startOf(y,2*b+2)-begin;
 const rate=increments[b].map(v=>v*1000/span);
 const sum=rate.map((r,k)=>totals[b][k]+(ms-begin)*r/1000);
 return {sum,rate,y,m,day:d.getUTCDate(),b};
}
function estimate(now,period,entry){
 const cur=point(now);
 const from={year:startOf(cur.y,0),month:startOf(cur.y,cur.m),day:startOf(cur.y,cur.m,cur.day),session:Math.min(entry,now)}[period];
 const old=point(from);
 return {...cur,value:cur.sum.map((v,k)=>Math.max(0,v-old.sum[k]+(cur.y-old.y)*totals[6][k]))};
}
