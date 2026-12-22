import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const data=json('./data/portfolio.json'), rates=json('./data/pricing.json'), equipment=json('./data/equipment.json');
for(const k of ['Premium','Standard','Lite'])if(!Array.isArray(rates[k])||rates[k].length!==4||rates[k].some(n=>!Number.isSafeInteger(n)||n<0))throw Error('Invalid price '+k);
const fmt=n=>n.toLocaleString('en-US');
const line=r=>`Edit: ${fmt(r[0])}원 (인당 추가 ${fmt(r[1])}원) | Mix + Master: ${fmt(r[2])}원 (인당 추가 ${fmt(r[3])}원)`;
const html=read('./index.template.html').replace(/@@PORTFOLIO:([\w-]+)@@/g,(_,k)=>{if(!Array.isArray(data[k]))throw Error('Missing grid '+k);return data[k].join('');}).replace(/@@PRICE:(\w+)@@/g,(_,k)=>line(rates[k])).replace('@@EQUIPMENT@@',()=>equipment.html);
const js=read('./script.template.js').replace('@@RATES@@',JSON.stringify(rates));
if(/@@(?:PORTFOLIO|PRICE|EQUIPMENT|RATES)/.test(html+js))throw Error('Unresolved marker');
for(const [p,c] of [['./index.html',html],['./script.js',js]]){if(process.argv.includes('--check')){if(read(p)!==c)throw Error('Stale generated file '+p);}else fs.writeFileSync(new URL(p,import.meta.url),c);}
