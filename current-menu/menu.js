'use strict';
const base='https://andersenlab.com';
const agencyHome='creative-agency/index.html';
const existingServices={
 'AI & Data':[
 ['Artificial Intelligence','/services/artificial-intelligence','AI services and tools for business operations'],
 ['AI Consulting Services','/services/artificial-intelligence/consulting','Strategy, integration, deployment and support'],
 ['AI Tools for Business Transformation','/services/artificial-intelligence/ai-tools-for-business-transformation','AI solutions for business transformation'],
 ['Data Science','/services/data-science','Analytics, metrics and task automation'],
 ['Database Creation and Management','/services/data-development-services-with-andersen','Modern solutions and advanced technology practices'],
 ['Hire AI Engineers','/services/artificial-intelligence/ai-developers','Specialists for the roles your project needs'],
 ['AI Powered Robotic Integration','/services/ai-powered-robotics-integration','Robotic integration across hardware and software'],
 ['AI in SDLC','/services/ai-in-software-development-life-cycle','AI-driven software development and testing'],
 ['Data Governance Consulting','/services/data-governance-consulting','Governance, data quality and compliance']],
 'Application Development':[
 ['Mobile Development','/services/mobile-development','Native, cross-platform and progressive web apps'],
 ['Web Development','/services/custom-web-development','Web portals and enterprise websites'],
 ['Cross-Platform Development','/services/cross-platform-development','Development, migration, testing and support'],
 ['PWA Development','/services/progressive-web-app-development','Progressive web apps, integration and consulting'],
 ['CMS-Based Web Development','/services/cms-development','Implementation, integration and support']],
 'Cloud':[
 ['Cloud Development','/services/cloud-development-services','Multicloud solutions, migration and data protection'],
 ['Cloud Migration','/services/cloud-development-services/cloud-migration-services-and-consulting','Data and server migration and recovery'],
 ['AWS Consulting Services','/services/cloud-development-services/aws-consulting','AWS engineering, DevOps and migration'],
 ['Oracle Managed Services','/services/oracle-managed-services','Oracle cloud engineering and optimization'],
 ['Azure Managed Services','/services/azure-managed','Azure cloud engineering and optimization']],
 'Cybersecurity':[
 ['IT Security Management','/services/security-management','Security programs, audits and hardening'],
 ['Security Operations Center','/services/soc','Monitoring, incident response and threat hunting'],
 ['Penetration Testing Services','/services/penetration-testing-services','Testing across APIs, IoT and networks']],
 'Digital Transformation':[
 ['Digital Transformation','/services/digital-transformation','Strategy, system upgrades and operations'],
 ['IT Consulting','/services/it-consulting','Technology adoption, advisory and roadmaps'],
 ['Digital Sovereignty','/services/digital-sovereignty','Data control, security and compliance']],
 'Software Engineering':[
 ['Software Engineering','/services/software-engineering-services','Agile software product engineering'],
 ['Custom Software Development','/services/custom-software-development','Portals, web apps, back ends and integrations'],
 ['Project Development Services','/services/project-development-services','Transparent project management and delivery'],
 ['IoT Development','/services/iot-development-services','IoT analytics, design and development'],
 ['Legacy Modernization','/services/legacy-system-modernization','Legacy system re-engineering and consulting'],
 ['Quality Assurance Services','/services/quality-assurance-services','Testing, consultancy and audits'],
 ['DevOps Services','/services/devops','Automation, recovery and deployment'],
 ['API Integration','/services/custom-api-integration-andersen','Development, testing and optimization'],
 ['AI Powered Robotic Integration','/services/ai-powered-robotics-integration','Robotic systems integration']],
 'Creative Agency':[],
 'CRM & ERP Solutions':[
 ['SAP Consulting Services','/services/sap-consulting','SAP expertise for development teams'],
 ['Salesforce Implementation','/services/salesforce-implementation','Complex Salesforce solutions'],
 ['Salesforce Consulting Services','/services/salesforce-consulting-services','Integration, customization and optimization'],
 ['CRM Consulting Services','/services/crm-consulting-services','CRM integration and implementation'],
 ['Creatio CRM Implementation','/services/crm-consulting-services/creatio-crm','Setup, customization and technical support'],
 ['Oracle Managed Services','/services/oracle-managed-services','Oracle ERP, database and cloud solutions']],
 'Staff Augmentation':[
 ['Staff Augmentation','/services/software-team-staff-augmentation','Scalable staffing for IT teams'],
 ['Dedicated Team','/services/dedicated-team','Dedicated software development experts'],
 ['UI/UX Design Services','/services/design-studio','Functional and intuitive interfaces'],
 ['Business Analysis','/services/business-analysts','Business requirements and strategies'],
 ['Solution Architecture','/services/architecture','Robust, adaptable technology ecosystems'],
 ['Project Management','/services/project-management','IT project delivery and coordination'],
 ['Marketing','/services/marketing-services-and-consulting','Communicate product strengths to audiences'],
 ['Discovery Phase','/services/discovery-phase','Project purpose, viability and resources'],
 ['Startups and MVPs','/services/mvp-development-services-andersen','MVP development and startup support']],
 'Support Services':[
 ['Maintenance and Support Services','/services/application-maintenance-and-support','Infrastructure and application support'],
 ['IT Help Desk Services','/services/managed-it-help-desk-services','L1, L2 and L3 support'],
 ['Salesforce Support Services','/services/salesforce-support','End-to-end Salesforce support'],
 ['Atlassian Support Services','/services/atlassian-support','Consulting, implementation and migration'],
 ['Jira Cloud Migration','/services/jira-cloud-migration','Migrating Jira and Confluence to Atlassian Cloud'],
 ['Oracle Managed Services','/services/oracle-managed-services','Proactive Oracle database, cloud and application support']]
};
// Current Andersen navigation order from the supplied desktop reference.
const services={
 'AI & Data':existingServices['AI & Data'],
 'Application Development':existingServices['Application Development'],
 'Cloud':existingServices['Cloud'],
 'Creative Agency':[],
 'Cybersecurity':existingServices['Cybersecurity'],
 'Engineering':existingServices['Software Engineering'],
 'Enterprise Applications':existingServices['CRM & ERP Solutions'],
 'Staff Augmentation':existingServices['Staff Augmentation'],
 'Support Services':existingServices['Support Services']
};
const topMenus={
 tech:['Tech Stack',[['Back-end','/hire-developers/back-end'],['Front-end','/services/front-end-development'],['Android','/services/android-app-development'],['iOS','/services/ios-app-development'],['Java','/hire-developers/java'],['React','/hire-developers/react-js'],['Python','/hire-developers/python'],['PHP','/hire-developers/php'],['All tech stack','/hire-developers']]],
 industries:['Industries',[['Financial Services','/industries/financial-services'],['Healthcare','/industries/healthcare'],['Logistics','/industries/logistics'],['Travel & Hospitality','/industries/travel-hospitality'],['Automotive','/industries/automotive'],['Media & Entertainment','/industries/media-and-entertainment'],['Manufacturing','/industries/manufacturing'],['Retail','/industries/retail'],['All industries','/industries']]],
 insights:['Insights',[['Client Stories','/case-studies'],['White Papers','/white-papers'],['All insights','/company/insights']]],
 about:['About us',[['About Andersen','/about-us'],['Testimonials','/company/testimonials'],['Contact us','/contact-us']]]
};
const $=id=>document.getElementById(id), qa=sel=>Array.from(document.querySelectorAll(sel));
const cats=Object.keys(services);let active='Creative Agency', visible=null, openReason='', hoverTimer, closeTimer;
const defaults={title:'Turn visitors into customers',description:'Branding, websites, SEO and paid ads from one team,\nfocused on your revenue',cta:'See our services',url:''};
let copy={...defaults};try{const saved=JSON.parse(localStorage.getItem('andersenCurrentMenuCopy')||'{}');Object.assign(copy,saved);if(saved.routeVersion!==2)copy.url='';}catch{}
function safeUrl(value){try{let u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
function applyCopy(){
 for(const [title,desc,cta] of [['banner-title','banner-description','agency-cta']]){
  $(title).textContent=copy.title;$(desc).textContent=copy.description;$(cta).textContent=copy.cta;$(cta).href=safeUrl(copy.url)||agencyHome;
 }
}
function makeLink(title,path,desc){const a=document.createElement('a');a.href=path.startsWith('https://')?path:base+path;a.target='_blank';a.rel='noopener';a.className='service-link';const strong=document.createElement('strong');strong.textContent=title;a.append(strong);if(desc){const p=document.createElement('p');p.textContent=desc;a.append(p);}return a;}
function selectCategory(name,focus=false){
 active=name;qa('.category').forEach(b=>{const on=b.dataset.category===name;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus();});
 const agency=name==='Creative Agency';$('agency-banner').hidden=!agency;$('service-links').hidden=agency;
 if(!agency){const panel=$('service-links');panel.replaceChildren(...services[name].map(item=>makeLink(...item)));panel.setAttribute('aria-labelledby','tab-'+cats.indexOf(name));}
}
cats.forEach((name,i)=>{const b=document.createElement('button');b.className='category';b.type='button';b.id=name==='Creative Agency'?'tab-creative':'tab-'+i;b.dataset.category=name;b.setAttribute('role','tab');b.setAttribute('aria-controls',name==='Creative Agency'?'agency-banner':'service-links');b.append(document.createTextNode(name));const chevron=document.createElement('i');chevron.className='side-chevron';b.append(chevron);b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches)selectCategory(name)});b.addEventListener('click',()=>{selectCategory(name);if(matchMedia('(max-width:650px)').matches)$('details').scrollIntoView({block:'nearest',behavior:'smooth'});});b.addEventListener('keydown',e=>{let j=cats.indexOf(name);if(e.key==='ArrowDown'||e.key==='ArrowRight')j=(j+1)%cats.length;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')j=(j+cats.length-1)%cats.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=cats.length-1;else return;e.preventDefault();selectCategory(cats[j],true)});$('categories').append(b)});
function setTopButtons(){document.body.classList.toggle('menu-open',!!visible);qa('.nav-trigger').forEach(b=>{b.classList.toggle('active',b.dataset.menu===visible);b.setAttribute('aria-expanded',b.dataset.menu===visible)});$('search-button').setAttribute('aria-expanded',visible==='search')}
function openMenu(name,reason='manual',category){
 closeLanguage();
 clearTimeout(hoverTimer);clearTimeout(closeTimer);visible=name;openReason=reason;
 $('services-menu').hidden=name!=='services';$('simple-menu').hidden=!topMenus[name];$('search-panel').hidden=name!=='search';
 if(name==='services')selectCategory(category||'AI & Data');
 if(topMenus[name]){const [title,items]=topMenus[name];const root=document.createElement('div');root.className='simple-inner';const h=document.createElement('h2');h.textContent=title;const links=document.createElement('div');links.className='simple-links';links.append(...items.map(item=>makeLink(...item)));root.append(h,links);$('simple-menu').replaceChildren(root);}
 $('main-nav').classList.remove('mobile-open');$('hamburger').setAttribute('aria-expanded',name?'true':'false');
 setTopButtons();
}
function closeMenu(){closeLanguage();clearTimeout(hoverTimer);clearTimeout(closeTimer);visible=null;openReason='';$('services-menu').hidden=true;$('simple-menu').hidden=true;$('search-panel').hidden=true;$('main-nav').classList.remove('mobile-open');$('hamburger').setAttribute('aria-expanded','false');setTopButtons();}
qa('.nav-trigger').forEach(b=>{b.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||!matchMedia('(min-width:1001px) and (hover:hover)').matches)return;clearTimeout(closeTimer);clearTimeout(hoverTimer);if(visible!==b.dataset.menu)hoverTimer=setTimeout(()=>openMenu(b.dataset.menu,'hover'),110)});b.addEventListener('pointerleave',()=>clearTimeout(hoverTimer));b.addEventListener('click',()=>{if(visible===b.dataset.menu&&openReason!=='hover')closeMenu();else if(visible===b.dataset.menu)openReason='manual';else openMenu(b.dataset.menu)});});
$('header').addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&matchMedia('(min-width:1001px) and (hover:hover)').matches&&openReason==='hover')closeTimer=setTimeout(closeMenu,180)});
$('header').addEventListener('pointerenter',()=>clearTimeout(closeTimer));
document.addEventListener('click',e=>{if(!e.target.closest('.language-selector'))closeLanguage();if(!e.target.closest('#header')&&!e.target.closest('#editor')&&!e.target.closest('#compact-menu'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('language-menu').hidden){closeLanguage();$('lang-button').focus();return;}if(e.key==='Escape'&&!$('editor').open&&visible){const trigger=qa('.nav-trigger').find(b=>b.dataset.menu===visible);closeMenu();trigger?.focus();}});
// Tablet and mobile share the revised touch-friendly full-screen navigation flow.
const compactMedia=matchMedia('(max-width:1000px)');
let compactState='root', compactParent='root';
const compactScreens=['root','services','other'];
function compactExternal(title,path){
 const a=document.createElement('a');a.href=path.startsWith('https://')?path:base+path;a.target='_blank';a.rel='noopener';a.textContent=title;return a;
}
function openCompact(state='root', service){
 // Both touch layouts navigate directly to Creative Agency, without a banner.
 if(state==='creative'){location.href=safeUrl(copy.url)||agencyHome;return;}
 const first=$('compact-menu').hidden;
 if(first)closeMenu();
 compactState=state;
 let screen=state;
 if(state==='services')compactParent='root';
 else if(state==='root')compactParent='root';
 else {
  screen='other';
  compactParent=state==='service'?'services':'root';
  const target=$('compact-other-links');
  const entries=state==='service'?(services[service]||existingServices[service]):topMenus[state]?.[1];
  target.replaceChildren(...(entries||[]).map(([title,path])=>compactExternal(title,path)));
 }
 for(const name of compactScreens)$('compact-'+name).hidden=name!==screen;
 $('compact-back').hidden=state==='root';
 $('compact-menu').hidden=false;
 $('compact-menu').dataset.screen=screen;
 $('compact-menu').scrollTop=0;
 if(state==='root'||state==='services')resetTouchList(state);
 $('hamburger').setAttribute('aria-expanded','true');
 document.body.classList.add('compact-open');
 $('header').inert=true;
 $('home-view').inert=true;
 if(first)$('compact-close').focus({preventScroll:true});
 else if(state==='root'){const firstButton=$('touch-root-list').querySelector('button');firstButton?.focus({preventScroll:true});}
 else $('compact-back').focus({preventScroll:true});
}
function closeCompact(restoreFocus=true){
 if($('compact-menu').hidden)return;
 $('compact-menu').hidden=true;
 document.body.classList.remove('compact-open');
 $('header').inert=false;
 $('home-view').inert=false;
 $('hamburger').setAttribute('aria-expanded','false');
 compactState='root';compactParent='root';
 if(restoreFocus&&compactMedia.matches)$('hamburger').focus({preventScroll:true});
}
$('hamburger').addEventListener('click',()=>openCompact('root'));
$('compact-back').addEventListener('click',()=>openCompact(compactParent));
$('compact-close').addEventListener('click',()=>closeCompact());
document.addEventListener('keydown',e=>{
 if($('compact-menu').hidden)return;
 if(e.key==='Escape'){e.preventDefault();closeCompact();return;}
 if(e.key==='Tab'){
  const focusable=qa('#compact-menu button, #compact-menu a[href], #compact-menu input').filter(el=>el.getClientRects().length);
  const first=focusable[0],last=focusable[focusable.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 }
});
compactMedia.addEventListener('change',e=>{if(e.matches){closeMenu();}else{closeCompact(false);openMenu('services','manual','Creative Agency');}});

// Shared tablet and mobile lists, with identical search and direct links.
const touchRootItems=[
 ['Tech Stack','open','tech'],
 ['Services','open','services'],
 ['Industries','open','industries'],
 ['Insights','open','insights'],
 ['About us','open','about'],
 ['Careers','external','/careers']
];
const touchServiceItems=[
 ['AI & Data','service','AI & Data'],
 ['Application Services','service','Application Development'],
 ['Cloud','service','Cloud'],
 ['Creative Agency','agency'],
 ['Cybersecurity','service','Cybersecurity'],
 ['Digital Transformation','service','Digital Transformation'],
 ['Software Engineering','service','Software Engineering'],
 ['CRM & ERP Solutions','service','CRM & ERP Solutions'],
 ['Staff Augmentation','service','Staff Augmentation'],
 ['Support Services','service','Support Services'],
 ['All services','external','/services']
];
function makeTouchRow([title,kind,path]){
 if(kind==='agency'){
  const a=document.createElement('a');a.textContent=title;
  a.href=safeUrl(copy.url)||agencyHome;a.dataset.touchAgency='true';
  a.addEventListener('click',()=>closeCompact(false));return a;
 }
 if(kind==='external')return compactExternal(title,path);
 const b=document.createElement('button');b.type='button';b.textContent=title;
 b.addEventListener('click',()=>kind==='service'?openCompact('service',path):openCompact(path));
 return b;
}
function renderTouchList(level,query=''){
 const q=query.trim().toLowerCase();
 const items=level==='services'?touchServiceItems:(q?[...touchRootItems,...touchServiceItems]:touchRootItems);
 const matching=items.filter(([title])=>title.toLowerCase().includes(q));
 const list=$('touch-'+level+'-list');
 list.replaceChildren(...matching.map(makeTouchRow));
 if(!matching.length){const empty=document.createElement('p');empty.className='touch-search-empty';empty.textContent='No results';list.append(empty);}
}
function resetTouchList(level){
 const input=$('touch-'+level+'-search');input.value='';
 renderTouchList(level);
 $('touch-'+level+'-list').parentElement.scrollTop=0;
}
for(const level of ['root','services']){
 renderTouchList(level);
 $('touch-'+level+'-search').addEventListener('input',e=>{
  renderTouchList(level,e.target.value);
  $('touch-'+level+'-list').parentElement.scrollTop=0;
 });
}

function closeLanguage(){$('language-menu').hidden=true;$('lang-button').setAttribute('aria-expanded','false')}
$('lang-button').addEventListener('click',()=>{const open=$('language-menu').hidden;closeMenu();$('language-menu').hidden=!open;$('lang-button').setAttribute('aria-expanded',String(open));});
$('lang-en').addEventListener('click',()=>{closeLanguage();$('lang-button').focus()});
$('search-button').addEventListener('click',()=>{if(visible==='search')closeMenu();else{openMenu('search');$('search-input').focus();}});
function search(){const q=$('search-input').value.toLowerCase().trim();const all=Object.values(services).flat().filter(row=>row[0].toLowerCase().includes(q)||row[2].toLowerCase().includes(q));const links=[...new Map(all.map(x=>[x[1],x])).values()].slice(0,12);$('search-results').replaceChildren();if(!q)return;if('creative agency branding seo marketing'.includes(q)){const a=document.createElement('a');a.href=safeUrl(copy.url)||agencyHome;a.textContent='Creative Agency';$('search-results').append(a)}$('search-results').append(...links.map(x=>makeLink(x[0],x[1])));if(!$('search-results').children.length)$('search-results').textContent='No matching services. Try a different search.';}
$('search-form').addEventListener('submit',e=>{e.preventDefault();search()});$('search-input').addEventListener('input',search);
function route(){if(location.hash==='#creative-agency'){location.replace(safeUrl(copy.url)||agencyHome);return;}window.scrollTo({top:0,behavior:'instant'});}
window.addEventListener('hashchange',route);
$('agency-cta').addEventListener('click',()=>{if(!safeUrl(copy.url))closeMenu()});
function fillEditor(values){$('title-input').value=values.title;$('body-input').value=values.description;$('cta-input').value=values.cta;$('url-input').value=values.url;}
function edit(){closeMenu();fillEditor(copy);$('editor').showModal();}
$('edit-copy').addEventListener('click',edit);$('close-editor').addEventListener('click',()=>$('editor').close());$('reset-copy').addEventListener('click',()=>fillEditor(defaults));$('editor-form').addEventListener('submit',e=>{e.preventDefault();const u=$('url-input').value.trim();if(u&&!safeUrl(u)){$('url-input').setCustomValidity('Enter a valid HTTPS or HTTP URL.');$('url-input').reportValidity();return;}$('url-input').setCustomValidity('');copy={title:$('title-input').value.trim(),description:$('body-input').value.trim(),cta:$('cta-input').value.trim(),url:u};try{localStorage.setItem('andersenCurrentMenuCopy',JSON.stringify({...copy,routeVersion:2}));}catch{}applyCopy();$('editor').close();if(location.hash!=='#creative-agency'){window.scrollTo(0,0);if(compactMedia.matches)openCompact('services');else openMenu('services','manual','Creative Agency');}});
$('url-input').addEventListener('input',()=>$('url-input').setCustomValidity(''));
applyCopy();route();if(location.hash!=='#creative-agency'&&!compactMedia.matches)openMenu('services','manual','Creative Agency');
