'use strict';
const devices={
 desktop:{label:'Desktop',width:1440,height:900},
 tablet:{label:'Tablet',width:960,height:600},
 mobile:{label:'Mobile',width:375,height:667}
};
const stage=document.getElementById('viewer-stage');
const frame=document.getElementById('viewer-frame');
const space=document.getElementById('viewer-space');
const size=document.getElementById('viewer-size');
const buttons=[...document.querySelectorAll('[data-device]')];
let active='mobile';
function fit(){
 const d=devices[active], css=getComputedStyle(space);
 const w=space.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
 const h=space.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom);
 const scale=Math.max(0.1,Math.min(1,w/d.width,h/d.height));
 frame.style.width=d.width+'px';
 frame.style.height=d.height+'px';
 frame.setAttribute('width',d.width);
 frame.setAttribute('height',d.height);
 stage.style.width=(d.width*scale)+'px';
 stage.style.height=(d.height*scale)+'px';
 stage.style.setProperty('--viewer-scale',scale);
}
function show(key,reload=true){
 if(!Object.hasOwn(devices,key))key='mobile';
 active=key;
 const d=devices[key];
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.device===key)));
 size.textContent=d.width+' × '+d.height+' px';
 frame.title='Andersen — '+d.label;
 fit();
 if(reload)frame.src='index.html';
}
buttons.forEach(b=>b.addEventListener('click',()=>show(b.dataset.device,b.dataset.device!==active)));
document.getElementById('viewer-reset').addEventListener('click',()=>show(active));
new ResizeObserver(fit).observe(space);
window.addEventListener('resize',fit);
show(new URLSearchParams(location.search).get('device')||'mobile',false);
