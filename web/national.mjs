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

export const regions = {
  ALL:'All Canada', AB:'Alberta (AB)', BC:'British Columbia (BC)', MB:'Manitoba (MB)',
  NB:'New Brunswick (NB)', NL:'Newfoundland and Labrador (NL)', NT:'Northwest Territories (NT)',
  NS:'Nova Scotia (NS)', NU:'Nunavut (NU)', ON:'Ontario (ON)', PE:'Prince Edward Island (PE)',
  QC:'Quebec (QC)', SK:'Saskatchewan (SK)', YT:'Yukon (YT)',
  UNKNOWN:'No province supplied', NA:'Coded NA'
};

// Cross-check the file list against independent counts in this same snapshot.
// Never present a partial download as a complete national search.
export function filesFor(raw, province, version) {
  const match = r => r.version===version && (province==='ALL' || r.province===province);
  const expected = new Map();
  for (const r of raw.aggregates.filter(match)) {
    expected.set(r.province,(expected.get(r.province)||0)+r.rows);
  }
  const files = raw.source_shards.filter(match);
  for (const f of files) {
    if (expected.get(f.province)!==f.count || !expected.delete(f.province)) throw Error('Inconsistent regional index');
  }
  if (!files.length || expected.size) throw Error('Missing regional data');
  return files;
}
