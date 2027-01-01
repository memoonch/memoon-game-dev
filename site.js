const $ = s => document.querySelector(s);
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
$('#roles').innerHTML = experience.map(job => `
  <article><svg aria-hidden="true"><use href="#${job.icon || 'pad'}"/></svg>
  <div><h3>${esc(job.role)}</h3>
  <small>${[job.company,job.dates].filter(Boolean).map(esc).join(' · ')}</small>
  ${esc(job.description)}</div></article>`).join('');

function details(p) {
  const bullets = p.contributions?.length
    ? '<h4>My contributions</h4><ul>'+p.contributions.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul>' : '';
  return `<div><h3>${esc(p.title)}</h3><a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.label)} ↗</a></div>
  <div><p>${esc(p.description)}</p>${bullets}</div>`;
}
function card(p) {
  const button=document.createElement('button');
  button.className='card';
  const media=p.image ? '<img src="'+esc(p.image)+'" alt="" loading="lazy">' :
    '<span class="empty" aria-hidden="true">Screenshot pending</span>';
  button.innerHTML=media+'<strong>'+esc(p.title)+'</strong><span class="tag">'+esc(p.category)+'</span>';
  return button;
}

const featured=projects.filter(p=>p.featured);
const mobile=matchMedia('(max-width:700px)');
let start=0, selected=featured[0];
function showFeature(p) {
  selected=p;
  const box=$('#detail');
  box.hidden=!p;
  box.innerHTML=p?details(p)+'<button aria-label="Collapse details">×</button>':'';
  if(p) box.lastChild.onclick=()=>showFeature(null);
  for(const btn of $('#featured').children)
    btn.setAttribute('aria-expanded',btn.project===p);
}
function drawFeatures(){
  $('#games').hidden=!featured.length;
  const size=Math.min(mobile.matches?1:2,featured.length);
  $('#controls').hidden=featured.length<=size;
  $('#featured').replaceChildren();
  for(let j=0;j<size;j++){
    const p=featured[(start+j)%featured.length];
    const btn=card(p);
    btn.project=p;
    btn.setAttribute('aria-controls','detail');
    btn.onclick=()=>showFeature(selected===p?null:p);
    $('#featured').append(btn);
  }
  showFeature(featured[start]);
}
function advance(delta){
  start=(start+delta+featured.length)%featured.length;
  drawFeatures();
}
$('#controls').firstElementChild.onclick=()=>advance(-1);
$('#controls').lastElementChild.onclick=()=>advance(1);
mobile.addEventListener('change',drawFeatures);
drawFeatures();
if(!featured.length) $('nav a[href="#games"]').href='#all';

const filters=new Map([['All',()=>true],['Published',p=>p.published]]);
for(const p of projects) for(const name of [p.type,p.category])
  if(name&&!filters.has(name)) filters.set(name,item=>item.category===name||item.type===name);
const catalog=[...projects.filter(p=>!p.featured),...featured];
function filter(button,test){
  for(const b of $('#filters').children)b.setAttribute('aria-pressed',b===button);
  const gallery=$('#gallery');
  gallery.replaceChildren();
  for(const p of catalog.filter(test)){
    const btn=card(p);
    btn.setAttribute('aria-expanded',false);
    btn.onclick=()=>{
      const open=btn.getAttribute('aria-expanded')==='true';
      gallery.querySelector('.panel')?.remove();
      gallery.querySelector('[aria-expanded=true]')?.setAttribute('aria-expanded',false);
      if(open)return;
      btn.setAttribute('aria-expanded',true);
      const panel=document.createElement('div');
      panel.className='panel';
      panel.innerHTML=details(p)+'<button aria-label="Collapse details">×</button>';
      panel.lastChild.onclick=()=>{btn.click();btn.focus({preventScroll:true})};
      const columns=getComputedStyle(gallery).gridTemplateColumns.split(' ').length;
      const row=Math.floor([...gallery.children].indexOf(btn)/columns);
      gallery.insertBefore(panel,gallery.children[(row+1)*columns]||null);
      panel.scrollIntoView({block:'nearest'});
    };
    gallery.append(btn);
  }
}
for(const [name,test] of filters){
  const b=document.createElement('button');
  b.textContent=name;
  b.onclick=()=>filter(b,test);
  $('#filters').append(b);
}
$('#filters').firstChild.click();
function menu(open){
  $('#menu').setAttribute('aria-expanded',open);
  $('nav').classList.toggle('open',open);
}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'));
$('nav').onclick=()=>menu(false);
document.onkeydown=e=>{if(e.key==='Escape')menu(false)};
const links=[...document.querySelectorAll('nav a')];
function highlight(){
  const current=innerHeight+scrollY>=document.documentElement.scrollHeight-2
    ? links.at(-1) : links.filter(a=>$(a.hash).getBoundingClientRect().top<=150).at(-1);
  links.forEach(a=>a.classList.toggle('current',a===current));
}
addEventListener('scroll',highlight,{passive:true});
highlight();
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('arrive');observer.unobserve(e.target)}
  }));
  document.querySelectorAll('section,footer').forEach(el=>observer.observe(el));
}
