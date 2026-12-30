const $ = selector => document.querySelector(selector);
const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const roles = experience.map(item => `
  <article><h3>${escapeText(item.role)}</h3>
  <strong>${[item.company,item.dates].filter(Boolean).map(escapeText).join(' · ')}</strong>
  <p>${escapeText(item.description)}</p></article>`).join('');
$('#timeline').innerHTML = roles;

const dialog = $('dialog');
function show(html) {
  $('#details').innerHTML = html;
  dialog.showModal();
  dialog.scrollTop = 0;
}
$('#close').onclick = () => dialog.close();
dialog.onclick = e => {
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
};
document.querySelectorAll('.cv').forEach(button => button.onclick = () => {
  show(`<h2 id="modal-title">Muhammad Memoon</h2>
    <strong>Unity Game Developer</strong><p>memoonch@gmail.com · github.com/memoonch</p>
    ${roles}<h3>Education</h3><p>BS Software Engineering · HITEC University, Taxila</p>
    <h3>Tools</h3><p>Unity 2D and 3D · C# · C++</p>
    <h3>Games</h3><p>${projects.map(p=>escapeText(p.title)).join(' · ')}</p>
    <button class="cta" id="print">Print / Save PDF</button>`);
  $('#print').onclick = () => window.print();
});

function projectInfo(p) {
  return `<div class="tags"><span>Unity</span><span>${escapeText(p.category)}</span></div>
    <p>${escapeText(p.description)}</p>
    <a class="external" target="_blank" rel="noopener" href="${escapeText(p.link)}">${escapeText(p.label)} ↗</a>`;
}
function artwork(p) {
  return `<img loading="lazy" src="${escapeText(p.image)}" alt="">`;
}
const featured = projects.filter(p=>p.featured);
$('#features').innerHTML = featured.map(p=>`
  <article class="split">
    <button class="art" data-id="${escapeText(p.id)}" aria-label="About ${escapeText(p.title)}">${artwork(p)}</button>
    <div><h3>${escapeText(p.title)}</h3>${projectInfo(p)}</div>
  </article>`).join('');
$('#games').hidden = !featured.length;
if (!featured.length) document.querySelectorAll('[href="#games"]').forEach(a=>a.href='#projects');

const catalog = [...projects.filter(p=>!p.featured), ...featured];
let limit = 4;
let category = 'All';
function render() {
  const filtered = catalog.filter(p=>category==='All'||category===p.category);
  $('#gallery').innerHTML = filtered.slice(0,limit).map(p=>`
    <button class="card" data-id="${escapeText(p.id)}">${artwork(p)}${escapeText(p.title)}</button>`).join('');
  $('#more').hidden = limit >= filtered.length;
}
for (const name of new Set(['All',...projects.map(p=>p.category)])) {
  const button = document.createElement('button');
  button.textContent = name;
  button.setAttribute('aria-pressed',name===category);
  button.onclick = () => {
    $('#filters [aria-pressed=true]').setAttribute('aria-pressed',false);
    button.setAttribute('aria-pressed',true);
    category = name;
    limit = 4;
    render();
  };
  $('#filters').append(button);
}
$('#more').onclick = () => {
  const next = limit;
  limit += 4;
  render();
  $('#gallery').children[next]?.focus({preventScroll:true});
};
render();
$('main').onclick = event => {
  const button = event.target.closest('[data-id]');
  if (!button) return;
  const p = projects.find(item=>item.id===button.dataset.id);
  show(`${artwork(p)}<h2 id="modal-title">${escapeText(p.title)}</h2>
    ${p.details?'<p>'+escapeText(p.details)+'</p>':''}${projectInfo(p)}`);
};

function toggleMenu(open) {
  $('#menu').setAttribute('aria-expanded',open);
  $('nav').classList.toggle('open',open);
}
$('#menu').onclick = () => toggleMenu(!$('nav').classList.contains('open'));
$('nav').onclick = () => toggleMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});

const motion = matchMedia('(prefers-reduced-motion: reduce)');
if (!motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries=>{
    for (const entry of entries) if(entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px -5%'});
  document.querySelectorAll('.split, #timeline article, #projects .wrap, footer .wrap').forEach(el=>{
    el.classList.add('reveal');
    observer.observe(el);
  });
  const scene = $('#home .scene');
  const rocket = $('.launch');
  function parallax() {
    if (motion.matches) return;
    scene.style.translate = '0 '+Math.min(scrollY,innerHeight)*0.16+'px';
    const offset = Math.max(0,Math.min(1,rocket.getBoundingClientRect().top/innerHeight));
    rocket.style.translate = (-offset*48)+'px '+(offset*36)+'px';
  }
  window.addEventListener('scroll',parallax,{passive:true});
  parallax();
}
