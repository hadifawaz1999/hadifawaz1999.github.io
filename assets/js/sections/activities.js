import {loadJSON,element,link,rich} from '../core/data.js';
import {openImageLightbox} from '../components/image-lightbox.js';
const root=id=>document.querySelector('#activities-'+id);
function named(name,url){return url?link(name,url):element('span',name);}
function event(target,item,title,meta,content,extra){const row=element('article',null,'software-row'),body=element('div',null,'software-body'),src=item.image_source||item.source_image;if(src){const btn=element('button',null,'publication-thumbnail');btn.type='button';btn.setAttribute('aria-label','Enlarge image: '+title);const img=element('img');img.src=src;img.alt=title;img.loading='lazy';btn.append(img,element('span','+','publication-zoom'));btn.addEventListener('click',()=>openImageLightbox(src,title));img.addEventListener('error',()=>btn.remove());row.append(btn);}body.append(element('time',item.date,'software-date'),element('h3',title),meta);if(content)body.append(rich(element('p'),content));if(extra)body.append(extra);row.append(body);root(target).append(row);}
export async function renderTalks(){
 const talks=await loadJSON('jsons/talks.json');
 for(const e of talks.talks){const meta=element('div');if(e.invited_by)meta.append(named(e.invited_by,e.invited_by_website),' · ');meta.append(named(e.invited_by_workplace,e.invited_by_workplace_link));const location=[e.city,e.country].filter(Boolean).join(', ');if(location)meta.append(' · '+location);const extra=element('div',null,'software-links');if(e.slides)extra.append(link('Slides (PDF) ↗',e.slides));if(e.video){if(e.slides)extra.append(' · ');extra.append(link('Watch presentation ↗',e.video));}event('invited',e,e.topic,meta,e.content,extra);}
}
export async function renderVisitors(){
 const visitors=await loadJSON('jsons/visitors.json');
 for(const e of visitors.visitors){const meta=element('div');meta.append(named(e.visitor,e.visitor_website),' · ',named(e.visitor_workplace,e.visitor_workplace_link),' · '+[e.visitor_workplace_city,e.visitor_workplace_country].filter(Boolean).join(', '));event('visitors',e,e.topic,meta,e.content);}
}
export async function renderReviewing(){
 const bio=await loadJSON('jsons/bio.json');
 const current=element('ul');
 for(const item of bio.reviewer||[])current.append(rich(element('li'),item));
 root('reviewing').append(element('h3','Reviewer','group-title'),current);
 const details=element('details');details.append(element('summary','View earlier sub-reviewing activity'));const list=element('ul');for(const e of bio.subreviewer)list.append(rich(element('li'),e));details.append(list);root('reviewing').append(details);
}
