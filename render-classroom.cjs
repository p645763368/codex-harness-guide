const fs=require('fs'),path=require('path');
const {marked}=require("marked");
const root=__dirname;
const names=['00-overview','01-agent-loop','02-tools-and-sandbox','03-mcp-and-extensions','04-context-and-memory','05-ui-and-cli','06-headless-and-ide-server'];
const labels=['先看懂整个过程','谁安排下一步','谁移动文件','怎样连接网盘','怎样记住进展','怎样看进度和确认','其他软件怎样接入'];
const selected=process.argv[2];
const renderScript=`<script src="assets/mermaid.min.js"></script><script>mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'base',themeVariables:{fontFamily:'Microsoft YaHei, sans-serif',fontSize:'17px',primaryColor:'#e7f4ef',primaryTextColor:'#163b36',primaryBorderColor:'#38917a',lineColor:'#5c716c',secondaryColor:'#edf1fa',tertiaryColor:'#fff4dd'},flowchart:{htmlLabels:false,useMaxWidth:true},sequence:{useMaxWidth:true,wrap:true}});window.diagramReady=mermaid.run({querySelector:'.mermaid'}).then(()=>document.body.dataset.diagrams='ready').catch(e=>{document.body.dataset.diagrams='error';console.error(e)});</script><script src="assets/glossary-data.js"></script><script src="assets/term-help.js"></script>`;
function render(md,stem){
  let body=marked.parse(md),number=0;const toc=[];
  body=body.replace(/<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g,(_,code)=>`<figure class="diagram"><div class="mermaid">${code}</div><p class="diagram-tools"><a href="assets/diagrams/${stem}-${++number}.svg" target="_blank">放大此图 ↗</a></p></figure>`);
  body=body.replace(/href="((?:reference\/)?0[0-6]-[^"#]+|glossary)\.md/g,'href="$1.html');
  body=body.replace(/<h2>([\s\S]*?)<\/h2>/g,(_,title)=>{const id='section-'+(toc.length+1);toc.push(`<a href="#${id}">${title}</a>`);return `<h2 id="${id}">${title}</h2>`;});
  return {body,toc};
}
for(const [i,name]of names.entries()){
  if(selected&&selected!==name)continue;
  const {body,toc}=render(fs.readFileSync(path.join(root,name+'.md'),'utf8'),name);
  const nav=names.map((n,j)=>`<a ${n===name?'aria-current="page"':''} href="${n}.html"><span>${j}</span>${labels[j]}</a>`).join('');
  const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="codex-doc-edition" content="2026-11-27-classroom"><title>第 ${i} 课 · ${labels[i]} · Codex 课堂版</title><link rel="stylesheet" href="assets/style.css"></head><body class="classroom"><a class="skip" href="#content">跳到正文</a><aside><a class="brand" href="index.html">CODEX<br><b>从零读懂运行过程</b></a><p class="eyebrow">七课 · 同一个日常任务</p><nav>${nav}</nav><p><a href="glossary.html">遇到生词，查这里 ↗</a></p><div class="toc"><strong>这一课怎么读</strong>${toc.join('')}</div><p class="version">课堂版 · 2026-11-27<br>源码快照 · 3dbc6f8657</p></aside><main id="content"><div class="toolbar"><span>第 ${i} 课 / 共 7 课</span><a href="${name}.md">Markdown</a><button onclick="window.print()">打印</button></div><p class="case-version"><strong>课堂版</strong> · 贯穿任务：整理下载文件夹</p><article>${body}</article><footer>${i?`<a href="${names[i-1]}.html">← 上一课</a>`:'<span>从这里开始</span>'}${i<6?`<a href="${names[i+1]}.html">下一课 →</a>`:'<a href="00-overview.html">回看总览 ↑</a>'}</footer></main>${renderScript}</body></html>`;
  fs.writeFileSync(path.join(root,name+'.html'),html);
  const source=path.join(root,'reference',name+'.md');
  if(fs.existsSync(source)){
    const ref=render(fs.readFileSync(source,'utf8').replace(/\]\(\.\.\//g,']('),'reference-'+name);
    fs.writeFileSync(path.join(root,'reference',name+'.html'),`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>选读源码参考 · ${labels[i]}</title><link rel="stylesheet" href="assets/style.css"></head><body><main style="margin:0 auto;max-width:1200px"><p><a href="${name}.html">← 回到第 ${i} 课</a></p><p class="case-version">选读资料：详细实现、边界条件与源码位置</p><article>${ref.body}</article></main>${renderScript}</body></html>`);
  }
  console.log('Built lesson '+i+' and source reference');
}
for(const alias of ['index.html','开始阅读-整理下载文件夹版.html','课堂版-开始阅读.html'])fs.copyFileSync(path.join(root,names[0]+'.html'),path.join(root,alias));
const glossary=marked.parse(fs.readFileSync(path.join(root,'glossary.md'),'utf8'));
fs.writeFileSync(path.join(root,'glossary.html'),`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>随手查词 · Codex 课堂版</title><link rel="stylesheet" href="assets/style.css"></head><body class="classroom"><main style="margin:0 auto;max-width:1100px"><p><a href="index.html">← 返回课堂首页</a></p><h1>遇到一个词，就查一个词</h1><p>先掌握正文讲到的几个词。需要了解代码名称时，可以在这里搜索名称或中文用途。</p><label for="term-search">要查什么？</label><input id="term-search" type="search" placeholder="例如：方法、start_or_steer_turn" style="width:100%;padding:14px;margin:12px 0;font-size:18px"><button id="all-terms">浏览全部条目</button><p id="term-count"></p><article>${glossary}</article></main><script>const rows=[...document.querySelectorAll('tbody tr')],input=document.getElementById('term-search'),count=document.getElementById('term-count');let showAll=false;const basic=new Set(['Harness','Agent Harness','函数','方法','结构体','变量','类','字段','参数','返回值','Thread','Turn','工具','模型','API','SDK','MCP']);function filter(){let n=0;for(const r of rows){const term=r.cells[0]?.textContent.trim();r.hidden=input.value?!r.textContent.toLowerCase().includes(input.value.toLowerCase()):!(showAll||basic.has(term));if(!r.hidden)n++;}count.textContent='当前显示 '+n+' 项；可搜索 '+rows.length+' 项';}input.addEventListener('input',filter);document.getElementById('all-terms').onclick=()=>{showAll=true;input.value='';filter()};filter();</script></body></html>`);
