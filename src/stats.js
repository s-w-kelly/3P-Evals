/**
 * AI Safety Testing Tracker - Statistics
 *
 * Pure functions that derive every number on the Data tab from labsData.
 * Nothing here is hand-maintained: add models/engagements in data/labs/ and the
 * Data tab updates automatically.
 *
 * Counting units:
 * - "Engagement" = one (model, evaluator) pair. An evaluator listed under three
 *   domains for the same model counts once.
 * - "Evaluation" = one entry as listed in labsData. Each eval is filed under one
 *   domain, so an evaluator listed under three domains counts three times.
 *   Domain-level stats always count evaluations.
 * - Categories marked isEval: false in data/taxonomy.js (External Review) are
 *   left out of both, unless filterData is called with includeReviews.
 *
 * Count-based stats read `units`, which filterData sets to the pairs or the
 * records depending on the selected unit.
 */

import { labsData, testCategories, evaluators } from './data';
import { releaseInfo, FRONTIER_GAP } from './eci';

// Spelling variants / renames that should roll up to one evaluator.
// Keys are names as they may appear in labsData; values are the canonical name.
export const evaluatorAliases = {
  "US AISI": "US CAISSI (fka CAISI/AISI)",
};

export const canonicalName = (name) => evaluatorAliases[name] || name;

export const evaluatorTypes = ['private', 'public', 'other'];
export const evaluatorTypeLabels = {
  private: 'Private',
  public: 'Government',
  other: 'Individuals and unnamed',
};

export const evaluatorType = (name) => evaluators[canonicalName(name)]?.type || 'private';

const parseDate = (value) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const d = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
};

export const labIds = Object.keys(labsData);
export const labNames = Object.fromEntries(labIds.map(id => [id, labsData[id].name]));

// ---------- Flattened base data ----------

// One entry per model.
export const allModels = labIds.flatMap(labId =>
  Object.entries(labsData[labId].models).map(([model, data]) => ({
    labId,
    model,
    released: parseDate(data.released),
    ...releaseInfo(labId, model),
  }))
);

// One entry per (model, evaluator, domain) as listed in labsData.
export const allRecords = labIds.flatMap(labId =>
  Object.entries(labsData[labId].models).flatMap(([model, data]) =>
    testCategories.flatMap(cat =>
      (data[cat.id] || []).map(entry => {
        const evaluator = canonicalName(entry.evaluator);
        return {
          labId,
          model,
          released: parseDate(data.released),
          labTop: releaseInfo(labId, model).labTop,
          overallFrontier: releaseInfo(labId, model).overallFrontier,
          category: cat.id,
          evaluator,
          type: evaluatorType(evaluator),
          recurring: entry.recurring ?? null, // null = not tracked (unnamed parties)
        };
      })
    )
  )
);

// Evaluator names used in labsData but missing from the evaluators registry.
export const unregisteredEvaluators = [...new Set(
  allRecords.filter(r => !evaluators[r.evaluator]).map(r => r.evaluator)
)];

if (import.meta.env?.DEV && unregisteredEvaluators.length) {
  console.warn('Evaluators missing from the evaluators registry in data/taxonomy.js:', unregisteredEvaluators);
}

// ---------- Filtering ----------

const reviewCategories = new Set(testCategories.filter(c => c.isEval === false).map(c => c.id));

/**
 * Applies lab, evaluator-type, and model-scope filters.
 * scope: 'all' | 'labTop' (the lab's top model at release)
 *        | 'overall' (at the overall frontier at release). See eci.js.
 * includeReviews: also count categories marked isEval: false.
 * unit: 'engagements' | 'evaluations' — what count-based stats count.
 * Returns { models, records, pairs, units } where records are evaluations,
 * pairs are unique (model, evaluator) engagements with the domains each
 * covered, and units is whichever of the two the unit selects.
 */
