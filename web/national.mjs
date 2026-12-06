// Keep cents as integers and return versions separate throughout.
export function totals(rows) {
  return rows.reduce((a, r) => ({
    cents: a.cents + r.amount_cents,
    count: a.count + r.rows,
    under100: a.under100 + (r.distribution['0–19.99'] || 0) + (r.distribution['20–99.99'] || 0)
  }), {cents:0, count:0, under100:0});
}

export function rank(rows, field) {
  const groups = new Map();
  for (const r of rows) {
    if (!groups.has(r[field])) groups.set(r[field], []);
    groups.get(r[field]).push(r);
  }
  return [...groups].map(([label, records]) => ({label, ...totals(records)}))
    .sort((a,b) => b.cents-a.cents || a.label.localeCompare(b.label));
}

export function national(records) {
  const pick = (version, kind) => records.filter(r => r.version === version && r.kind === kind);
  const ordinary = pick('reviewed','ordinary');
  return {
    reviewed:totals(ordinary), submitted:totals(pick('submitted','ordinary')),
    directed:totals(pick('reviewed','directed')),
    parties:rank(ordinary,'entity'), regions:rank(ordinary,'province'),
    missing:totals(ordinary.filter(r => r.province === 'UNKNOWN'))
  };
}

export const pooled = r => /^Contributions of \$[\d,.]+ or less\b/i.test(r.contributor || '');
