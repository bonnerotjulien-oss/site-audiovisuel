'use strict';
const categories = ['Sport', 'Corporate', 'Documentaire', 'Live', 'Publicité', 'Autres', 'Tous'];
const fallbacks = {Sport:'assets/project-sport.jpg', Corporate:'assets/project-corporate.jpg', Documentaire:'assets/postprod.jpg', Live:'assets/live.jpg', Publicité:'assets/project-event.jpg', Autres:'assets/hero-poster.jpg', Tous:'assets/showreel-poster.jpg'};
function videoSource(raw) {
  if (typeof raw !== 'string') throw Error('Lien manquant.');
  const url = raw.trim();
  if (/^assets\/[a-zA-Z0-9._-]+\.mp4$/i.test(url)) return {kind:'video',src:url,external:url};
  let u; try {u = new URL(url)} catch {throw Error('Adresse vidéo non valide.')}
  if(u.protocol !== 'https:' || u.username || u.password || u.port) throw Error('Utilisez une adresse HTTPS.');
  const host=u.hostname.toLowerCase(), path=u.pathname.split('/').filter(Boolean);
  if (['www.youtube.com','youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(host)) {
    const id=host==='youtu.be'?path[0]:u.searchParams.get('v') || (['shorts','embed','live'].includes(path[0])?path[1]:null);
    if (!/^[\w-]{11}$/.test(id||'')) throw Error('Lien YouTube non valide.');
    return {kind:'iframe',src:'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1',external:'https://www.youtube.com/watch?v='+id,poster:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'};
  }
  if (['vimeo.com','www.vimeo.com','player.vimeo.com'].includes(host)) {
    const pos=path[0]==='video'?1:0, id=path[pos], hash=u.searchParams.get('h')||path[pos+1];
    if (!/^\d+$/.test(id||'')) throw Error('Lien Vimeo non valide.');
    const extra=hash&&/^[a-zA-Z0-9]+$/.test(hash)?'&h='+hash:'';
    return {kind:'iframe',src:'https://player.vimeo.com/video/'+id+'?autoplay=1'+extra,external:u.href};
  }
  if(host==='drive.google.com') {
    const id=(path[0]==='file'&&path[1]==='d')?path[2]:u.searchParams.get('id');
    if(!/^[a-zA-Z0-9_-]{10,}$/.test(id||'')) throw Error('Lien Google Drive non valide.');
    const key=u.searchParams.get('resourcekey');
    const suffix=key?'?resourcekey='+encodeURIComponent(key):'';
    return {kind:'iframe',src:'https://drive.google.com/file/d/'+id+'/preview'+suffix,external:'https://drive.google.com/file/d/'+id+'/view'+suffix};
  }
  if(/\.mp4$/i.test(u.pathname))return {kind:'video',src:u.href,external:u.href};
  throw Error('Formats acceptés : YouTube, Vimeo, Google Drive, MP4 HTTPS.');
}
function posterSource(raw, source, category) {
  const x = (raw||'').trim();
  if (/^assets\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i.test(x)) return x;
  if (x) {const u=new URL(x); if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port)return u.href; throw Error('Miniature HTTPS requise.');}
  return source.poster||fallbacks[category]||fallbacks.Autres;
}
function el(tag, cls, value){const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e;}
function projectId(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70);}
