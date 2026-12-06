import {national, rank, pooled, regions as names} from './national.mjs';

const $ = id => document.getElementById(id);
const money = cents => (cents/100).toLocaleString('en-CA',{style:'currency',currency:'CAD'});
const number = n => n.toLocaleString('en-CA');
const pct = (a,b) => b ? (100*a/b).toFixed(1)+'%' : '—';
const region = key => names[key] || key;
function node(tag,text) {
  const n = document.createElement(tag);
  n.textContent = text;
  return n;
}
function action(label,fn) {
  const b = node('button',label);
  b.type = 'button';
  b.onclick = fn;
  return b;
}

export function overview(raw, open) {
  const {reviewed:r,submitted:s,directed,parties,regions,missing} = national(raw.aggregates);
  if (!r.count) return;
  $('national').hidden = false;
  $('inspect-link').onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open('UNKNOWN','ordinary');
  };
  $('edition').textContent = 'Elections Canada · 2023 annual returns · snapshot '+raw.captured_at.slice(0,10);
  $('national-total').textContent = money(r.cents);
  $('national-note').textContent = 'Reviewed ordinary contributions across '+number(parties.length)+' federal parties, including rows without a province. All amounts are Canadian dollars.';
  $('leader').textContent = parties[0].label+' reported the largest amount, '+money(parties[0].cents)+' ('+pct(parties[0].cents,r.cents)+').';
  $('amounts-answer').textContent = number(r.under100)+' of '+number(r.count)+' reviewed ordinary rows ('+pct(r.under100,r.count)+') showed less than $100. Each row counts once, even when it combines many contributions. This percentage describes rows, so it cannot tell us what share of people gave less than $100.';
  $('pooled-answer').textContent = 'Look at the contributor label. Elections Canada groups some small amounts into one row. A label such as “Contributions of $200 or less” describes the amounts grouped together. The displayed dollar figure is their sum.';
  $('missing').replaceChildren(node('p',number(missing.count)+' reviewed ordinary rows with a blank province account for '+money(missing.cents)+' ('+pct(missing.cents,r.cents)+' of the national total). They stay separate in the regional breakdown.'),action('Inspect rows without a province',()=>open('UNKNOWN','ordinary')));
  const diff = r.cents-s.cents;
  $('review-answer').textContent = 'Parties submitted '+number(s.count)+' ordinary rows totalling '+money(s.cents)+'. The reviewed version has '+number(r.count)+' rows totalling '+money(r.cents)+', '+money(Math.abs(diff))+(diff<0?' lower.':diff>0?' higher.':' difference.')+' These are two versions of the same year. Adding them would count much of the same money twice. The difference alone cannot explain an individual correction.';
  $('directed-answer').textContent = 'The national figures above exclude money directed to leadership contestants. Reviewed returns list '+number(directed.count)+' directed rows totalling '+money(directed.cents)+'. Select “directed” in the explorer to inspect those records separately.';
  function list(target, items, byParty, numerator) {
    target.parentElement.querySelector('button[aria-controls]')?.remove();
    target.replaceChildren();
    for (const item of items) {
      const row = node('li','');
      const label = byParty ? item.label : region(item.label);
      const control = byParty ? node('details','') : action(label,()=>open(item.label,'ordinary'));
      if (byParty) {
        control.append(node('summary',label));
        const sub = node('div','');
        sub.append(action('All Canada · '+money(item.cents),()=>open('ALL','ordinary',item.label)));
        for (const area of rank(raw.aggregates.filter(x=>x.version==='reviewed' && x.kind==='ordinary' && x.entity===item.label),'province')) {
          sub.append(action(region(area.label)+' · '+money(area.cents),()=>open(area.label,'ordinary',item.label)));
        }
        control.append(sub);
      }
      const amount = node('strong',money(item.cents));
      const detail = node('small',pct(item.cents,numerator)+' nationally · '+number(item.count)+' rows');
      amount.append(detail);
      row.style.setProperty('--share',pct(item.cents,numerator));
      row.append(control,amount);
      row.hidden = target.children.length >= 5;
      target.append(row);
    }
    if (items.length > 5) {
      const label = 'Show all '+items.length+(byParty?' parties':' regional entries');
      const more = action(label,()=>{
        const expand = more.getAttribute('aria-expanded') !== 'true';
        [...target.children].slice(5).forEach(row=>row.hidden=!expand);
        more.setAttribute('aria-expanded',String(expand));
        more.textContent = expand ? 'Show the first five' : label;
      });
      more.setAttribute('aria-controls',target.id);
      more.setAttribute('aria-expanded','false');
      target.after(more);
    }
  }
  list($('party-list'),parties,true,r.cents);
  list($('region-list'),regions,false,r.cents);
}

export function pooledNotice(rows) {
  const combined = rows.filter(pooled);
  const box = $('pooled-note');
  box.hidden = !combined.length;
  if (box.hidden) return;
  const largest = combined.reduce((a,b)=>a.amount>=b.amount?a:b);
  box.textContent = number(combined.length)+' matching rows carry a grouped contribution label. The largest combines '+money(Math.round(largest.amount*100))+' for '+largest.entity+' under “'+largest.contributor.split('/')[0]+'”. Treat this as a group total.';
}
