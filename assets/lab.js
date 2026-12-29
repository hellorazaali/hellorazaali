(() => {
  'use strict';
  const core=window.PortfolioLab;
  const byId=id=>document.getElementById(id);
  const occupied=new Set();
  let selected=null, dayIndex=0, routes=null;
  const dayArea=byId('booking-days'), slotArea=byId('booking-slots'), bookingStatus=byId('booking-status');
  function renderBooking() {
    const days=core.calendarDays(), day=days[dayIndex];
    dayArea.replaceChildren(); slotArea.replaceChildren();
    days.forEach((d,i)=>{
      const b=document.createElement('button');
      b.type='button'; b.className='day-button'; b.setAttribute('aria-pressed',String(i===dayIndex));
      b.textContent=new Intl.DateTimeFormat('en',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(d.date+'T12:00:00Z'))+(d.closed?' · Closed':'');
      b.addEventListener('click',()=>{dayIndex=i; selected=null; bookingStatus.textContent='Choose a time.'; renderBooking()});
      dayArea.append(b);
    });
    if(day.closed) {const p=document.createElement('p');p.textContent='Closed on weekends under the source defaults.';slotArea.append(p);}
    day.slots.forEach(slot=>{
      const b=document.createElement('button');b.type='button'; b.className='slot-button';
      b.textContent=slot.slice(11,16)+(occupied.has(slot)?' · Booked':'');
      b.disabled=occupied.has(slot);b.setAttribute('aria-pressed',String(slot===selected));
      b.addEventListener('click',()=>{selected=slot;bookingStatus.textContent='Selected '+slot.slice(0,16)+' (Dubai time).';renderBooking()});
      slotArea.append(b);
    });
    byId('reserve').disabled=!selected||occupied.has(selected);
    byId('conflict').disabled=!selected||occupied.has(selected);
  }
  function logResult(result) { bookingStatus.textContent=result.status+' — '+result.message; }
  byId('reserve').addEventListener('click',()=>{logResult(core.reserve(selected,occupied));renderBooking()});
  byId('conflict').addEventListener('click',()=>{
    const first=core.reserve(selected,occupied), second=core.reserve(selected,occupied);
    bookingStatus.textContent='First attempt: '+first.status+' / second attempt: '+second.status+' — '+second.message+' (sequential, browser-only).';renderBooking();
  });
  byId('reset-booking').addEventListener('click',()=>{occupied.clear();selected=null;dayIndex=0;bookingStatus.textContent='Demo reservations cleared.';renderBooking()});
  dayIndex=Math.max(0,core.calendarDays().findIndex(d=>!d.closed));renderBooking();
  const quantity=byId('bulk-quantity'), qtyStatus=byId('quantity-status');
  function renderQty() {
    const result=core.validateQuantity(quantity.value);
    qtyStatus.textContent=result.message;qtyStatus.dataset.state=result.valid?'valid':'invalid';
  }
  quantity.addEventListener('input',renderQty);
  document.querySelectorAll('[data-quantity]').forEach(b=>b.addEventListener('click',()=>{quantity.value=b.dataset.quantity;renderQty()}));
  renderQty();
  const filter=byId('route-filter'), method=byId('route-method'), result=byId('route-results'), routeStatus=byId('route-status');
  function renderRoutes(){
    if(!routes) return;
    const matches=core.matchRoutes(routes,filter.value,method.value);
    result.replaceChildren();
    matches.forEach(r=>{
      const tr=document.createElement('tr');
      for(const v of [r.method,r.path,r.purpose]){const td=document.createElement('td');td.textContent=v;tr.append(td)}
      result.append(tr);
    });
    routeStatus.textContent=matches.length+' of '+routes.length+' selected public route patterns shown.';
  }
  async function loadRoutes(){
    const res=await fetch('../assets/data/public-routes.json',{cache:'no-cache'});
    if(!res.ok) throw Error('HTTP '+res.status);
    const data=await res.json(); if(!Array.isArray(data.routes)) throw Error('Invalid route data');
    routes=data.routes;renderRoutes();byId('route-http').textContent='HTTP '+res.status+' · '+routes.length+' source route patterns';
    byId('run-tests').disabled=false;
  }
  filter.addEventListener('input',renderRoutes);method.addEventListener('change',renderRoutes);
  byId('reload-routes').addEventListener('click',()=>loadRoutes().catch(e=>{routeStatus.textContent='Could not load route catalog: '+e.message;}));
  loadRoutes().catch(e=>{routeStatus.textContent='Could not load route catalog: '+e.message;byId('run-tests').disabled=false});
  byId('run-tests').addEventListener('click',()=>{
    const checks=core.tests(routes);
    const target=byId('test-results');target.replaceChildren();
    checks.forEach(c=>{const li=document.createElement('li');li.textContent=(c.pass?'PASS — ':'FAIL — ')+c.name;li.dataset.state=c.pass?'valid':'invalid';target.append(li)});
    byId('test-summary').textContent=checks.filter(c=>c.pass).length+'/'+checks.length+' checks passed in this browser.';
  });
  byId('measure-page').addEventListener('click',()=>{
    const nav=performance.getEntriesByType('navigation')[0];
    const output=byId('timing-results');output.replaceChildren();
    if(!nav){byId('timing-status').textContent='Navigation Timing is unavailable in this browser.';return;}
    const values=[
      ['Time to first byte',Math.round(nav.responseStart)+' ms'],
      ['DOM content loaded',Math.round(nav.domContentLoadedEventEnd)+' ms'],
      ['Load complete',nav.loadEventEnd?Math.round(nav.loadEventEnd)+' ms':'Still loading'],
      ['Document transfer',nav.transferSize?Math.round(nav.transferSize/1024*10)/10+' KiB':'Cached or unavailable']
    ];
    values.forEach(([name,value])=>{const item=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name;dd.textContent=value;item.append(dt,dd);output.append(item)});
    byId('timing-status').textContent='Actual navigation timing for this visit. Network, cache, browser and hosting affect these values; this is not a Lighthouse score.';
  });
  document.querySelectorAll('[data-copy-code]').forEach(b=>b.addEventListener('click',async()=>{
    try {await navigator.clipboard.writeText(byId(b.dataset.copyCode).textContent);b.textContent='Copied';}
    catch{b.textContent='Select code to copy';}
  }));
})();
