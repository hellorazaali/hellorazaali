(() => {
 'use strict';
 const root=document.documentElement, body=document.body;
 const q=(s,ctx=document)=>ctx.querySelector(s);
 const qa=(s,ctx=document)=>Array.from(ctx.querySelectorAll(s));
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const desktop=window.matchMedia('(min-width: 801px)');
 const fine=window.matchMedia('(pointer: fine)');
 body.classList.add('enhanced');
 // Theme switch, honoring the initial stored preference. No third-party services.
 const theme=q('.theme-toggle');
 const updateTheme=()=>{if(!theme)return; const light=root.dataset.theme==='light';theme.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');q('span',theme).textContent=light?'☾':'☀';q('meta[name=theme-color]')?.setAttribute('content',light?'#f5f6ee':'#101211');};
 if(theme){theme.hidden=false;updateTheme();theme.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('raza-theme',root.dataset.theme)}catch(_){}updateTheme()});}
 // Mobile navigation.
 const toggle=q('.menu-toggle'),nav=q('#site-nav');
 if(toggle&&nav){
  function close(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');q('span',toggle).textContent='Menu'}
  function resize(){toggle.hidden=desktop.matches;close()}
  resize();desktop.addEventListener('change',resize);
  toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));q('span',toggle).textContent=open?'Close':'Menu'});
  qa('a',nav).forEach(a=>a.addEventListener('click',close));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();toggle.focus()}});
 }
 // Viewport-based entrance animations, always available without JS or reduced motion.
 if('IntersectionObserver' in window&&!reduced.matches){
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');io.unobserve(entry.target)}}),{threshold:.06,rootMargin:'0px 0px 25px 0px'});
  qa('.reveal').forEach(el=>io.observe(el));
 }else qa('.reveal').forEach(el=>el.classList.add('is-visible'));
 const progress=q('.scroll-progress');
 let scrollFrame=0;
 function renderProgress(){scrollFrame=0;const h=root.scrollHeight-window.innerHeight;const p=h>0?Math.max(0,Math.min(1,window.scrollY/h)):0;progress?.style.setProperty('transform','scaleX('+p+')')}
 function requestProgress(){if(!scrollFrame)scrollFrame=requestAnimationFrame(renderProgress)}
 window.addEventListener('scroll',requestProgress,{passive:true});window.addEventListener('resize',requestProgress);requestProgress();
 // Ambient pointer-responsive hero (one frame per paint, only fine pointers).
 const hero=q('.hero');
 if(hero&&fine.matches&&!reduced.matches){
  let frame=0,lastX,lastY;
  hero.addEventListener('pointermove',e=>{lastX=e.clientX;lastY=e.clientY;if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const r=hero.getBoundingClientRect();hero.style.setProperty('--pointer-x',((lastX-r.left)/r.width*100).toFixed(1)+'%');hero.style.setProperty('--pointer-y',((lastY-r.top)/r.height*100).toFixed(1)+'%')})},{passive:true});
 }
 // Count up supplied career metrics, once. Values remain literal in HTML.
 if('IntersectionObserver'in window&&!reduced.matches){
  const io=new IntersectionObserver(entries=>entries.forEach(({target, isIntersecting})=>{if(!isIntersecting)return;io.unobserve(target);const end=Number(target.dataset.count),suffix=target.dataset.suffix||'';if(!Number.isFinite(end))return;let start;const animate=t=>{start??=t;const p=Math.min(1,(t-start)/720);target.textContent=Math.round(end*(1-Math.pow(1-p,3)))+suffix;if(p<1)requestAnimationFrame(animate)};requestAnimationFrame(animate)}),{threshold:.5});
  qa('[data-count]').forEach(el=>io.observe(el));
 }
 // Interactive project spotlight: real project metadata, screenshots and external sites.
 const stage=q('#spotlight');
 if(stage){
  let projects;try{projects=JSON.parse(stage.dataset.projects)}catch(_){projects=[]}
  const picks=qa('.project-pick',stage),image=q('#spot-image'),visual=q('#spot-image-link'),controls=q('.spotlight-controls'),fallback=q('.project-fallback');
  let current=0,changeTimer=0;
  if(Array.isArray(projects)&&projects.length===picks.length&&projects.length){
   picks.forEach(b=>b.hidden=false);controls.hidden=false;fallback.hidden=true;
   const show=(index, focus=false)=>{
    index=(index+projects.length)%projects.length;
    const p=projects[index];if(!p)return;
    current=index;
    q('#spot-index').textContent=String(index+1).padStart(2,'0')+' / '+String(projects.length).padStart(2,'0');
    q('#spot-kind').textContent=p.kind;q('#spot-name').textContent=p.name;q('#spot-description').textContent=p.subtitle;
    const tagbox=q('#spot-tags');tagbox.replaceChildren(...p.tags.map(v=>{const span=document.createElement('span');span.textContent=v;return span}));
    q('#spot-case').href='work/#'+p.id;q('#spot-live').href=p.url;visual.href=p.url;visual.setAttribute('aria-label','Open '+p.name+' live website');q('#spot-domain').textContent=new URL(p.url).hostname;
    image.src='assets/images/'+p.image;image.alt=p.name+' live website homepage';
    stage.style.setProperty('--project-accent',p.accent);q('#spot-status').textContent=p.name+' selected';
    picks.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===index));});if(focus)picks[index].focus();
    if(!reduced.matches){clearTimeout(changeTimer);stage.classList.remove('switching');void stage.offsetWidth;stage.classList.add('switching');changeTimer=setTimeout(()=>stage.classList.remove('switching'),460);}
   };
   picks.forEach((b,i)=>{b.addEventListener('click',()=>show(i));b.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=i+1;else if(e.key==='ArrowLeft')n=i-1;else if(e.key==='Home')n=0;else if(e.key==='End')n=picks.length-1;else return;e.preventDefault();show(n,true);});});
   q('#spot-prev').addEventListener('click',()=>show(current-1));q('#spot-next').addEventListener('click',()=>show(current+1));
   if(fine.matches&&!reduced.matches){
    visual.addEventListener('pointermove',e=>{const r=visual.getBoundingClientRect();visual.style.setProperty('--tilt-x',((.5-(e.clientY-r.top)/r.height)*3).toFixed(2)+'deg');visual.style.setProperty('--tilt-y',(((e.clientX-r.left)/r.width-.5)*4).toFixed(2)+'deg');},{passive:true});
    visual.addEventListener('pointerleave',()=>{visual.style.setProperty('--tilt-x','0deg');visual.style.setProperty('--tilt-y','0deg');});
   }
  }
 }
 // Project filter + live search. Case studies remain accessible even when their preview is filtered.
 const filter=q('.filter-bar'), search=q('#project-search');
 if(filter&&search){
  const buttons=qa('[data-filter]',filter),cards=qa('.project-grid-card'),status=q('#filter-status'),empty=q('.empty-results'); let category='all';
  filter.hidden=false;
  function render(){const term=search.value.toLowerCase().trim();let count=0;cards.forEach(card=>{const yes=(category==='all'||card.dataset.category===category)&&card.dataset.search.toLowerCase().includes(term);card.hidden=!yes;if(yes){count++;card.classList.add('is-visible');}});buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));status.textContent='Showing '+count+' of '+cards.length+' selected projects';empty.hidden=count!==0;}
  buttons.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;render()}));search.addEventListener('input',render);render();
 }
 // Ensure direct case study and career anchors are visible; expand the targeted experience.
 function openTarget(){if(!location.hash)return;let id;try{id=decodeURIComponent(location.hash.slice(1))}catch(_){return}const target=document.getElementById(id);if(target){target.classList.add('is-visible');if(target.tagName==='DETAILS')target.open=true}}
 openTarget();window.addEventListener('hashchange',openTarget);
 const copy=q('#copy-email');
 if(copy&&navigator.clipboard){copy.hidden=false;copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('hellorazaali@gmail.com');copy.textContent='Email copied ✓';q('#copy-status').textContent='Email copied to clipboard';setTimeout(()=>{copy.textContent='Copy email address ⧉'},1800)}catch(_){q('#copy-status').textContent='Copy unavailable. Use the email link instead.';copy.textContent='Copy unavailable — use email link';}})}
})();
