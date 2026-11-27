const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');let files=[];
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(['.git','node_modules'].includes(e.name))continue;const p=path.join(d,e.name);if(e.isDirectory())walk(p);else files.push(p);}}walk(root);
let checked=0;const errors=[];
for(const p of files.filter(p=>/\.html$|\.md$/.test(p))){const raw=fs.readFileSync(p,'utf8');let base=path.dirname(p),links=[];
 if(p.endsWith('.html')){const b=raw.match(/<base href="([^"]+)"/);if(b)base=path.resolve(base,b[1]);const s=raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');links=[...s.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1]);}
 else links=[...raw.matchAll(/\]\(([^\s)]+)\)/g)].map(m=>m[1]);
 for(let link of links){if(/^[a-z][a-z0-9+.-]*:|^#|^\/\//i.test(link))continue;link=decodeURIComponent(link.split(/[?#]/)[0]);if(!link)continue;const dest=path.resolve(base,link);if(!fs.existsSync(dest))errors.push(path.relative(root,p)+': '+link);checked++;}
 if(/area\.py|R101|R102|房间编号|面积计算|C:[\\/]Users[\\/]h2|D:[\\/]桌面文件/.test(raw))errors.push(path.relative(root,p)+': stale example or local workspace path');
}
assert.equal(errors.length,0,errors.join('\n'));console.log(`Checked ${files.length} files and ${checked} local links.`);
