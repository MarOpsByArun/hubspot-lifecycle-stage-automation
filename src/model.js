/* Fictional animation model. No HubSpot API calls or production scoring values. */
(function (root) {
  'use strict';
  const stages = ['Prospect', 'MQL', 'SAL', 'SQL', 'SAO', 'Customer', 'Recycle'];
  const scoring = { threshold: 70, windowDays: 30, eventWindowDays: 90,
    signals: [
      {label:'Eligible VP buying role', points:10},
      {label:'Purchasing authority', points:5},
      {label:'3 home page visits', points:5},
      {label:'2 product page visits', points:10},
      {label:'1 attended event', points:15},
      {label:'Email open', points:2},
      {label:'Email click', points:5},
      {label:'Email reply', points:10},
      {label:'Asset download', points:8}
    ] };
  const scoreTotal = scoring.signals.reduce((n,s)=>n+s.points,0);
  function qualifies({tam,eligibleRole,score}) { return Boolean(tam && eligibleRole && score >= scoring.threshold); }
  function createContact(id, firstName, companyId) {
    return { id, firstName, companyId, stage:null, cycle:1, history:[], events:[], engagementScore:0 };
  }
  function transition(contact, stage, at, source, dealIds=[], reconstructed=false) {
    if (!stages.includes(stage)) throw new Error('Unknown stage');
    const time = typeof at==='number' ? at : Date.parse(at);
    if (!Number.isFinite(time)) throw new Error('Invalid timestamp');
    const prior = contact.history.at(-1);
    if (prior && time < prior.entered) throw new Error('Time cannot go backwards');
    if (prior && prior.exited===null) {
      prior.exited=time; prior.durationMs=prior.reconstructed?null:time-prior.entered;
    }
    const contactOffset=(Number(contact.id.replace(/\D/g,''))-101)*1000;
    const id=String(78738783+contactOffset+contact.history.length);
    const record={id,name:stage.toLowerCase()+'-'+contact.firstName+'-'+id,stage,cycle:contact.cycle,
      entered:time,exited:null,durationMs:null,source,contactId:contact.id,companyId:contact.companyId,
      dealIds:[...dealIds],reconstructed};
    contact.history.push(record); contact.stage=stage; return record;
  }
  function reenter(contact,event,at) {
    if(contact.stage!=='Recycle') throw new Error('Re-entry requires Recycle');
    if(event.kind==='event' && contact.events.includes(event.value)) return false;
    if(event.kind==='event') contact.events.push(event.value);
    contact.engagementScore=0; contact.cycle++;
    transition(contact,'Prospect',at,event.value,[]); return true;
  }
  function backfill(contact,target,at,dealId) {
    const end=stages.indexOf(target);
    if(end<0||end>5||contact.history.length) throw new Error('Demo backfill expects a new contact and active stage');
    for(let i=0;i<=end;i++) transition(contact,stages[i],at,'Deal association catch-up',[dealId],true);
    return contact.history;
  }
  function resolveActiveStage(deals,activeCustomer) {
    if(activeCustomer) return 'Customer';
    const active=deals.filter(d=>d.active&&!d.lost).map(d=>d.stage).filter(s=>stages.indexOf(s)>=0&&stages.indexOf(s)<=5);
    return active.length?active.reduce((a,b)=>stages.indexOf(a)>stages.indexOf(b)?a:b):'Recycle';
  }
  function addCalendarMonths(dateString,months) {
    const d=new Date(dateString); const day=d.getUTCDate();
    d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth()+months);
    const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
    d.setUTCDate(Math.min(day,last)); return d.toISOString();
  }
  function recycleEligible({now,expiry,activeRenewal,otherActiveContract}) {
    return !activeRenewal&&!otherActiveContract&&Date.parse(now)>=Date.parse(addCalendarMonths(expiry,2));
  }
  function buildJourney() {
    const c=createContact('C-101','Rahul','CO-201'); const snapshots=[];
    const record=(stage,when,source,dealIds=[])=>{
      transition(c,stage,when,source,dealIds);
      snapshots.push(JSON.parse(JSON.stringify(c))); return c;
    };
    record('Prospect','2027-01-01T09:00:00Z','Form submission');
    record('MQL','2027-01-02T09:00:00Z','Illustrative scoring gate');
    record('SAL','2027-01-03T09:00:00Z','BDR qualification');
    record('SQL','2027-01-04T09:00:00Z','Meeting + deal creation',['D-301']);
    record('SAO','2027-01-06T09:00:00Z','Requirements + contract sent',['D-301']);
    record('Customer','2027-01-09T09:00:00Z','Closed Won; payment assumed',['D-301']);
    record('Recycle','2027-04-28T09:00:00Z','Contract expiry + 2 calendar months',['D-301']);
    reenter(c,{kind:'event',value:'202705-cloud-forum'},'2027-05-01T09:00:00Z');
    snapshots.push(JSON.parse(JSON.stringify(c)));
    const late=createContact('C-102','Maya','CO-201');
    backfill(late,'SQL','2027-01-04T10:00:00Z','D-301');
    return { snapshots,late };
  }
  const api={stages,scoring,scoreTotal,qualifies,createContact,transition,reenter,backfill,resolveActiveStage,addCalendarMonths,recycleEligible,buildJourney};
  if(typeof module!=='undefined') module.exports=api;
  root.LifecycleModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
