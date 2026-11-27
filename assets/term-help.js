(() => {
  const dict = window.CODEX_GLOSSARY || {};
  const area = document.querySelector('article');
  if (!area) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'term-dialog';
  const title = document.createElement('h2');
  const kind = document.createElement('p');
  const text = document.createElement('p');
  const link = document.createElement('a');
  link.href = 'glossary.html'; link.textContent = '打开完整术语速查';
  const close = document.createElement('button');
  close.textContent = '关闭'; close.onclick = () => dialog.close();
  dialog.append(title,kind,text,link,close);document.body.append(dialog);
  function button(key, code) {
    const d=dict[key], b=document.createElement('button');
    b.className='term-button';b.type='button';b.dataset.term=key;
    const name=document.createElement(code?'code':'span');name.textContent=key;
    const badge=document.createElement('small');badge.textContent='〔'+d.kind+'〕';
    b.append(name,badge);b.title=d.meaning;
    b.onclick=()=>{title.textContent=key;kind.textContent=d.kind;text.textContent=d.meaning;dialog.showModal();};
    return b;
  }
  const seen=new Set();
  for(const c of [...area.querySelectorAll('code')]){
    if(c.closest('pre,a'))continue;
    const original=c.textContent;
    let k=original.replace(/\(\)$/,'').replace(/<.*>$/,'');
    if(!dict[k])k=k.split('::').pop();
    if(!dict[k]||/[\/\\]/.test(original))continue;
    const b=button(k,true);b.firstChild.textContent=original;if(c.closest('table'))b.querySelector('small').remove();c.replaceWith(b);
  }
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  document.body.dataset.termHelp='ready';
})();