export function filterData({ labs, types, scope = 'all', unit = 'engagements', includeReviews = false }) {
  const labSet = new Set(labs);
  const typeSet = new Set(types);
  const inScope = (m) => (
    scope === 'labTop' ? m.labTop
      : scope === 'overall' ? m.overallFrontier
        : true
  );
  const models = allModels.filter(m => labSet.has(m.labId) && inScope(m));
  const records = allRecords.filter(r => labSet.has(r.labId) && typeSet.has(r.type) && inScope(r)
    && (includeReviews || !reviewCategories.has(r.category)));

  const pairMap = new Map();
  records.forEach(r => {
    const key = `${r.labId}|${r.model}|${r.evaluator}`;
    if (!pairMap.has(key)) {
      pairMap.set(key, {
        labId: r.labId,
        model: r.model,
        released: r.released,
        evaluator: r.evaluator,
        type: r.type,
        recurring: null,
        categories: new Set(),
      });
    }
    const pair = pairMap.get(key);
    if (r.recurring !== null) pair.recurring = pair.recurring || r.recurring;
    pair.categories.add(r.category);
  });

  const pairs = [...pairMap.values()];
  return { models, records, pairs, units: unit === 'evaluations' ? records : pairs };
}

const modelKey = (labId, model) => `${labId}|${model}`;

const countBy = (items, keyFn) => {
  const out = {};
  items.forEach(item => {
    const k = keyFn(item);
    out[k] = (out[k] || 0) + 1;
  });
  return out;
};

// ---------- Summary ----------

export function summaryStats({ models, pairs, records, units }) {
  const modelsWithAny = new Set(pairs.map(p => modelKey(p.labId, p.model)));
  const namedOrgs = new Set(pairs.filter(p => p.type !== 'other').map(p => p.evaluator));
  const governmentUnits = units.filter(u => u.type === 'public').length;
  return {
    models: models.length,
    count: units.length,
    engagements: pairs.length,
    evaluations: records.length,
    namedOrgs: namedOrgs.size,
    coverage: models.length ? modelsWithAny.size / models.length : 0,
    modelsWithAny: modelsWithAny.size,
    avgPerModel: models.length ? units.length / models.length : 0,
    governmentShare: units.length ? governmentUnits / units.length : 0,
  };
}

// ---------- Lab comparison ----------

export function labStats({ models, pairs, records, units }, labs) {
  return labs.map(labId => {
    const labModels = models.filter(m => m.labId === labId);
    const labPairs = pairs.filter(p => p.labId === labId);
    const labRecords = records.filter(r => r.labId === labId);
    const labUnits = units.filter(u => u.labId === labId);
    const withAny = new Set(labPairs.map(p => p.model));
    const byEvaluator = Object.entries(countBy(labUnits, u => u.evaluator))
      .sort((a, b) => b[1] - a[1]);
    const top3 = byEvaluator.slice(0, 3).reduce((sum, [, n]) => sum + n, 0);
    return {
      labId,
      name: labNames[labId],
      models: labModels.length,
      modelsWithAny: withAny.size,
      coverage: labModels.length ? withAny.size / labModels.length : 0,
      count: labUnits.length,
      engagements: labPairs.length,
      evaluations: labRecords.length,
      evalsPerEngagement: labPairs.length ? labRecords.length / labPairs.length : 0,
      avgPerModel: labModels.length ? labUnits.length / labModels.length : 0,
      distinctEvaluators: byEvaluator.length,
      topEvaluators: byEvaluator.slice(0, 3).map(([name, n]) => ({ name, n })),
      top3Share: labUnits.length ? top3 / labUnits.length : 0,
    };
  });
}

// ---------- Lab x domain ----------

/**
 * For each lab and domain: share of the lab's models with at least one
 * third-party eval in that domain, plus the number of evaluations.
 */
