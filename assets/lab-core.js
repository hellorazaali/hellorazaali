/* Browser-only demonstrations, inspired by the documented project constraints.
   The production PHP/MySQL concurrency protection is documented separately. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PortfolioLab = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const ZONE = 'Asia/Dubai';
  const dayFormatter = new Intl.DateTimeFormat('en-CA', {timeZone: ZONE, year:'numeric', month:'2-digit',day:'2-digit'});
  function calendarDays(now = new Date()) {
    const parts = Object.fromEntries(dayFormatter.formatToParts(now).map(p=>[p.type,p.value]));
    const today = Date.UTC(+parts.year,+parts.month-1,+parts.day);
    return [1,2,3].map(offset => {
      const d=new Date(today+offset*86400000), iso=d.toISOString().slice(0,10);
      const closed=d.getUTCDay()===0||d.getUTCDay()===6;
      return {date:iso,closed,slots:closed?[]:Array.from({length:16},(_,i)=>iso+' '+String(9+Math.floor(i/2)).padStart(2,'0')+':'+(i%2?'30':'00')+':00')};
    });
  }
  function reserve(slot, occupied, now = new Date()) {
    if (!calendarDays(now).some(d=>d.slots.includes(slot))) return {status:422,message:'Outside the permitted booking window.'};
    if (occupied.has(slot)) return {status:409,message:'Slot already reserved. Choose another.'};
    occupied.add(slot); return {status:201,message:'Reservation accepted in this demo.'};
  }
  function validateQuantity(value) {
    const n = Number(value);
    if (String(value).trim()==='' || !Number.isSafeInteger(n) || n<50)
      return {valid:false,message:'Enter a whole number of 50 or more.'};
    return {valid:true,message:n.toLocaleString('en')+' units meets the minimum inquiry quantity.'};
  }
  function matchRoutes(routes, query, method) {
    const q=query.trim().toLowerCase();
    return routes.filter(r=>(method==='ALL'||r.method===method)&& (r.method+' '+r.path+' '+r.purpose).toLowerCase().includes(q));
  }
  function tests(routes) {
    const date=new Date('2026-03-02T08:00:00Z'), days=calendarDays(date), occupied=new Set(), slot=days[0].slots[0];
    const checks=[
      ['Three future calendar dates',days.length===3&&days[0].date==='2026-03-03'&&days[2].date==='2026-03-05'],
      ['16 half-hour slots on an open day',days[0].slots.length===16&&days[0].slots[15].endsWith('16:30:00')],
      ['Weekend closure',calendarDays(new Date('2026-03-06T08:00:00Z'))[0].closed],
      ['First reservation accepted',reserve(slot,occupied,date).status===201],
      ['Duplicate reservation rejected',reserve(slot,occupied,date).status===409],
      ['Invalid date rejected',reserve('2026-02-01 09:00:00',occupied,date).status===422],
      ['49 units rejected',!validateQuantity(49).valid],
      ['50 units accepted',validateQuantity(50).valid],
      ['Fractional quantity rejected',!validateQuantity(50.5).valid],
      ['Empty quantity rejected',!validateQuantity('').valid]
    ];
    if(Array.isArray(routes)) checks.push(['GET filters return only GET routes',matchRoutes(routes,'','GET').every(r=>r.method==='GET')&&matchRoutes(routes,'','GET').length>0],['Booking route exists',matchRoutes(routes,'booking','GET').some(r=>r.path==='/booking/slots')]);
    return checks.map(([name,pass])=>({name,pass}));
  }
  return {ZONE,calendarDays,reserve,validateQuantity,matchRoutes,tests};
});
