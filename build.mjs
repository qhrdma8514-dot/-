import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const data=JSON.parse(read('./data/portfolio.json'));
const html=read('./index.template.html').replace(/@@PORTFOLIO:([\\w-]+)@@/g,(_,key)=>{if(!Array.isArray(data[key]))throw Error('Missing grid '+key);return data[key].join('');});
if(html.includes('@@PORTFOLIO:'))throw Error('Unresolved portfolio marker');
fs.writeFileSync(new URL('./index.html',import.meta.url),html);