export function domainMatrix({ models, records }, labs) {
  return labs.map(labId => {
    const labModelCount = models.filter(m => m.labId === labId).length;
    const cells = testCategories.map(cat => {
      const catRecords = records.filter(r => r.labId === labId && r.category === cat.id);
      const modelsCovered = new Set(catRecords.map(r => r.model)).size;
      return {
        category: cat.id,
        modelsCovered,
        entries: catRecords.length,
        share: labModelCount ? modelsCovered / labModelCount : 0,
      };
    });
    return { labId, name: labNames[labId], models: labModelCount, cells };
  });
}

// Total evaluations per domain across the selected labs (for the column footer).
export function domainTotals({ records }) {
  return testCategories.map(cat => ({
    category: cat.id,
    entries: records.filter(r => r.category === cat.id).length,
  }));
}

// ---------- Evaluators ----------

/**
 * One row per evaluator: units counted by lab, evaluations per domain,
 * number of labs served. Sorted by total, descending.
 */
export function evaluatorStats({ units, records }, labs) {
  const byName = {};
  units.forEach(p => {
    if (!byName[p.evaluator]) {
      byName[p.evaluator] = {
        name: p.evaluator,
        type: p.type,
        total: 0,
        byLab: Object.fromEntries(labs.map(id => [id, 0])),
        domains: {},
        recurring: null, // stays null if recurrence isn't tracked for this evaluator
      };
    }
    const row = byName[p.evaluator];
    row.total += 1;
    row.byLab[p.labId] += 1;
    if (p.recurring !== null) row.recurring = (row.recurring ?? 0) + (p.recurring ? 1 : 0);
  });
  records.forEach(r => {
    const row = byName[r.evaluator];
    if (row) row.domains[r.category] = (row.domains[r.category] || 0) + 1;
  });
  return Object.values(byName)
    .map(row => ({
      ...row,
      labsServed: labs.filter(id => row.byLab[id] > 0).length,
    }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}

/**
 * Which release years each evaluator has worked in, to separate recurring
 * evaluators from one-offs. Only models with a release date count.
 * Returns { years, rows }: years is every year from the first to the last
 * with data; each row has units and model names per year and the number of
 * distinct years active. Rows sorted by years active, then most recent
 * year, then total.
 */
export function evaluatorYears({ units }) {
  const byName = {};
  units.filter(u => u.released).forEach(u => {
    const year = u.released.getUTCFullYear();
    if (!byName[u.evaluator]) {
      byName[u.evaluator] = { name: u.evaluator, type: u.type, total: 0, byYear: {} };
    }
    const row = byName[u.evaluator];
    if (!row.byYear[year]) row.byYear[year] = { count: 0, models: new Set() };
    row.byYear[year].count += 1;
    row.byYear[year].models.add(u.model);
    row.total += 1;
  });
  const rows = Object.values(byName).map(row => {
    const active = Object.keys(row.byYear).map(Number).sort((a, b) => a - b);
    return {
      ...row,
      byYear: Object.fromEntries(Object.entries(row.byYear).map(([y, c]) => [
        y, { count: c.count, models: [...c.models].sort() },
      ])),
      yearsActive: active.length,
      first: active[0],
      last: active[active.length - 1],
    };
  }).sort((a, b) =>
    b.yearsActive - a.yearsActive || b.last - a.last || b.total - a.total || a.name.localeCompare(b.name)
  );
  const all = rows.flatMap(r => [r.first, r.last]);
  const years = [];
  if (all.length) {
    for (let y = Math.min(...all); y <= Math.max(...all); y += 1) years.push(y);
  }
  return { years, rows };
}

export const TOP_N = 5;

/**
 * Per release year (plus all years together): share of units performed by
 * the TOP_N most active named evaluators. Individuals and unnamed evaluators
 * count toward the total but can't be among the top, since they are
 * catch-all groups rather than organizations. share is null when there are
 * TOP_N or fewer named evaluators, where the figure would say nothing about
 * concentration.
 */
export function topEvaluatorShare({ units }) {
  const summarize = (list) => {
    const byEvaluator = Object.entries(countBy(list.filter(u => u.type !== 'other'), u => u.evaluator))
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const top = byEvaluator.slice(0, TOP_N).map(([name, n]) => ({ name, n }));
    const topCount = top.reduce((s, t) => s + t.n, 0);
    return {
      total: list.length,
      named: byEvaluator.length,
      top,
      topCount,
      share: byEvaluator.length > TOP_N && list.length ? topCount / list.length : null,
    };
  };
  const dated = units.filter(u => u.released);
  const byYear = {};
  dated.forEach(u => {
    const year = u.released.getUTCFullYear();
    if (!byYear[year]) byYear[year] = [];
    byYear[year].push(u);
  });
  return {
    years: Object.entries(byYear)
      .map(([year, list]) => ({ year: Number(year), ...summarize(list) }))
      .sort((a, b) => a.year - b.year),
    overall: summarize(units),
  };
}

// ---------- Models ----------

/**
 * One row per model with at least one unit: count by evaluator type, the
 * evaluators involved, and evaluations per domain. Sorted by total, descending.
 */
export function modelStats({ models, records, units }) {
  const byModel = {};
  models.forEach(m => {
    byModel[modelKey(m.labId, m.model)] = {
      labId: m.labId,
      model: m.model,
      released: m.released,
      total: 0,
      byType: Object.fromEntries(evaluatorTypes.map(t => [t, 0])),
      evaluators: new Set(),
      domains: {},
    };
  });
  units.forEach(u => {
    const row = byModel[modelKey(u.labId, u.model)];
    row.total += 1;
    row.byType[u.type] += 1;
    row.evaluators.add(u.evaluator);
  });
  records.forEach(r => {
    const row = byModel[modelKey(r.labId, r.model)];
    row.domains[r.category] = (row.domains[r.category] || 0) + 1;
  });
  return Object.values(byModel)
    .filter(row => row.total > 0)
    .map(row => ({ ...row, evaluators: [...row.evaluators].sort() }))
    .sort((a, b) => b.total - a.total || (b.released || 0) - (a.released || 0) || a.model.localeCompare(b.model));
}

// ---------- Government vs private ----------

export const comparedTypes = ['public', 'private'];

/**
 * Compares government and private evaluators. Per lab (and across all
 * selected labs): models evaluated by at least one evaluator of each type.
 * Per domain: models covered, evaluations, and the domain's share of that
 * type's evaluations.
 */
export function typeComparison({ models, pairs, records, units }, labs) {
  const byType = (type) => {
    const typePairs = pairs.filter(p => p.type === type);
    const typeUnits = units.filter(u => u.type === type);
    const typeRecords = records.filter(r => r.type === type);
    const modelsHit = new Set(typePairs.map(p => modelKey(p.labId, p.model)));
    const byLab = labs.map(labId => {
      const labModels = models.filter(m => m.labId === labId).length;
      const hit = models.filter(m => m.labId === labId && modelsHit.has(modelKey(labId, m.model))).length;
      return {
        labId,
        models: labModels,
        evaluated: hit,
        share: labModels ? hit / labModels : 0,
        count: typeUnits.filter(u => u.labId === labId).length,
      };
    });
    const domains = testCategories.map(cat => {
      const catRecords = typeRecords.filter(r => r.category === cat.id);
      const covered = new Set(catRecords.map(r => modelKey(r.labId, r.model))).size;
      return {
        category: cat.id,
        modelsCovered: covered,
        share: models.length ? covered / models.length : 0,
        entries: catRecords.length,
        mix: typeRecords.length ? catRecords.length / typeRecords.length : 0,
      };
    });
    return {
      type,
      evaluators: new Set(typePairs.map(p => p.evaluator)).size,
      count: typeUnits.length,
      entries: typeRecords.length,
      evaluated: modelsHit.size,
      share: models.length ? modelsHit.size / models.length : 0,
      byLab,
      domains,
    };
  };
  return Object.fromEntries(comparedTypes.map(t => [t, byType(t)]));
}

// ---------- Trends (require release dates) ----------

export function datedCoverage(models) {
  const dated = models.filter(m => m.released).length;
  return { dated, total: models.length };
}

/**
 * Cumulative count of distinct named organizations (private + government)
 * at each release date where a new one first appears.
 */
export function ecosystemGrowth({ pairs }) {
  const dated = pairs
    .filter(p => p.released && p.type !== 'other')
    .sort((a, b) => a.released - b.released);
  const seen = new Set();
  const points = [];
  dated.forEach(p => {
    if (seen.has(p.evaluator)) return;
    seen.add(p.evaluator);
    const last = points[points.length - 1];
    if (last && last.date.getTime() === p.released.getTime()) {
      last.count = seen.size;
      last.added.push(p.evaluator);
    } else {
      points.push({ date: p.released, count: seen.size, added: [p.evaluator] });
    }
  });
  return points;
}

// Unit count (evaluators or evaluations) for every dated model.
export function evaluatorsPerModel({ models, units }) {
  const counts = countBy(units, u => modelKey(u.labId, u.model));
  return models
    .filter(m => m.released)
    .map(m => ({ ...m, count: counts[modelKey(m.labId, m.model)] || 0 }))
    .sort((a, b) => a.released - b.released);
}

/**
 * Per release year: units by evaluator type, and how many were
 * recurring relationships.
 */
export function yearlyBreakdown({ units }) {
  const years = {};
  units.filter(p => p.released).forEach(p => {
    const year = p.released.getUTCFullYear();
    if (!years[year]) years[year] = { year, total: 0, recurring: 0, private: 0, public: 0, other: 0 };
    const y = years[year];
    y.total += 1;
    y[p.type] += 1;
    if (p.recurring) y.recurring += 1;
  });
  return Object.values(years).sort((a, b) => a.year - b.year);
}

/**
 * Per release year: average units (evaluators or evaluations) per model,
 * across all selected labs and for each lab. Models with no disclosed
 * evaluators count as zero. Takes the output of evaluatorsPerModel.
 */
export function yearlyEvaluatorsPerModel(perModel, labs) {
  const years = {};
  perModel.forEach(m => {
    const year = m.released.getUTCFullYear();
    if (!years[year]) {
      years[year] = {
        year, models: 0, evaluators: 0,
        byLab: Object.fromEntries(labs.map(l => [l, { models: 0, evaluators: 0 }])),
      };
    }
    const y = years[year];
    y.models += 1;
    y.evaluators += m.count;
    if (y.byLab[m.labId]) {
      y.byLab[m.labId].models += 1;
      y.byLab[m.labId].evaluators += m.count;
    }
  });
  const avg = (s) => (s.models ? s.evaluators / s.models : null);
  return Object.values(years)
    .sort((a, b) => a.year - b.year)
    .map(y => ({
      ...y,
      avg: avg(y),
      byLab: Object.fromEntries(Object.entries(y.byLab).map(([l, s]) => [l, { ...s, avg: avg(s) }])),
    }));
}

// ---------- Testing vs capability (needs an ECI score) ----------

/**
 * Groups scored releases by how far behind the best model they were at
 * release. Takes the output of evaluatorsPerModel.
 */
export function capabilityBands(perModel) {
  const scored = perModel.filter(m => m.eci !== null);
  return [
    { key: 'best', label: 'Best model at release', test: m => m.gap === 0 },
    { key: 'near', label: `Up to ${FRONTIER_GAP} points behind`, test: m => m.gap > 0 && m.gap <= FRONTIER_GAP },
    { key: 'far', label: `More than ${FRONTIER_GAP} points behind`, test: m => m.gap > FRONTIER_GAP },
  ].map(({ key, label, test }) => {
    const list = scored.filter(test);
    const tested = list.filter(m => m.count > 0).length;
    return {
      key,
      label,
      releases: list.length,
      tested,
      share: list.length ? tested / list.length : null,
      avg: list.length ? list.reduce((sum, m) => sum + m.count, 0) / list.length : null,
    };
  });
}
