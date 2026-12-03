import {loadJSON,element,link,rich} from '../core/data.js';
import {openImageLightbox} from '../components/image-lightbox.js';
const root=id=>document.querySelector('#about-'+id);
function named(name,url){return url?link(name,url):element('span',name);}
function names(values=[],urls=[]){const span=element('span');values.forEach((v,i)=>{if(i)span.append(' · ');span.append(named(v,urls[i]));});return span;}
function timeline(target,date,title,place,content,extra){const row=element('article',null,'about-timeline-entry');row.append(element('time',date,'software-date'),rich(element('h3'),title));if(place)row.append(place);if(content)row.append(rich(element('p'),content));if(extra)row.append(extra);root(target).append(row);}
function dated(target,items){for(const item of items){const row=element('article',null,'about-dated');row.append(element('time',item.date,'software-date'),rich(element('div'),item.content));root(target).append(row);}}
function event(target,item,title,meta,content,extra){const row=element('article',null,'software-row'),body=element('div',null,'software-body'),src=item.image_source||item.source_image;if(src){const btn=element('button',null,'publication-thumbnail');btn.type='button';btn.setAttribute('aria-label','Enlarge image: '+title);const img=element('img');img.src=src;img.alt=title;img.loading='lazy';btn.append(img,element('span','+','publication-zoom'));btn.addEventListener('click',()=>openImageLightbox(src,title));img.addEventListener('error',()=>btn.remove());row.append(btn);}body.append(element('time',item.date,'software-date'),element('h3',title),meta);if(content)body.append(rich(element('p'),content));if(extra)body.append(extra);row.append(body);root(target).append(row);}
export async function renderAbout(){
 const [profile,bio,activities,presentations]=await Promise.all(['profil','bio','activities','presentations'].map(n=>loadJSON('jsons/'+n+'.json')));
 root('bio').append(rich(element('p'),profile.abstract));
 timeline('experience','2025–present','Associate Professor in Computer Science',names(['Université de Haute-Alsace','ENSISA','IRIMAS · MSD team'],['https://www.uha.fr/','https://www.ensisa.uha.fr/','https://msd-irimas.github.io/']),'Teaching and research in machine learning for time series.');
 for(const e of bio.experience){const supervisors=element('p');supervisors.append('Supervisors: ',names(e.supervisors,e.supervisors_links));timeline('experience',e.date+' · '+e.duration,e.type,names(e.places,e.places_links),e.about,supervisors);}
 for(const e of bio.education)timeline('education',e.date,e.degree,names(e.school,e.school_links),e.content);
 dated('awards',activities.awards);dated('certificates',activities.certificats);
 dated('responsibilities',bio.responsibilities.map(e=>({date:e.date,content:e.title+' · '+e.place})));
 for(const e of presentations.invited){const meta=element('div');if(e.invited_by)meta.append(named(e.invited_by,e.invited_by_website),' · ');meta.append(named(e.invited_by_workplace,e.invited_by_workplace_link),' · '+[e.city,e.country].filter(Boolean).join(', '));event('invited',e,e.topic,meta,e.content);}
 for(const e of presentations.tutorial){const meta=element('div');meta.append(named(e.tutorial_conference,e.tutorial_conference_Website));const extra=element('div',null,'software-links');for(const [label,url] of [['Tutorial website',e.tutorial_website],['Slides',e.sub_topic_presented_slides],['Code',e.sub_topic_presented_code]])if(url)extra.append(link(label,url));event('tutorials',e,e.tutorial_title,meta,'Co-presenters: '+e.co_presenters+'<br>Presented topic: '+e.sub_topic_presented,extra);}
 for(const e of presentations.visitors){const meta=element('div');meta.append(named(e.visitor,e.visitor_website),' · ',named(e.visitor_workplace,e.visitor_workplace_link),' · '+[e.visitor_workplace_city,e.visitor_workplace_country].filter(Boolean).join(', '));event('visitors',e,e.topic,meta,e.content);}
 for(const e of bio.skills){const row=element('div',null,'about-skill');row.append(element('h3',e.skill),names(e.detailed_skill,e.detailed_skill_link));root('skills').append(row);}
 const details=element('details');details.append(element('summary','View earlier sub-reviewing activity'));const list=element('ul');for(const e of bio.subreviewer)list.append(rich(element('li'),e));details.append(list);root('reviewing').append(details);
}
