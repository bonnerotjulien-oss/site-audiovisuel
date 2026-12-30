'use strict';
const byId=id=>document.getElementById(id);
const endpoint='https://api.github.com/repos/bonnerotjulien-oss/site-audiovisuel/contents/portfolio.json';
let items=[], sha=null, editing=null, busy=false;
function status(msg){byId('status').textContent=msg;}
function token(){return byId('token').value.trim();}
function asciiToText(s){return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));}
function textToAscii(s){return btoa(Array.from(new TextEncoder().encode(s),b=>String.fromCharCode(b)).join(''));}
function headers(secret){return {Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',Authorization:'Bearer '+secret,'Content-Type':'application/json'};}
async function read(secret){const r=await fetch(endpoint+'?ref=main',{headers:headers(secret),cache:'no-store'});if(!r.ok)throw Error('GitHub : accès impossible ('+r.status+'). Vérifie le jeton et ses permissions.');const data=await r.json();return {projects:JSON.parse(asciiToText(data.content)),sha:data.sha};}
function setBusy(on){busy=on;document.querySelectorAll('button').forEach(b=>b.disabled=on);}
function reset(){editing=null;byId('project-form').reset();byId('form-title').textContent='Nouvelle réalisation';byId('publish').textContent='Publier la réalisation ↗';}
function render(){
  const list=byId('admin-list');list.replaceChildren();
  items.forEach((p,i)=>{
    const row=el('li'), title=el('span','',p.title+' · '+p.category), controls=el('div');
    for(const [label,action] of [['↑',()=>move(i,-1)],['↓',()=>move(i,1)],['Modifier',()=>edit(p)],['Retirer',()=>remove(p)]]){
      const b=el('button','pf-filter',label);b.type='button';b.setAttribute('aria-label',label+' '+p.title);b.addEventListener('click',action);controls.append(b);
    }
    row.append(title,controls);list.append(row);
  });
}
function edit(p){editing=p.id;byId('form-title').textContent='Modifier : '+p.title;byId('publish').textContent='Enregistrer les modifications ↗';for(const [id,value] of Object.entries({title:p.title,category:p.category,role:p.role,url:p.url,desc:p.description,poster:p.poster})){byId(id).value=value||'';}byId('rights').checked=false;byId('title').focus();}
async function save(next,message){
  if(busy)return false;const secret=token();if(!secret){status('Renseigne ton jeton GitHub pour publier.');byId('token').focus();return false;}
  if(!sha){status('Clique d’abord sur « Charger les réalisations ».');return false;}
  setBusy(true);
  try{
    const current=await read(secret);
    if(current.sha!==sha){items=current.projects;sha=current.sha;render();throw Error('Le portfolio a changé depuis le chargement. Vérifie la liste puis recommence.');}
    const res=await fetch(endpoint,{method:'PUT',headers:headers(secret),body:JSON.stringify({message,content:textToAscii(JSON.stringify(next,null,2)+'\n'),sha,branch:'main'})});
    if(!res.ok)throw Error('Publication refusée par GitHub ('+res.status+'). Rien n’a été modifié dans ce formulaire.');
    const data=await res.json();sha=data.content.sha;items=next;render();status('Enregistré sur GitHub. Le site sera mis à jour après le déploiement (quelques minutes).');return true;
  }catch(e){status(e.message);return false;}finally{setBusy(false);}
}
async function remove(p){if(!confirm('Retirer « '+p.title+' » du site public ? La vidéo hébergée reste intacte.'))return;if(await save(items.filter(x=>x.id!==p.id),'Retirer une réalisation du portfolio'))reset();}
async function move(i,delta){const j=i+delta;if(j<0||j>=items.length)return;const next=[...items];[next[i],next[j]]=[next[j],next[i]];await save(next,'Réordonner le portfolio');}
byId('load').addEventListener('click',async()=>{if(!token()){status('Renseigne ton jeton GitHub.');return;}setBusy(true);try{const data=await read(token());items=data.projects;sha=data.sha;render();reset();status('Portfolio chargé. Tu peux modifier ou ajouter un projet.');}catch(e){status(e.message);}finally{setBusy(false);}});
byId('new').addEventListener('click',()=>{reset();byId('title').focus();});
byId('project-form').addEventListener('submit',async e=>{e.preventDefault();try{
  const title=byId('title').value.trim(), url=byId('url').value.trim(), category=byId('category').value, poster=byId('poster').value.trim();
  if(!title)throw Error('Le titre est obligatoire.');
  const source=videoSource(url);posterSource(poster,source,category);
  const base=projectId(title)||'projet';let id=editing||base;let suffix=2;while(!editing&&items.some(p=>p.id===id))id=base+'-'+suffix++;
  const p={id,title,category,role:byId('role').value.trim(),description:byId('desc').value.trim(),url,poster};
  const next=editing?items.map(x=>x.id===editing?p:x):[p,...items];
  if(await save(next,editing?'Modifier une réalisation du portfolio':'Ajouter une réalisation au portfolio'))reset();
 }catch(err){status(err.message);}
});
fetch('portfolio.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{if(!sha){items=data;render();}}).catch(()=>status('Charge la liste avec le jeton GitHub.'));
