/**
 * AI Safety Testing Tracker - Epoch Capabilities Index (ECI)
 *
 * Works out, for every release, its ECI score, whether it was the lab's top
 * model, and whether it was at the overall frontier when it came out.
 *
 * TO UPDATE: replace data/eci_scores.csv with a new export from
 * https://epoch.ai/eci and change ECI_DATE. Everything else recalculates.
 *
 * Each release lists its Epoch model names in `eciModels` (data/labs/). If it
 * lists several, the highest-scoring one is used. Releases with no ECI score
 * can set `labTop: true` and `overallFrontier: true` by hand.
 *
 * Source: Epoch AI, Epoch Capabilities Index, CC BY 4.0.
 */
import csv from './data/eci_scores.csv?raw';
import { labsData } from './data';

// Date the CSV was exported.
export const ECI_DATE = '2026-12-21';

// "Overall frontier" = within this many ECI points of the best model from any
// lab at the time of release.
export const FRONTIER_GAP = 5;

// How each lab is named in Epoch's Organization column.
const epochOrg = {
  anthropic: 'Anthropic',
  openai: 'OpenAI',
  google: 'Google',
  meta: 'Meta AI',
  xai: 'xAI',
};

const parseLine = (line) => [...line.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)]
  .map(m => (m[2] !== undefined ? m[2] : m[1]));

const [header, ...lines] = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
const columns = parseLine(header);
const scores = lines.map(line => {
  const row = parseLine(line);
  const get = (name) => row[columns.indexOf(name)];
  return {
    name: get('Model'),
    eci: Number(get('eci')),
    low: get('eci_ci_low') ? Number(get('eci_ci_low')) : null,
    high: get('eci_ci_high') ? Number(get('eci_ci_high')) : null,
    date: get('date'),
    org: get('Organization') || '',
  };
});
const byName = Object.fromEntries(scores.map(s => [s.name, s]));

const best = (list) => list.reduce((a, b) => (!a || b.eci > a.eci ? b : a), null);

function classify(labId, data) {
  const names = data.eciModels || [];
  const missing = names.filter(n => !byName[n]);
  if (missing.length && import.meta.env?.DEV) {
    console.warn('Not found in data/eci_scores.csv:', missing);
  }
  const top = best(names.map(n => byName[n]).filter(Boolean));
  if (!top) {
    return { eci: null, gap: null, labTop: data.labTop === true, overallFrontier: data.overallFrontier === true };
  }
  const others = scores.filter(s => !names.includes(s.name));
  const labBest = best(others.filter(s => s.org.includes(epochOrg[labId]) && s.date < top.date));
  const allBest = best(others.filter(s => s.date <= top.date));
  const gap = allBest ? Math.max(0, allBest.eci - top.eci) : 0;
  return {
    eci: top.eci,
    eciLow: top.low,
    eciHigh: top.high,
    eciModel: top.name,
    gap,
    labTop: data.labTop ?? (!labBest || top.eci > labBest.eci),
    overallFrontier: data.overallFrontier ?? gap <= FRONTIER_GAP,
  };
}

const info = Object.fromEntries(Object.entries(labsData).map(([labId, lab]) => [
  labId,
  Object.fromEntries(Object.entries(lab.models).map(([model, data]) => [model, classify(labId, data)])),
]));

/** { eci, eciLow, eciHigh, eciModel, gap, labTop, overallFrontier } for one release. */
export const releaseInfo = (labId, model) => info[labId][model];
