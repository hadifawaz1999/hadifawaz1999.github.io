import {loadJSON,element,link,rich} from '../core/data.js';
import {profileLink} from '../components/profile-link.js';
import {openImageLightbox} from '../components/image-lightbox.js';
function tags(values=[]){const root=element('div',null,'software-tags');for(const value of values)root.append(element('span',value));return root;}
function figure(src,title){const button=element('button',null,'publication-thumbnail');button.type='button';button.setAttribute('aria-label','Enlarge image: '+title);const img=element('img');img.src=src;img.alt=title;img.loading='lazy';const zoom=element('span','+','publication-zoom');zoom.setAttribute('aria-hidden','true');button.append(img,zoom);button.addEventListener('click',()=>openImageLightbox(src,title));img.addEventListener('error',()=>{button.disabled=true;button.textContent='Figure unavailable';});return button;}
function links(repo,docs){const root=element('div',null,'software-links');if(repo)root.append(profileLink('github','GitHub',repo));if(docs)root.append(link('Documentation ↗',docs));return root;}
export async function renderOpenSource(){
  const data=await loadJSON('jsons/open-source.json'),root=document.querySelector('#software-open-source');
  for(const p of data.projects){
    const section=element('article',null,'software-open-project');
    const feature=element('div',null,'software-feature');
    feature.append(element('h3',p.title));
    if(p.role)feature.append(element('p',p.role,'software-date'));
    feature.append(element('p',p.description),tags(p.tags),links(p.repository,p.documentation));
    section.append(feature);
    for(const [key,title] of [['maintainer','Module maintenance'],['mentor','Google Summer of Code mentoring'],['tutorial','Tutorials and demonstrations']]){
      if(!p[key]?.length)continue;
      const group=element('div',null,'software-subgroup');
      group.append(element('h4',title));
      if(key==='mentor'){
        const intro=element('p');
        intro.append('As part of ',link('Google Summer of Code','https://summerofcode.withgoogle.com/'),' under ',link('NumFOCUS','https://numfocus.org/sponsored-projects/affiliated-projects'),'.');
        group.append(intro);
      }
      if(key==='tutorial'){
        for(const item of p[key]){
          const row=element('article',null,'software-row'),body=element('div',null,'software-body');
          if(item.source_image)row.append(figure(item.source_image,p.title+' event · '+item.date));
          body.append(element('time',item.date,'software-date'),rich(element('p'),item.content));
          row.append(body);group.append(row);
        }
      }else{
        const list=element('ul');
        for(const item of p[key]){
          const li=element('li');
          li.append(element('strong',item.date+' · ','software-date'),rich(element('span'),item.content));
          list.append(li);
        }
        group.append(list);
      }
      section.append(group);
    }
    root.append(section);
  }
}
export async function renderPortfolio(){const data=await loadJSON('jsons/portfolio.json'),root=document.querySelector('#software-projects');for(const item of data.projects){const row=element('article',null,'software-row'),body=element('div',null,'software-body');if(item.image_source)row.append(figure(item.image_source,item.title));body.append(element('h3',item.title),element('span',item.type,'software-date'),rich(element('p'),item.description),tags(item.tags),links(item.link));row.append(body);root.append(row);}}
export async function renderApps(){const data=await loadJSON('jsons/teaching-resources.json'),root=document.querySelector('#software-apps');for(const item of data.apps){const card=element('article');card.append(element('h3',item.title),element('p',item.description),link('Open application ↗',item.url));root.append(card);}}
