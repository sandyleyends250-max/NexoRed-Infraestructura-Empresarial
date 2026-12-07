const btn=document.querySelector('.menu-btn'),nav=document.getElementById('nav');
btn.addEventListener('click',()=>{const o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
nav.addEventListener('click',e=>{if(e.target.tagName==='A'){nav.classList.remove('open');btn.setAttribute('aria-expanded',false)}});
const links=[...nav.querySelectorAll('a:not(.cta)')];
const spy=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+en.target.id))}),{rootMargin:'-40% 0px -55% 0px'});
links.forEach(a=>{const s=document.querySelector(a.getAttribute('href'));if(s)spy.observe(s)});
const up=document.querySelector('.totop');
addEventListener('scroll',()=>{up.hidden=scrollY<600},{passive:true});
const f=document.getElementById('form'),m=document.getElementById('msg');
const rules={nombre:v=>v.trim()?'':'Escriba su nombre.',correo:(v,el)=>el.validity.valid&&v?'':'Escriba un correo válido, por ejemplo nombre@empresa.com.',mensaje:v=>v.trim()?'':'Cuéntenos qué necesita.'};
f.addEventListener('submit',e=>{
  e.preventDefault();let ok=true;
  for(const k in rules){const el=f[k],msg=rules[k](el.value,el);f.querySelector('[data-for='+k+']').textContent=msg;el.classList.toggle('bad',!!msg);if(msg)ok=false}
  m.textContent=ok?'Solicitud enviada. Le responderemos pronto.':'Revise los campos marcados.';
  if(ok)f.reset();
});
