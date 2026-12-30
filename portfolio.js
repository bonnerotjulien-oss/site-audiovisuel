'use strict';
const gallery=document.querySelector('#gallery'), filters=document.querySelector('#filters'), count=document.querySelector('#count'), dialog=document.querySelector('#player'), playerMedia=document.querySelector('#player-media');
let projects=[], selected='Tous', lastTrigger;
function play(project,source,trigger){
  lastTrigger=trigger;
  document.querySelector('#player-title').textContent=project.title;
  document.querySelector('#player-link').href=source.external;
  playerMedia.replaceChildren();
  const media=el(source.kind==='video'?'video':'iframe');
  media.src=source.src;
  if(source.kind==='video'){media.controls=true;media.autoplay=true;media.playsInline=true;}
  else {media.title=project.title;media.allow='autoplay; fullscreen; picture-in-picture';media.allowFullscreen=true;media.referrerPolicy='strict-origin-when-cross-origin';}
  playerMedia.append(media);dialog.showModal();
  document.querySelector('#player-close').focus();
}
document.querySelector('#player-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{playerMedia.replaceChildren();lastTrigger?.focus();});
function render(){
  gallery.replaceChildren();
  const visible=projects.filter(p=>selected==='Tous'||p.category===selected);
  count.textContent=visible.length+' '+(visible.length===1?'vidéo':'vidéos');
  if(!visible.length){gallery.append(el('p','pf-desc','D’autres projets seront ajoutés prochainement.'));return;}
  visible.forEach(p=>{
    const source=videoSource(p.url), card=el('article','pf-card'), button=el('button','pf-thumb'), img=el('img');
    button.type='button';button.setAttribute('aria-label','Lire '+p.title);
    img.alt='';img.loading='lazy';img.src=posterSource(p.poster,source,p.category);
    img.onerror=()=>{img.onerror=null;img.src=fallbacks[p.category]||fallbacks.Autres};
    const icon=el('span','pf-play','▶');icon.setAttribute('aria-hidden','true');
    button.append(img,icon);button.addEventListener('click',()=>play(p,source,button));
    const body=el('div','pf-card-body');body.append(el('div','pf-label',p.category==='Tous'?'Sélection':p.category),el('h2','',p.title));
    if(p.role)body.append(el('p','pf-role',p.role));if(p.description)body.append(el('p','pf-desc',p.description));
    card.append(button,body);gallery.append(card);
  });
}
function applyFilter(value){selected=value;filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===value)));render();}
async function init(){
 try{
  const res=await fetch('portfolio.json',{cache:'no-cache'});if(!res.ok)throw Error();
  projects=(await res.json()).filter(p=>{try{videoSource(p.url);posterSource(p.poster,videoSource(p.url),p.category);return typeof p.title==='string';}catch{return false;}});
  ['Tous', ...categories.filter(c=>c!=='Tous')].forEach(c=>{
    const b=el('button','pf-filter',c);b.type='button';b.dataset.category=c;b.setAttribute('aria-pressed',String(c==='Tous'));b.addEventListener('click',()=>applyFilter(c));filters.append(b);
  });
  const requested=new URLSearchParams(location.search).get('categorie');applyFilter(categories.find(c=>c.toLowerCase()===requested?.toLowerCase())||'Tous');
 }catch{gallery.replaceChildren(el('p','pf-desc','Impossible de charger le portfolio pour le moment. Réessayez plus tard.'));}
}
init();
