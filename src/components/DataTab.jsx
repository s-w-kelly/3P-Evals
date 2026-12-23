import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { testCategories } from '../data';
import {
  labIds,
  labNames,
  evaluatorTypes,
  evaluatorTypeLabels,
  filterData,
  summaryStats,
  labStats,
  modelStats,
  domainMatrix,
  evaluatorStats,
  evaluatorYears,
  datedCoverage,
  ecosystemGrowth,
  evaluatorsPerModel,
  yearlyEvaluatorsPerModel,
  yearlyBreakdown,
  comparedTypes,
  typeComparison,
  topEvaluatorShare,
  TOP_N,
  capabilityBands,
} from '../stats';
import { ECI_DATE, FRONTIER_GAP } from '../eci';
import './DataTab.css';

// Color follows the lab (its brand color, else its position in labsData), never its rank or filter state.
const labColor = (labId) => `var(--lab-${labId}, var(--lab-${(labIds.indexOf(labId) % 8) + 1}))`;
const typeColor = (type) => `var(--type-${type})`;

const categoryName = Object.fromEntries(testCategories.map(c => [c.id, c.name]));

// Categories counted as evaluations, with their position in testCategories.
const evalCategories = testCategories
  .map((cat, i) => ({ cat, i }))
  .filter(({ cat }) => cat.isEval !== false);
const reviewNote = 'External Review entries are shown here but aren’t counted as evaluations or engagements anywhere else on this tab.';

const pct = (v) => `${Math.round(v * 100)}%`;
const fmt1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const fmtDate = (d) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

// ---------- Shared pieces ----------

// Callback ref so the observer follows the element even when a chart swaps
// between its empty state and its plot.
function useElementWidth() {
  const [width, setWidth] = useState(0);
  const observer = useRef(null);
  const ref = useCallback((node) => {
    if (observer.current) observer.current.disconnect();
    observer.current = null;
    if (node) {
      observer.current = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
      observer.current.observe(node);
    }
  }, []);
  return [ref, width];
}

// Same chevron as the dashboard's; styled by .stt-chevron in SafetyTestingTracker.css.
const Chevron = ({ size = 10 }) => (
  <svg className="stt-chevron" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const Swatch = ({ color, square }) => (
  <span className={`dt-swatch${square ? ' dt-swatch-sq' : ''}`} style={{ background: color }} />
);

const Legend = ({ items, square }) => (
  <div className="dt-legend">
    {items.map(item => (
      <span key={item.key} className="dt-legend-item">
        <Swatch color={item.color} square={square} />
        {item.label}
      </span>
    ))}
  </div>
);

function DataTable({ columns, rows, footer }) {
  return (
    <div className="dt-scroll">
      <table className="dt-table">
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} className={col.num ? 'num' : ''}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {columns.map(col => (
                <td key={col.key} className={col.num ? 'num' : ''}>{row[col.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer && (
          <tfoot>
            <tr>
              {columns.map(col => (
                <td key={col.key} className={col.num ? 'num' : ''}>{footer[col.key]}</td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

/**
 * Card wrapper with a Chart / Table toggle so every chart's numbers are
 * available without relying on color or hover.
 */
function ChartCard({ title, subtitle, controls, table, children }) {
  const [view, setView] = useState('chart');
  return (
    <div className="dt-card">
      <div className="dt-card-head">
        <div>
          <div className="dt-card-title">{title}</div>
          {subtitle && <div className="dt-card-sub">{subtitle}</div>}
        </div>
        <div className="dt-card-controls">
          {view === 'chart' && controls}
          {table && (
            <div className="dt-seg" role="group" aria-label="View">
              <button aria-pressed={view === 'chart'} onClick={() => setView('chart')}>Chart</button>
              <button aria-pressed={view === 'table'} onClick={() => setView('table')}>Table</button>
            </div>
          )}
        </div>
      </div>
      {view === 'chart' ? children : <DataTable {...table} />}
    </div>
  );
}

function Tooltip({ tip }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ left: 0, top: 0 });
  useEffect(() => {
    if (!tip || !ref.current) return;
    const { width, height } = ref.current.getBoundingClientRect();
    let left = tip.x + 14;
    let top = tip.y + 14;
    if (left + width > window.innerWidth - 8) left = tip.x - width - 14;
    if (top + height > window.innerHeight - 8) top = tip.y - height - 14;
    setPos({ left: Math.max(8, left), top: Math.max(8, top) });
  }, [tip]);
  if (!tip) return null;
  return (
    <div ref={ref} className="dt-tooltip" style={pos} role="tooltip">
      <strong>{tip.title}</strong>
      {tip.lines.map((line, i) => (
        <div key={i} className="dt-tooltip-row">
          {line.color && <Swatch color={line.color} />}
          <span>{line.label}</span>
          {line.value !== undefined && <span>{line.value}</span>}
        </div>
      ))}
    </div>
  );
}

// ---------- Bar charts ----------

/** Single-series horizontal bars, one row per lab. */
function LabBars({ rows, format, max, onTip, labelWidth = 120 }) {
  const top = max ?? Math.max(...rows.map(r => r.value), 0);
  return (
    <div className="dt-bars" style={{ '--label-w': `${labelWidth}px` }}>
      {rows.map(row => (
        <div
          key={row.key}
          className="dt-bar-row"
          onMouseMove={(e) => onTip(e, row.tipTitle || row.label, row.tipLines || [{ label: format(row.value) }])}
          onMouseLeave={() => onTip(null)}
        >
          <span className="dt-bar-label" title={row.label}>{row.label}</span>
          <span className="dt-bar-track">
            <span className="dt-bar-fill" style={{ width: top ? `calc((100% - 48px) * ${row.value / top})` : 0 }}>
              {row.value > 0 && <span className="dt-bar-seg" style={{ flex: 1, background: row.color }} />}
            </span>
            <span className="dt-bar-value">{format(row.value)}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Horizontal stacked bars.
 * rows: [{ key, label, total, parts: { [seriesKey]: number }, tipLines }]
 */
function StackedBars({ rows, series, onTip, labelWidth = 170 }) {
  const top = Math.max(...rows.map(r => r.total), 0);
  return (
    <div className="dt-bars" style={{ '--label-w': `${labelWidth}px` }}>
      {rows.map(row => (
        <div
          key={row.key}
          className="dt-bar-row"
          onMouseMove={(e) => onTip(e, row.label, row.tipLines)}
          onMouseLeave={() => onTip(null)}
        >
          <span className="dt-bar-label" title={row.label}>{row.label}</span>
          <span className="dt-bar-track">
            <span className="dt-bar-fill" style={{ width: `calc((100% - 32px) * ${row.total / top})` }}>
              {series.filter(s => row.parts[s.key] > 0).map(s => (
                <span key={s.key} className="dt-bar-seg" style={{ flex: row.parts[s.key], background: s.color }} />
              ))}
            </span>
            <span className="dt-bar-value">{row.total}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Grouped horizontal bars: one group per row, one thin bar per series.
 * rows: [{ key, label, values: { [seriesKey]: number }, tipLines }]
 */
function PairedBars({ rows, series, format, max, onTip, labelWidth = 120 }) {
  const top = max ?? Math.max(...rows.flatMap(r => series.map(s => r.values[s.key])), 0);
  return (
    <div className="dt-bars" style={{ '--label-w': `${labelWidth}px` }}>
      {rows.map(row => (
        <div
          key={row.key}
          className={`dt-bar-row dt-pair-row${row.emphasis ? ' dt-pair-total' : ''}`}
          onMouseMove={(e) => onTip(e, row.label, row.tipLines)}
          onMouseLeave={() => onTip(null)}
        >
          <span className="dt-bar-label" title={row.label}>{row.label}</span>
          <span className="dt-pair-tracks">
            {series.map(ser => {
              const v = row.values[ser.key];
              return (
                <span key={ser.key} className="dt-bar-track">
                  <span className="dt-bar-fill" style={{ width: top ? `calc((100% - 48px) * ${v / top})` : 0 }}>
                    {v > 0 && <span className="dt-bar-seg" style={{ flex: 1, background: ser.color }} />}
                  </span>
                  <span className="dt-bar-value">{format(v)}</span>
                </span>
              );
            })}
          </span>
        </div>
      ))}
    </div>
  );
}

// ---------- Heatmap ----------

function DomainHeatmap({ matrix, metric, onTip }) {
  const maxEntries = Math.max(1, ...matrix.flatMap(r => r.cells.map(c => c.entries)));
  const intensity = (cell) => (metric === 'share' ? cell.share : cell.entries / maxEntries);

  return (
    <>
      <div className="dt-scroll">
        <div
          className="dt-heatmap"
          style={{ gridTemplateColumns: `150px repeat(${testCategories.length}, minmax(64px, 1fr))` }}
        >
          <div />
          {testCategories.map(cat => (
            <div key={cat.id} className="dt-hm-head" title={cat.description}>{cat.name}</div>
          ))}
          {matrix.map(row => (
            <React.Fragment key={row.labId}>
              <div className="dt-hm-rowlabel">
                <Swatch color={labColor(row.labId)} />
                <span>{row.name} <small>({row.models})</small></span>
              </div>
              {row.cells.map(cell => {
                const v = intensity(cell);
                const mix = cell.entries === 0 ? 0 : 8 + Math.round(v * 92);
                return (
                  <div
                    key={cell.category}
                    className="dt-hm-cell"
                    style={{
                      background: mix === 0
                        ? 'var(--bg-tertiary)'
                        : `color-mix(in oklab, var(--viz-seq) ${mix}%, var(--viz-surface))`,
                      color: mix > 55 ? '#ffffff' : 'var(--text-secondary)',
                    }}
                    onMouseMove={(e) => onTip(e, `${row.name} · ${categoryName[cell.category]}`, [
                      { label: 'Releases with a 3P eval', value: `${cell.modelsCovered} of ${row.models} (${pct(cell.share)})` },
                      { label: 'Evaluations', value: cell.entries },
                    ])}
                    onMouseLeave={() => onTip(null)}
                  >
                    {cell.entries === 0 ? '–' : metric === 'share' ? pct(cell.share) : cell.entries}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
      <div className="dt-hm-scale">
        <span>{metric === 'share' ? '0%' : '1'}</span>
        <span className="dt-hm-scale-bar" />
        <span>{metric === 'share' ? '100%' : maxEntries}</span>
        <span style={{ marginLeft: 12 }}>– = no engagement disclosed</span>
      </div>
    </>
  );
}

// ---------- Evaluator x lab matrix ----------

function EvaluatorMatrix({ rows, labs, countLabel, onTip }) {
  const maxCell = Math.max(1, ...rows.flatMap(r => labs.map(id => r.byLab[id])));
  const size = (n) => (n === 0 ? 0 : 8 + Math.round(Math.sqrt(n / maxCell) * 16));
  return (
    <div className="dt-scroll">
      <div
        className="dt-matrix"
        style={{ gridTemplateColumns: `190px repeat(${labs.length}, minmax(72px, 1fr)) 80px` }}
      >
        <div className="dt-mx-head" />
        {labs.map(id => <div key={id} className="dt-mx-head">{labNames[id]}</div>)}
        <div className="dt-mx-head">Labs served</div>
        {rows.map(row => (
          <div key={row.name} className="dt-mx-row">
            <div className="dt-mx-name">
              <Swatch color={typeColor(row.type)} square />
              {row.name}
            </div>
            {labs.map(id => {
              const n = row.byLab[id];
              return (
                <div
                  key={id}
                  className="dt-mx-cell"
                  onMouseMove={(e) => n > 0 && onTip(e, `${row.name} × ${labNames[id]}`, [
                    { color: labColor(id), label: countLabel, value: n },
                  ])}
                  onMouseLeave={() => onTip(null)}
                >
                  {n > 0 && (
                    <span className="dt-mx-dot" style={{ width: size(n), height: size(n), background: labColor(id) }} />
                  )}
                </div>
              );
            })}
            <div className="dt-mx-num">{row.labsServed}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Evaluator x domain matrix ----------

function EvaluatorDomainMatrix({ rows, onTip }) {
  const maxCell = Math.max(1, ...rows.flatMap(r => Object.values(r.domains)));
  const size = (n) => (n === 0 ? 0 : 8 + Math.round(Math.sqrt(n / maxCell) * 16));
  return (
    <div className="dt-scroll">
      <div
        className="dt-matrix"
        style={{ gridTemplateColumns: `190px repeat(${testCategories.length}, minmax(64px, 1fr)) 72px`, minWidth: 820 }}
      >
        <div className="dt-mx-head" />
        {testCategories.map(cat => (
          <div key={cat.id} className="dt-mx-head" title={cat.description}>{cat.name}</div>
        ))}
        <div className="dt-mx-head">Domains</div>
        {rows.map(row => (
          <div key={row.name} className="dt-mx-row">
            <div className="dt-mx-name">
              <Swatch color={typeColor(row.type)} square />
              {row.name}
            </div>
            {testCategories.map(cat => {
              const n = row.domains[cat.id] || 0;
              return (
                <div
                  key={cat.id}
                  className="dt-mx-cell"
                  onMouseMove={(e) => n > 0 && onTip(e, `${row.name} · ${cat.name}`, [
                    { color: typeColor(row.type), label: 'Evaluations in this domain', value: n },
                  ])}
                  onMouseLeave={() => onTip(null)}
                >
                  {n > 0 && (
                    <span className="dt-mx-dot" style={{ width: size(n), height: size(n), background: typeColor(row.type) }} />
                  )}
                </div>
              );
            })}
            <div className="dt-mx-num">{row.domainCount}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Evaluator x year matrix ----------

function EvaluatorYearMatrix({ years, rows, countLabel, onTip }) {
  const maxCell = Math.max(1, ...rows.flatMap(r => Object.values(r.byYear).map(c => c.count)));
  return (
    <>
      <div className="dt-scroll">
        <div
          className="dt-heatmap dt-yr-grid"
          style={{ gridTemplateColumns: `190px repeat(${years.length}, minmax(56px, 1fr)) 80px` }}
        >
          <div />
          {years.map(y => <div key={y} className="dt-hm-head">{y}</div>)}
          <div className="dt-hm-head">Years active</div>
          {rows.map(row => (
            <React.Fragment key={row.name}>
              <div className="dt-mx-name">
                <Swatch color={typeColor(row.type)} square />
                {row.name}
              </div>
              {years.map(y => {
                const cell = row.byYear[y];
                // Square-root scale so one very large cell doesn't wash out the rest.
                const mix = cell ? 12 + Math.round(Math.sqrt(cell.count / maxCell) * 88) : 0;
                return (
                  <div
                    key={y}
                    className="dt-hm-cell dt-yr-cell"
                    style={{
                      background: cell
                        ? `color-mix(in oklab, var(--viz-seq) ${mix}%, var(--viz-surface))`
                        : 'var(--bg-tertiary)',
                      color: mix > 55 ? '#ffffff' : 'var(--text-secondary)',
                    }}
                    onMouseMove={(e) => cell && onTip(e, `${row.name} · ${y}`, [
                      { color: typeColor(row.type), label: countLabel, value: cell.count },
                      { label: `Releases: ${cell.models.join(', ')}` },
                    ])}
                    onMouseLeave={() => onTip(null)}
                  >
                    {cell ? cell.count : ''}
                  </div>
                );
              })}
              <div className="dt-mx-num">{row.yearsActive}</div>
            </React.Fragment>
          ))}
          <div className="dt-mx-name dt-yr-total">Active evaluators</div>
          {years.map(y => {
            const active = rows.filter(r => r.byYear[y]);
            return (
              <div key={y} className="dt-mx-num dt-yr-total"
                onMouseMove={(e) => onTip(e, `${y} · ${active.length} active evaluator${active.length === 1 ? '' : 's'}`,
                  evaluatorTypes
                    .map(t => ({ t, n: active.filter(r => r.type === t).length }))
                    .filter(({ n }) => n > 0)
                    .map(({ t, n }) => ({ color: typeColor(t), label: evaluatorTypeLabels[t], value: n })))}
                onMouseLeave={() => onTip(null)}
              >
                {active.length}
              </div>
            );
          })}
          <div className="dt-yr-total" />
        </div>
      </div>
      <div className="dt-hm-scale">
        <span>1</span>
        <span className="dt-hm-scale-bar" />
        <span>{maxCell}</span>
        <span style={{ marginLeft: 12 }}>Blank = no {countLabel.toLowerCase()} that year</span>
      </div>
    </>
  );
}

// ---------- Time-series charts (need release dates) ----------

const yearTicks = (min, max) => {
  const ticks = [];
  for (let y = min.getUTCFullYear(); y <= max.getUTCFullYear() + 1; y += 1) {
    const t = Date.UTC(y, 0, 1);
    if (t >= min.getTime() && t <= max.getTime()) ticks.push({ t, label: String(y) });
  }
  return ticks;
};

const niceMax = (v) => {
  if (v <= 5) return Math.max(1, Math.ceil(v));
  const step = v <= 20 ? 5 : 10;
  return Math.ceil(v / step) * step;
};

const valueTicks = (max) => {
  const step = max <= 5 ? 1 : max <= 20 ? 5 : 10;
  const ticks = [];
  for (let v = 0; v <= max; v += step) ticks.push(v);
  return ticks;
};

function TimeAxes({ x, y, width, height, pad, xTicks, yTicks }) {
  return (
    <>
      {yTicks.map(v => (
        <g key={v}>
          <line className={v === 0 ? 'dt-baseline' : 'dt-gridline'} x1={pad.l} x2={width - pad.r} y1={y(v)} y2={y(v)} />
          <text x={pad.l - 8} y={y(v)} dy="0.32em" textAnchor="end">{v}</text>
        </g>
      ))}
      {xTicks.map(tick => (
        <g key={tick.t}>
          {/* Dashed line at Jan 1 marks the boundary between years */}
          <line className="dt-yearline" x1={x(tick.t)} x2={x(tick.t)} y1={pad.t} y2={height - pad.b} />
          <text x={x(tick.t)} y={height - pad.b + 16} textAnchor="middle">{tick.label}</text>
        </g>
      ))}
    </>
  );
}

/** Step line: cumulative distinct named organizations. */
function GrowthChart({ points, onTip }) {
  const [ref, width] = useElementWidth();
  const height = 240;
  // Top padding leaves room for the end-of-line count label when it reaches the top gridline.
  const pad = { l: 36, r: 16, t: 28, b: 28 };
  if (points.length === 0) return <div ref={ref} className="dt-empty">No dated engagements yet.</div>;

  const t0 = points[0].date.getTime();
  const t1 = Math.max(points[points.length - 1].date.getTime(), Date.now());
  const yMax = niceMax(points[points.length - 1].count);
  const x = (t) => pad.l + ((t - t0) / Math.max(1, t1 - t0)) * (width - pad.l - pad.r);
  const y = (v) => height - pad.b - (v / yMax) * (height - pad.t - pad.b);

  let d = `M${x(points[0].date.getTime())},${y(points[0].count)}`;
  points.slice(1).forEach(p => {
    d += `H${x(p.date.getTime())}V${y(p.count)}`;
  });
  d += `H${x(t1)}`;

  return (
    <div ref={ref}>
      {width > 0 && (
        <svg className="dt-svg" width={width} height={height} role="img" aria-label="Cumulative number of named evaluator organizations over time">
          <TimeAxes x={x} y={y} width={width} height={height} pad={pad}
            xTicks={yearTicks(new Date(t0), new Date(t1))} yTicks={valueTicks(yMax)} />
          <path d={d} fill="none" stroke="var(--viz-seq)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {points.map(p => (
            <g key={p.date.getTime()}
              onMouseMove={(e) => onTip(e, `${fmtDate(p.date)} · ${p.count} total`, p.added.map(name => ({ label: `+ ${name}` })))}
              onMouseLeave={() => onTip(null)}
            >
              <circle className="dt-hit" cx={x(p.date.getTime())} cy={y(p.count)} r="10" />
              <circle className="dt-dot" cx={x(p.date.getTime())} cy={y(p.count)} r="4" fill="var(--viz-seq)" />
            </g>
          ))}
          <text x={x(points[points.length - 1].date.getTime())} y={y(points[points.length - 1].count) - 10}
            textAnchor="end" style={{ fill: 'var(--text-secondary)', fontWeight: 600 }}>
            {points[points.length - 1].count}
          </text>
        </svg>
      )}
    </div>
  );
}

/**
 * Least-squares line through (time, count) points, spanning the points' date range
 * and clipped to [0, yMax]. Returns null with fewer than two distinct dates.
 */
const trendSegment = (points, yMax) => {
  const ts = points.map(p => p.released.getTime());
  const n = ts.length;
  if (n < 2) return null;
  const tMean = ts.reduce((s, t) => s + t, 0) / n;
  const vMean = points.reduce((s, p) => s + p.count, 0) / n;
  let sxx = 0;
  let sxy = 0;
  points.forEach((p, i) => {
    sxx += (ts[i] - tMean) ** 2;
    sxy += (ts[i] - tMean) * (p.count - vMean);
  });
  if (sxx === 0) return null;
  const slope = sxy / sxx;
  const at = (t) => vMean + slope * (t - tMean);
  let a = Math.min(...ts);
  let b = Math.max(...ts);
  // Shrink the span to where the line stays inside the plot's value range.
  [0, yMax].forEach(bound => {
    if (slope === 0) return;
    const tb = tMean + (bound - vMean) / slope;
    const outsideAtA = bound === 0 ? at(a) < 0 : at(a) > yMax;
    const outsideAtB = bound === 0 ? at(b) < 0 : at(b) > yMax;
    if (outsideAtA) a = Math.max(a, tb);
    if (outsideAtB) b = Math.min(b, tb);
  });
  if (a >= b) return null;
  return { t0: a, v0: at(a), t1: b, v1: at(b), slope };
};

const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

/** Small multiples: evaluators per model over time, one panel per lab. */
function PerModelPanels({ data, labs, countLabel, onTip }) {
  const [ref, width] = useElementWidth();
  if (data.length === 0) return <div ref={ref} className="dt-empty">No dated releases yet.</div>;

  const t0 = data[0].released.getTime();
  const t1 = data[data.length - 1].released.getTime();
  const yMax = niceMax(Math.max(...data.map(d => d.count)));
  const cols = width > 900 ? 3 : width > 560 ? 2 : 1;
  const gap = 16;
  const panelW = Math.max(0, (width - gap * (cols - 1)) / cols);
  const height = 150;
  const pad = { l: 28, r: 10, t: 10, b: 24 };
  const x = (t) => pad.l + ((t - t0) / Math.max(1, t1 - t0)) * (panelW - pad.l - pad.r);
  const y = (v) => height - pad.b - (v / yMax) * (height - pad.t - pad.b);

  return (
    <div ref={ref} style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap }}>
      {width > 0 && labs.map(labId => {
        const points = data.filter(d => d.labId === labId);
        return (
          <div key={labId}>
            <div className="dt-mini-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Swatch color={labColor(labId)} />{labNames[labId]}
            </div>
            <svg className="dt-svg" width={panelW} height={height} role="img"
              aria-label={`${countLabel} per ${labNames[labId]} releases over time`}>
              <TimeAxes x={x} y={y} width={panelW} height={height} pad={pad}
                xTicks={yearTicks(new Date(t0), new Date(t1))} yTicks={valueTicks(yMax)} />
              {points.length === 0 && (
                <text x={panelW / 2} y={height / 2} textAnchor="middle">No dated releases</text>
              )}
              {/* Linear trend across every plotted model for this lab. */}
              {(() => {
                const trend = trendSegment(points, yMax);
                if (!trend) return null;
                const perYear = trend.slope * MS_PER_YEAR;
                return (
                  <g onMouseMove={(e) => onTip(e, `${labNames[labId]} trend`, [
                    { label: `${perYear >= 0 ? '+' : '−'}${fmt1(Math.abs(perYear))} ${countLabel.toLowerCase()} per release per year` },
                  ])}
                    onMouseLeave={() => onTip(null)}
                  >
                    <line className="dt-hit" x1={x(trend.t0)} y1={y(trend.v0)} x2={x(trend.t1)} y2={y(trend.v1)} stroke="transparent" strokeWidth="10" />
                    <line className="dt-trendline" x1={x(trend.t0)} y1={y(trend.v0)} x2={x(trend.t1)} y2={y(trend.v1)}
                      stroke={labColor(labId)} />
                  </g>
                );
              })()}
              {/* Connect the lab's top models so their trend reads apart from the rest. */}
              {(() => {
                const topModels = points.filter(p => p.labTop);
                if (topModels.length < 2) return null;
                const d = topModels.map((p, i) => `${i ? 'L' : 'M'}${x(p.released.getTime())},${y(p.count)}`).join('');
                return <path d={d} fill="none" stroke={labColor(labId)} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />;
              })()}
              {points.map(p => (
                <g key={p.model}
                  onMouseMove={(e) => onTip(e, p.model, [
                    { label: `${fmtDate(p.released)}${p.labTop ? ' · lab’s top model' : ''}${p.overallFrontier ? ' · overall frontier' : ''}` },
                    ...(p.eci !== null ? [{ label: `ECI (${p.eciModel})`, value: `${fmt1(p.eci)}${p.gap > 0 ? `, ${fmt1(p.gap)} behind best` : ', best at release'}` }] : []),
                    { color: labColor(labId), label: countLabel, value: p.count },
                  ])}
                  onMouseLeave={() => onTip(null)}
                >
                  <circle className="dt-hit" cx={x(p.released.getTime())} cy={y(p.count)} r="10" />
                  {!p.labTop ? (
                    <circle cx={x(p.released.getTime())} cy={y(p.count)} r="3.5"
                      fill="var(--viz-surface)" stroke={labColor(labId)} strokeWidth="1.5" />
                  ) : (
                    <circle className="dt-dot" cx={x(p.released.getTime())} cy={y(p.count)} r="4" fill={labColor(labId)} />
                  )}
                </g>
              ))}
            </svg>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Vertical columns per year. `series` stacks; a single series draws plain columns.
 * With `grouped`, series sit side by side instead (for values that don't sum, like averages);
 * a null value leaves its slot empty.
 */
function YearColumns({ years, series, valueOf, format, yMaxOverride, grouped, onTip, tipLines }) {
  const [ref, width] = useElementWidth();
  const height = 220;
  const pad = { l: 36, r: 12, t: 20, b: 28 };
  if (years.length === 0) return <div ref={ref} className="dt-empty">No dated engagements yet.</div>;

  const totals = years.map(yr => series.reduce((s, ser) => s + (valueOf(yr, ser.key) ?? 0), 0));
  const peaks = grouped
    ? years.map(yr => Math.max(0, ...series.map(ser => valueOf(yr, ser.key) ?? 0)))
    : totals;
  const yMax = yMaxOverride ?? niceMax(Math.max(...peaks));
  const band = (width - pad.l - pad.r) / years.length;
  const barW = grouped
    ? Math.min(18, (band * 0.8 - 2 * (series.length - 1)) / series.length)
    : Math.min(24, band * 0.6);
  const y = (v) => height - pad.b - (v / yMax) * (height - pad.t - pad.b);
  const ticks = yMaxOverride === 1 ? [0, 0.25, 0.5, 0.75, 1] : valueTicks(yMax);

  return (
    <div ref={ref}>
      {width > 0 && (
        <svg className="dt-svg" width={width} height={height} role="img">
          {ticks.map(v => (
            <g key={v}>
              <line className={v === 0 ? 'dt-baseline' : 'dt-gridline'} x1={pad.l} x2={width - pad.r} y1={y(v)} y2={y(v)} />
              <text x={pad.l - 8} y={y(v)} dy="0.32em" textAnchor="end">{format(v)}</text>
            </g>
          ))}
          {years.map((yr, i) => {
            const cx = pad.l + band * i + band / 2;
            if (grouped) {
              const groupW = series.length * barW + 2 * (series.length - 1);
              return (
                <g key={yr.year}
                  onMouseMove={(e) => onTip(e, String(yr.year), tipLines(yr))}
                  onMouseLeave={() => onTip(null)}
                >
                  <rect className="dt-hit" x={cx - band / 2} y={pad.t} width={band} height={height - pad.t - pad.b} />
                  {series.map((ser, si) => {
                    const v = valueOf(yr, ser.key);
                    if (v === null || v === undefined || v <= 0) return null;
                    const x0 = cx - groupW / 2 + si * (barW + 2);
                    const yTop = y(v);
                    const h = Math.max(0, y(0) - yTop);
                    const r = Math.min(3, h, barW / 2);
                    const path = `M${x0},${yTop + h}V${yTop + r}Q${x0},${yTop} ${x0 + r},${yTop}H${x0 + barW - r}Q${x0 + barW},${yTop} ${x0 + barW},${yTop + r}V${yTop + h}Z`;
                    return <path key={ser.key} d={path} fill={ser.color} />;
                  })}
                  <text x={cx} y={height - pad.b + 16} textAnchor="middle">{yr.year}</text>
                  {series.length === 1 && (
                    <text x={cx} y={y(peaks[i]) - 6} textAnchor="middle" style={{ fill: 'var(--text-secondary)' }}>
                      {valueOf(yr, series[0].key) == null ? 'n/a' : format(peaks[i])}
                    </text>
                  )}
                </g>
              );
            }
            let acc = 0;
            const segs = series.map(ser => {
              const v = valueOf(yr, ser.key);
              const top = y(acc + v);
              const bottom = y(acc);
              acc += v;
              return { ...ser, v, top, bottom };
            }).filter(s => s.v > 0);
            return (
              <g key={yr.year}
                onMouseMove={(e) => onTip(e, String(yr.year), tipLines(yr))}
                onMouseLeave={() => onTip(null)}
              >
                <rect className="dt-hit" x={cx - band / 2} y={pad.t} width={band} height={height - pad.t - pad.b} />
                {segs.map((s, si) => {
                  const isTop = si === segs.length - 1;
                  // 2px surface gap between stacked segments.
                  const h = Math.max(0, s.bottom - s.top - (si > 0 ? 2 : 0));
                  const r = isTop ? Math.min(4, h) : 0;
                  const x0 = cx - barW / 2;
                  const yTop = s.top;
                  const path = `M${x0},${yTop + h}V${yTop + r}Q${x0},${yTop} ${x0 + r},${yTop}H${x0 + barW - r}Q${x0 + barW},${yTop} ${x0 + barW},${yTop + r}V${yTop + h}Z`;
                  return <path key={s.key} d={path} fill={s.color} />;
                })}
                <text x={cx} y={height - pad.b + 16} textAnchor="middle">{yr.year}</text>
                <text x={cx} y={y(totals[i]) - 6} textAnchor="middle" style={{ fill: 'var(--text-secondary)' }}>
                  {format(totals[i])}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

// ---------- Testing vs capability ----------

/**
 * Scatter: gap to the best model at release (x) against evaluators or
 * evaluations (y). Dots that would land on top of each other are nudged sideways.
 */
function CapabilityScatter({ data, countLabel, onTip }) {
  const [ref, width] = useElementWidth();
  if (data.length === 0) return <div ref={ref} className="dt-empty">No releases with an ECI score match the current filters.</div>;

  const height = 320;
  const pad = { l: 44, r: 16, t: 24, b: 44 };
  const xMax = Math.max(10, Math.ceil(Math.max(...data.map(d => d.gap)) / 5) * 5);
  const yMax = niceMax(Math.max(...data.map(d => d.count)));
  // Inset so dots at zero clear the axis.
  const x = (v) => pad.l + 12 + (v / xMax) * (width - pad.l - pad.r - 12);
  const y = (v) => height - pad.b - (v / yMax) * (height - pad.t - pad.b);
  const xTicks = [];
  for (let v = 0; v <= xMax; v += 5) xTicks.push(v);

  const placed = [];
  [...data].sort((a, b) => a.gap - b.gap).forEach(d => {
    let cx = x(d.gap);
    while (placed.some(p => p.d.count === d.count && Math.abs(p.cx - cx) < 9)) cx += 3;
    placed.push({ d, cx });
  });

  return (
    <div ref={ref}>
      {width > 0 && (
        <svg className="dt-svg" width={width} height={height} role="img"
          aria-label={`${countLabel} per release against distance behind the best model at release`}>
          {valueTicks(yMax).map(v => (
            <g key={v}>
              <line className={v === 0 ? 'dt-baseline' : 'dt-gridline'} x1={pad.l} x2={width - pad.r} y1={y(v)} y2={y(v)} />
              <text x={pad.l - 8} y={y(v)} dy="0.32em" textAnchor="end">{v}</text>
            </g>
          ))}
          {xTicks.map(v => (
            <text key={v} x={x(v)} y={height - pad.b + 18} textAnchor="middle">{v}</text>
          ))}
          <text x={(pad.l + width - pad.r) / 2} y={height - 6} textAnchor="middle">ECI points behind the best model at release</text>
          <line className="dt-yearline" x1={x(FRONTIER_GAP)} x2={x(FRONTIER_GAP)} y1={pad.t} y2={height - pad.b} />
          <text x={x(FRONTIER_GAP) - 6} y={pad.t - 8} textAnchor="end">Overall frontier</text>
          {placed.map(({ d, cx }) => (
            <g key={`${d.labId}|${d.model}`}
              onMouseMove={(e) => onTip(e, d.model, [
                { color: labColor(d.labId), label: labNames[d.labId], value: fmtDate(d.released) },
                { label: countLabel, value: d.count },
                { label: `ECI (${d.eciModel})`, value: fmt1(d.eci) },
                { label: 'Behind best at release', value: d.gap > 0 ? fmt1(d.gap) : 'Best' },
              ])}
              onMouseLeave={() => onTip(null)}
            >
              <circle className="dt-hit" cx={cx} cy={y(d.count)} r="7" />
              <circle className="dt-dot" cx={cx} cy={y(d.count)} r="5" fill={labColor(d.labId)} />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}

// ---------- Main tab ----------

const views = [
  { id: 'overview', label: 'Overview' },
  { id: 'evaluators', label: 'Evaluators' },
  { id: 'domains', label: 'Domains' },
  { id: 'trends', label: 'Trends' },
];

// The sub-tab lives in the URL hash (#data/<view>) so each view can be linked to.
const viewFromHash = () => {
  const id = window.location.hash.split('/')[1];
  return views.some(v => v.id === id) ? id : 'overview';
};

// Wording for each counting unit (see the counting units in stats.js).
const unitText = {
  engagements: {
    noun: 'engagements',
    Noun: 'Engagements',
    count: 'Evaluators',
    perModel: 'Evaluators per release',
    perModelLong: 'third-party evaluators',
    dot: 'releases evaluated',
    leaderboard: 'Number of releases each evaluator worked on',
  },
  evaluations: {
    noun: 'evaluations',
    Noun: 'Evaluations',
    count: 'Evaluations',
    perModel: 'Evaluations per release',
    perModelLong: 'third-party evaluations',
    dot: 'evaluations',
    leaderboard: 'Number of evaluations each evaluator performed',
  },
};

const TOP_MODELS = 15;

export default function DataTab() {
  const [view, setViewState] = useState(viewFromHash);
  const [labs, setLabs] = useState(labIds);
  const [types, setTypes] = useState(evaluatorTypes);
  const [scope, setScope] = useState('all');
  const [unit, setUnit] = useState('engagements');
  const [heatMetric, setHeatMetric] = useState('share');
  const [typeMetric, setTypeMetric] = useState('share');
  const [domainMetric, setDomainMetric] = useState('share');
  const [includeOther, setIncludeOther] = useState(false);
  const [domainIncludeOther, setDomainIncludeOther] = useState(false);
  const [yearsIncludeOther, setYearsIncludeOther] = useState(false);
  const [showAllModels, setShowAllModels] = useState(false);
  const [modelSort, setModelSort] = useState('count');
  const [avgSplit, setAvgSplit] = useState('combined');
  const [tip, setTip] = useState(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const infoRef = useRef(null);
  const [infoMaxHeight, setInfoMaxHeight] = useState('0px');

  useEffect(() => {
    if (infoRef.current) {
      setInfoMaxHeight(infoOpen ? `${infoRef.current.scrollHeight}px` : '0px');
    }
  }, [infoOpen]);

  const onTip = useCallback((e, title, lines) => {
    if (!e) {
      setTip(null);
      return;
    }
    setTip({ x: e.clientX, y: e.clientY, title, lines });
  }, []);

  const setView = (id) => {
    setViewState(id);
    setTip(null);
    window.history.replaceState(null, '', `#data/${id}`);
  };

  const toggle = (list, setList, value) => {
    setList(prev => {
      if (prev.includes(value)) return prev.length > 1 ? prev.filter(v => v !== value) : prev;
      return [...prev, value].sort((a, b) => list.indexOf(a) - list.indexOf(b));
    });
  };

  const u = unitText[unit];

  const data = useMemo(() => filterData({ labs, types, scope, unit }), [labs, types, scope, unit]);
  // The Domains view also shows categories that aren't counted as evaluations (External Review).
  const domainData = useMemo(
    () => filterData({ labs, types, scope, unit, includeReviews: true }),
    [labs, types, scope, unit]
  );
  const summary = useMemo(() => summaryStats(data), [data]);
  const byLab = useMemo(() => labStats(data, labs), [data, labs]);
  const modelsByCount = useMemo(() => modelStats(data), [data]);
  // Newest first; undated models go last.
  const byModel = useMemo(() => (modelSort === 'date'
    ? [...modelsByCount].sort((a, b) => (b.released || 0) - (a.released || 0) || b.total - a.total || a.model.localeCompare(b.model))
    : modelsByCount
  ), [modelsByCount, modelSort]);
  const matrix = useMemo(() => domainMatrix(domainData, labs), [domainData, labs]);
  const evaluatorRows = useMemo(() => evaluatorStats(data, labs), [data, labs]);
  const domainRows = useMemo(() => evaluatorStats(domainData, labs), [domainData, labs]);
  const byYear = useMemo(() => evaluatorYears(data), [data]);
  const concentration = useMemo(() => topEvaluatorShare(data), [data]);
  const dates = useMemo(() => datedCoverage(data.models), [data]);
  const growth = useMemo(() => ecosystemGrowth(data), [data]);
  const perModel = useMemo(() => evaluatorsPerModel(data), [data]);
  const years = useMemo(() => yearlyBreakdown(data), [data]);
  const avgByYear = useMemo(() => yearlyEvaluatorsPerModel(perModel, labs), [perModel, labs]);
  const scoredReleases = useMemo(() => perModel.filter(m => m.eci !== null), [perModel]);
  const bands = useMemo(() => capabilityBands(perModel), [perModel]);
  const unscoredCount = data.models.filter(m => m.eci === null).length;
  // Government vs private ignores the evaluator-type filter: the comparison needs both.
  const govPriv = useMemo(
    () => typeComparison(filterData({ labs, types: comparedTypes, scope, unit }), labs),
    [labs, scope, unit]
  );

  const leaderboardRows = evaluatorRows.filter(r => includeOther || r.type !== 'other');
  const matrixRows = [...leaderboardRows].sort((a, b) =>
    b.labsServed - a.labsServed || b.total - a.total || a.name.localeCompare(b.name)
  );

  const domainEvaluatorRows = domainRows
    .filter(r => domainIncludeOther || r.type !== 'other')
    .map(r => ({ ...r, domainCount: Object.keys(r.domains).length }))
    .sort((a, b) => b.domainCount - a.domainCount || b.total - a.total || a.name.localeCompare(b.name));

  const yearRows = byYear.rows.filter(r => yearsIncludeOther || r.type !== 'other');
  const yearsActiveCount = (test) => yearRows.filter(r => test(r.yearsActive)).length;
  const dotLabel = u.dot[0].toUpperCase() + u.dot.slice(1);

  const labLegend = labs.map(id => ({ key: id, label: labNames[id], color: labColor(id) }));
  const typeSeries = types.map(t => ({ key: t, label: evaluatorTypeLabels[t], color: typeColor(t) }));
  const domainList = (domains) => Object.keys(domains).map(c => categoryName[c]).join(', ');

  const leaderboardBars = leaderboardRows.map(r => ({
    key: r.name,
    label: r.name,
    total: r.total,
    parts: r.byLab,
    tipLines: [
      ...labs.filter(id => r.byLab[id] > 0).map(id => ({
        color: labColor(id), label: labNames[id], value: r.byLab[id],
      })),
      { label: `Total ${u.noun}`, value: r.total },
      { label: `Domains: ${domainList(r.domains)}` },
    ],
  }));

  const modelBars = (showAllModels ? byModel : byModel.slice(0, TOP_MODELS)).map(m => ({
    key: `${m.labId}|${m.model}`,
    label: m.model,
    total: m.total,
    parts: m.byType,
    tipLines: [
      { color: labColor(m.labId), label: labNames[m.labId], value: m.released ? fmtDate(m.released) : undefined },
      ...typeSeries.filter(s => m.byType[s.key] > 0).map(s => ({
        color: s.color, label: s.label, value: m.byType[s.key],
      })),
      { label: `Total ${u.noun}`, value: m.total },
      { label: `Domains: ${domainList(m.domains)}` },
    ],
  }));

  const govPrivSeries = comparedTypes.map(t => ({ key: t, label: evaluatorTypeLabels[t], color: typeColor(t) }));
  const govPrivLegend = govPrivSeries.map(s => ({
    ...s,
    label: `${s.label} (${govPriv[s.key].evaluators} evaluator${govPriv[s.key].evaluators === 1 ? '' : 's'})`,
  }));
  const govPrivLabRows = [
    ...(labs.length > 1 ? [{
      key: 'all',
      label: 'All labs',
      emphasis: true,
      stats: Object.fromEntries(comparedTypes.map(t => [t, { ...govPriv[t], models: summary.models }])),
    }] : []),
    ...labs.map((labId, i) => ({
      key: labId,
      label: labNames[labId],
      stats: Object.fromEntries(comparedTypes.map(t => [t, govPriv[t].byLab[i]])),
    })),
  ].map(row => ({
    ...row,
    values: Object.fromEntries(comparedTypes.map(t => [
      t, typeMetric === 'share' ? row.stats[t].share : row.stats[t].evaluated,
    ])),
    tipLines: govPrivSeries.map(s => ({
      color: s.color,
      label: s.label,
      value: `${row.stats[s.key].evaluated} of ${row.stats[s.key].models} releases (${pct(row.stats[s.key].share)})`,
    })),
  }));
  const govPrivDomainRows = evalCategories.map(({ cat, i }) => ({
    key: cat.id,
    label: cat.name,
    values: Object.fromEntries(comparedTypes.map(t => [
      t, domainMetric === 'share' ? govPriv[t].domains[i].share : govPriv[t].domains[i].mix,
    ])),
    tipLines: govPrivSeries.flatMap(s => {
      const d = govPriv[s.key].domains[i];
      return [
        { color: s.color, label: `${s.label}: releases`, value: `${d.modelsCovered} (${pct(d.share)})` },
        { label: `${s.label}: evaluations`, value: `${d.entries} (${pct(d.mix)} of ${s.label.toLowerCase()} evaluations)` },
      ];
    }),
  }));

  const labBarRows = (valueFn, tipFn) => byLab.map(l => ({
    key: l.labId,
    label: l.name,
    value: valueFn(l),
    color: labColor(l.labId),
    tipTitle: l.name,
    tipLines: tipFn(l),
  }));

  return (
    <div className="data-tab">
      <h2 className="stt-page-title dt-page-title">
        Data and Trends
      </h2>
      <p className="dt-intro">
        Aggregate statistics computed from every release and evaluation listed on the dashboard.
      </p>

      {/* Collapsible explainer, same pattern as the dashboard's methodology notes */}
      <div className={`stt-notes dt-notes no-print${infoOpen ? ' is-open' : ''}`}>
        <div
          className="stt-notes-head"
          onClick={() => setInfoOpen(o => !o)}
          role="button"
          tabIndex={0}
          aria-expanded={infoOpen}
          onKeyDown={(e) => e.key === 'Enter' && setInfoOpen(o => !o)}
        >
          <span className="stt-notes-title">User Guide</span>
          <button
            className="stt-text-btn"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              setInfoOpen(o => !o);
            }}
          >
            {infoOpen ? 'Collapse' : 'Expand'}
            <Chevron />
          </button>
        </div>
        <div ref={infoRef} className="stt-collapse" style={{ maxHeight: infoMaxHeight }}>
          <div className="stt-notes-body notes-html">
            <p>
              <strong>Labs</strong>: The data can be computed for all labs or any partial selection.
            </p>
            <p>
              <strong>Evaluator types</strong>: The data can be computed using all evaluator types (Private, Government, or Individuals and unnamed) or any partial selection. Several charts below also have toggles to in/exclude individuals and unnamed evaluators.
            </p>
            <p>
              <strong>Releases</strong>: A release is one system card (or equivalent), which can cover several models. The data can be computed for all releases or for two overlapping subsets, both based on the{' '}
              <a href="https://epoch.ai/eci" target="_blank" rel="noopener noreferrer">
                Epoch Capabilities Index
              </a>{' '}
              (ECI, Epoch AI, CC BY 4.0, scores as of {ECI_DATE}).
            </p>
            <p>
              <em>Lab’s top models</em> scored higher on the ECI at release than anything that lab had released before.
              {' '}<em>Overall frontier</em> releases were within {FRONTIER_GAP} ECI points of the best model from any lab at the time.
              A release covering several models is classified by its highest-scoring one. Releases without an ECI score are classified by hand.
            </p>
            <p>
              <strong>Count</strong>: The data can be computed using two different metrics. 
              An <em>engagement</em> is one evaluator working on one release, however many domains it covered.
              An <em>evaluation</em> is one third party’s contribution to one eval in a given domain. Where multiple parties participated in one eval, each of their contributions is entered as a separate “evaluation.”
              E.g., an evaluator that tested a release in three domains counts as one engagement and three evaluations.
              However, External Review entries count as neither.
            </p>
          </div>
        </div>
      </div>

      {/* Filters (shared by every view) */}
      <div className="dt-filters">
        <div className="dt-filter-group" role="group" aria-label="Labs">
          <span className="dt-filter-label">Labs</span>
          {labIds.map(id => (
            <button key={id} className="dt-chip" aria-pressed={labs.includes(id)} onClick={() => toggle(labIds, setLabs, id)}>
              <Swatch color={labColor(id)} />{labNames[id]}
            </button>
          ))}
        </div>
        <div className="dt-filter-group" role="group" aria-label="Evaluator types">
          <span className="dt-filter-label">Evaluator types</span>
          {evaluatorTypes.map(t => (
            <button key={t} className="dt-chip" aria-pressed={types.includes(t)} onClick={() => toggle(evaluatorTypes, setTypes, t)}>
              <Swatch color={typeColor(t)} square />{evaluatorTypeLabels[t]}
            </button>
          ))}
        </div>
        <div className="dt-filter-group" role="group" aria-label="Releases">
          <span className="dt-filter-label">Releases</span>
          <div className="dt-seg">
            <button aria-pressed={scope === 'all'} onClick={() => setScope('all')}>All releases</button>
            <button aria-pressed={scope === 'labTop'} onClick={() => setScope('labTop')}>Lab’s top models</button>
            <button aria-pressed={scope === 'overall'} onClick={() => setScope('overall')}>Overall frontier</button>
          </div>
        </div>
        <div className="dt-filter-group" role="group" aria-label="Count">
          <span className="dt-filter-label">Count</span>
          <div className="dt-seg">
            <button aria-pressed={unit === 'engagements'} onClick={() => setUnit('engagements')}>Engagements</button>
            <button aria-pressed={unit === 'evaluations'} onClick={() => setUnit('evaluations')}>Evaluations</button>
          </div>
        </div>
      </div>

      <nav className="dt-views" role="tablist" aria-label="Data views">
        {views.map(v => (
          <button
            key={v.id}
            role="tab"
            aria-selected={view === v.id}
            className="dt-view"
            onClick={() => setView(v.id)}
          >
            {v.label}
          </button>
        ))}
      </nav>

      {view === 'overview' && (
        <>
          {/* Summary tiles */}
          <div className="dt-tiles">
            <div className="dt-tile">
              <div className="dt-tile-label">
                {scope === 'labTop' ? 'Top-model releases tracked' : scope === 'overall' ? 'Frontier releases tracked' : 'Releases tracked'}
              </div>
              <div className="dt-tile-value">{summary.models}</div>
              <div className="dt-tile-note">across {labs.length} lab{labs.length === 1 ? '' : 's'}</div>
            </div>
            <div className="dt-tile">
              <div className="dt-tile-label">Releases with any 3P eval</div>
              <div className="dt-tile-value">{pct(summary.coverage)}</div>
              <div className="dt-tile-note">{summary.modelsWithAny} of {summary.models}</div>
            </div>
            <div className="dt-tile">
              <div className="dt-tile-label">{u.Noun}</div>
              <div className="dt-tile-value">{summary.count}</div>
              <div className="dt-tile-note">
                {unit === 'engagements' ? 'evaluator × release pairs' : `across ${summary.engagements} engagements`}
              </div>
            </div>
            <div className="dt-tile">
              <div className="dt-tile-label">{u.perModel} (avg)</div>
              <div className="dt-tile-value">{fmt1(summary.avgPerModel)}</div>
              <div className="dt-tile-note">across all selected labs</div>
            </div>
            <div className="dt-tile">
              <div className="dt-tile-label">Third-party evaluators</div>
              <div className="dt-tile-value">{summary.namedOrgs}</div>
              <div className="dt-tile-note">private + government</div>
            </div>
            <div className="dt-tile">
              <div className="dt-tile-label">Government share</div>
              <div className="dt-tile-value">{pct(summary.governmentShare)}</div>
              <div className="dt-tile-note">of {u.noun}</div>
            </div>
          </div>

          {/* Lab comparison */}
          <section className="dt-section">
            <h3 className="dt-section-title">Which labs use third parties most?</h3>
            <p className="dt-section-sub">
              How often, and how broadly, each lab brings in outside evaluators.
            </p>
            <ChartCard
              title="Lab comparison"
              subtitle="Coverage, depth, breadth, and concentration of third-party testing"
              table={{
                columns: [
                  { key: 'name', label: 'Lab' },
                  { key: 'models', label: 'Releases', num: true },
                  { key: 'withAny', label: 'With any 3P eval', num: true },
                  { key: 'coverage', label: 'Coverage', num: true },
                  { key: 'engagements', label: 'Engagements', num: true },
                  { key: 'evaluations', label: 'Evaluations', num: true },
                  { key: 'depth', label: 'Evaluations / engagement', num: true },
                  { key: 'avg', label: `${u.perModel}`, num: true },
                  { key: 'distinct', label: 'Distinct evaluators', num: true },
                  { key: 'top3', label: 'Top-3 share', num: true },
                  { key: 'topNames', label: 'Top evaluators' },
                ],
                rows: byLab.map(l => ({
                  name: l.name,
                  models: l.models,
                  withAny: l.modelsWithAny,
                  coverage: pct(l.coverage),
                  engagements: l.engagements,
                  evaluations: l.evaluations,
                  depth: l.engagements ? fmt1(l.evalsPerEngagement) : '–',
                  avg: fmt1(l.avgPerModel),
                  distinct: l.distinctEvaluators,
                  top3: l.count ? pct(l.top3Share) : '–',
                  topNames: l.topEvaluators.map(t => `${t.name} (${t.n})`).join(', '),
                })),
              }}
            >
              <div className="dt-grid-4">
                <div>
                  <div className="dt-mini-title">Releases with any 3P eval</div>
                  <LabBars
                    rows={labBarRows(l => l.coverage, l => [{ label: 'Releases with a 3P eval', value: `${l.modelsWithAny} of ${l.models}` }])}
                    format={pct} max={1} onTip={onTip}
                  />
                </div>
                <div>
                  <div className="dt-mini-title">{u.perModel} (avg)</div>
                  <LabBars
                    rows={labBarRows(l => l.avgPerModel, l => [
                      { label: u.Noun, value: l.count },
                      { label: 'Releases', value: l.models },
                    ])}
                    format={fmt1} onTip={onTip}
                  />
                </div>
                <div>
                  <div className="dt-mini-title">Evaluations per engagement</div>
                  <LabBars
                    rows={labBarRows(l => l.evalsPerEngagement, l => [
                      { label: 'Evaluations', value: l.evaluations },
                      { label: 'Engagements', value: l.engagements },
                    ])}
                    format={fmt1} onTip={onTip}
                  />
                </div>
                <div>
                  <div className="dt-mini-title">Distinct evaluators</div>
                  <LabBars
                    rows={labBarRows(l => l.distinctEvaluators, l => l.topEvaluators.map(t => ({ label: t.name, value: t.n })))}
                    format={v => v} onTip={onTip}
                  />
                </div>
                <div>
                  <div className="dt-mini-title">Top-3 evaluators’ share of {u.noun}</div>
                  <LabBars
                    rows={labBarRows(l => l.top3Share, l => l.topEvaluators.map(t => ({ label: t.name, value: t.n })))}
                    format={pct} max={1} onTip={onTip}
                  />
                </div>
              </div>
            </ChartCard>
          </section>

          {/* Models */}
          <section className="dt-section">
            <h3 className="dt-section-title">Which releases get the most third-party testing?</h3>
            <p className="dt-section-sub">
              Releases ranked by {u.noun} or sorted by release date, broken down by type of evaluator.
            </p>
            <ChartCard
              title="Most-tested releases"
              subtitle={unit === 'engagements'
                ? 'Number of third-party evaluators per release'
                : 'Number of third-party evaluations per release'}
              controls={(
                <>
                  {byModel.length > TOP_MODELS && (
                    <label className="dt-check">
                      <input type="checkbox" checked={showAllModels} onChange={(e) => setShowAllModels(e.target.checked)} />
                      Show all {byModel.length} releases
                    </label>
                  )}
                  <div className="dt-seg" role="group" aria-label="Sort">
                    <button aria-pressed={modelSort === 'count'} onClick={() => setModelSort('count')}>Most tested</button>
                    <button aria-pressed={modelSort === 'date'} onClick={() => setModelSort('date')}>Newest</button>
                  </div>
                </>
              )}
              table={{
                columns: [
                  { key: 'model', label: 'Release' },
                  { key: 'lab', label: 'Lab' },
                  { key: 'date', label: 'Released' },
                  ...typeSeries.map(s => ({ key: s.key, label: s.label, num: true })),
                  { key: 'total', label: u.Noun, num: true },
                  { key: 'evaluators', label: 'Evaluators' },
                ],
                rows: byModel.map(m => ({
                  model: m.model,
                  lab: labNames[m.labId],
                  date: m.released ? fmtDate(m.released) : '–',
                  ...Object.fromEntries(typeSeries.map(s => [s.key, m.byType[s.key]])),
                  total: m.total,
                  evaluators: m.evaluators.join(', '),
                })),
              }}
            >
              <Legend items={typeSeries} square />
              {modelBars.length
                ? <StackedBars rows={modelBars} series={typeSeries} onTip={onTip} labelWidth={200} />
                : <div className="dt-empty">No releases match the current filters.</div>}
            </ChartCard>
          </section>
        </>
      )}

      {view === 'evaluators' && (
        <>
          <section className="dt-section">
            <h3 className="dt-section-title">Which third parties are used most?</h3>
            <p className="dt-section-sub">
              {u.Noun} per evaluator, broken down by lab.
            </p>
            <div className="dt-grid-2">
              <ChartCard
                title="Evaluator leaderboard"
                subtitle={u.leaderboard}
                controls={(
                  <label className="dt-check">
                    <input type="checkbox" checked={includeOther} onChange={(e) => setIncludeOther(e.target.checked)} />
                    Include individuals and unnamed
                  </label>
                )}
                table={{
                  columns: [
                    { key: 'name', label: 'Evaluator' },
                    { key: 'type', label: 'Type' },
                    ...labs.map(id => ({ key: id, label: labNames[id], num: true })),
                    { key: 'total', label: 'Total', num: true },
                    { key: 'recurring', label: 'Recurring', num: true },
                  ],
                  rows: leaderboardRows.map(r => ({
                    name: r.name,
                    type: evaluatorTypeLabels[r.type],
                    ...r.byLab,
                    total: r.total,
                    recurring: r.recurring ?? '–',
                  })),
                }}
              >
                <Legend items={labLegend} />
                {leaderboardBars.length
                  ? <StackedBars rows={leaderboardBars} series={labLegend} onTip={onTip} />
                  : <div className="dt-empty">No evaluators match the current filters.</div>}
              </ChartCard>

              <ChartCard
                title="Who works with whom"
                subtitle={`Evaluators sorted by number of labs served. Dot size = ${u.dot}.`}
                table={{
                  columns: [
                    { key: 'name', label: 'Evaluator' },
                    ...labs.map(id => ({ key: id, label: labNames[id], num: true })),
                    { key: 'labsServed', label: 'Labs served', num: true },
                  ],
                  rows: matrixRows.map(r => ({ name: r.name, ...r.byLab, labsServed: r.labsServed })),
                }}
              >
                <Legend items={types.filter(t => includeOther || t !== 'other').map(t => ({
                  key: t, label: evaluatorTypeLabels[t], color: typeColor(t),
                }))} square />
                {matrixRows.length
                  ? <EvaluatorMatrix rows={matrixRows} labs={labs} countLabel={dotLabel} onTip={onTip} />
                  : <div className="dt-empty">No evaluators match the current filters.</div>}
              </ChartCard>
            </div>
          </section>

          <section className="dt-section">
            <h3 className="dt-section-title">How concentrated is third-party testing?</h3>
            <p className="dt-section-sub">
              The share of {u.noun} performed by the {TOP_N} most active evaluator organizations each year.
              {concentration.overall.share !== null && (
                <>
                  {' '}Across all years, the top {TOP_N} ({concentration.overall.top.map(t => t.name).join(', ')}){' '}
                  account for {pct(concentration.overall.share)} of {u.noun}.
                </>
              )}
            </p>
            <ChartCard
              title={`Top-${TOP_N} evaluators’ share of ${u.noun}`}
              subtitle={`By model release year. Individuals and unnamed evaluators count toward the total but not the top ${TOP_N}. Years with ${TOP_N} or fewer named evaluators are marked n/a.`}
              table={{
                columns: [
                  { key: 'year', label: 'Year' },
                  { key: 'share', label: `Top-${TOP_N} share`, num: true },
                  { key: 'topCount', label: `Top-${TOP_N} ${u.noun}`, num: true },
                  { key: 'total', label: `All ${u.noun}`, num: true },
                  { key: 'named', label: 'Named evaluators', num: true },
                  { key: 'top', label: `Top ${TOP_N}` },
                ],
                rows: [...concentration.years, { ...concentration.overall, year: 'All years' }].map(yr => ({
                  year: yr.year,
                  share: yr.share === null ? 'n/a' : pct(yr.share),
                  topCount: yr.topCount,
                  total: yr.total,
                  named: yr.named,
                  top: yr.top.map(t => `${t.name} (${t.n})`).join(', '),
                })),
              }}
            >
              <YearColumns
                years={concentration.years}
                grouped
                series={[{ key: 'share', label: `Top-${TOP_N} share`, color: 'var(--viz-seq)' }]}
                valueOf={(yr) => yr.share}
                format={pct}
                yMaxOverride={1}
                onTip={onTip}
                tipLines={yr => (yr.share === null
                  ? [{ label: `Only ${yr.named} named evaluator${yr.named === 1 ? '' : 's'} this year` }]
                  : [
                    { label: `Top-${TOP_N} share`, value: `${pct(yr.share)} (${yr.topCount} of ${yr.total})` },
                    ...yr.top.map(t => ({ label: t.name, value: t.n })),
                  ])}
              />
              {dates.dated < dates.total && (
                <p className="dt-footnote">
                  {dates.total - dates.dated} of {dates.total} releases have no release date and are left out of the yearly figures.
                </p>
              )}
            </ChartCard>
          </section>

          <section className="dt-section">
            <h3 className="dt-section-title">Who keeps coming back?</h3>
            <p className="dt-section-sub">
              The years each evaluator has worked in, by model release date, separating ongoing relationships from one-offs.
              {yearRows.length > 0 && (
                <>
                  {' '}Of {yearRows.length} evaluators, {yearsActiveCount(n => n === 1)} appear in only one year,{' '}
                  {yearsActiveCount(n => n === 2)} in two, and {yearsActiveCount(n => n >= 3)} in three or more.
                </>
              )}
            </p>
            <ChartCard
              title="Evaluators by year"
              subtitle={`Sorted by number of years active. Cell = ${u.dot} that year.`}
              controls={(
                <label className="dt-check">
                  <input type="checkbox" checked={yearsIncludeOther} onChange={(e) => setYearsIncludeOther(e.target.checked)} />
                  Include individuals and unnamed
                </label>
              )}
              table={{
                columns: [
                  { key: 'name', label: 'Evaluator' },
                  { key: 'type', label: 'Type' },
                  ...byYear.years.map(y => ({ key: String(y), label: String(y), num: true })),
                  { key: 'yearsActive', label: 'Years active', num: true },
                  { key: 'total', label: `Total ${u.noun}`, num: true },
                ],
                rows: yearRows.map(r => ({
                  name: r.name,
                  type: evaluatorTypeLabels[r.type],
                  ...Object.fromEntries(byYear.years.map(y => [String(y), r.byYear[y]?.count || 0])),
                  yearsActive: r.yearsActive,
                  total: r.total,
                })),
                footer: {
                  name: 'Active evaluators',
                  ...Object.fromEntries(byYear.years.map(y => [String(y), yearRows.filter(r => r.byYear[y]).length])),
                },
              }}
            >
              <Legend items={types.filter(t => yearsIncludeOther || t !== 'other').map(t => ({
                key: t, label: evaluatorTypeLabels[t], color: typeColor(t),
              }))} square />
              {yearRows.length
                ? <EvaluatorYearMatrix years={byYear.years} rows={yearRows} countLabel={dotLabel} onTip={onTip} />
                : <div className="dt-empty">No evaluators match the current filters.</div>}
              {dates.dated < dates.total && (
                <p className="dt-footnote">
                  {dates.total - dates.dated} of {dates.total} releases have no release date and are left out.
                </p>
              )}
            </ChartCard>
          </section>

          <section className="dt-section">
            <h3 className="dt-section-title">Government vs private evaluators</h3>
            <p className="dt-section-sub">
              How many releases each kind of evaluator has worked on.
              This section always compares both types, whatever the evaluator-type filter is set to.
            </p>
            <ChartCard
              title="Releases evaluated, by evaluator type"
              subtitle={typeMetric === 'share'
                ? 'Share of releases with at least one evaluator of each type'
                : 'Number of releases with at least one evaluator of each type'}
              controls={(
                <div className="dt-seg" role="group" aria-label="Metric">
                  <button aria-pressed={typeMetric === 'share'} onClick={() => setTypeMetric('share')}>% of releases</button>
                  <button aria-pressed={typeMetric === 'count'} onClick={() => setTypeMetric('count')}>Releases</button>
                </div>
              )}
              table={{
                columns: [
                  { key: 'lab', label: 'Lab' },
                  { key: 'models', label: 'Releases', num: true },
                  ...govPrivSeries.flatMap(s => [
                    { key: `${s.key}N`, label: `${s.label}: releases`, num: true },
                    { key: `${s.key}P`, label: `${s.label}: %`, num: true },
                    { key: `${s.key}C`, label: `${s.label}: ${u.noun}`, num: true },
                  ]),
                ],
                rows: govPrivLabRows.map(row => ({
                  lab: row.label,
                  models: row.stats[comparedTypes[0]].models,
                  ...Object.fromEntries(comparedTypes.flatMap(t => [
                    [`${t}N`, row.stats[t].evaluated],
                    [`${t}P`, pct(row.stats[t].share)],
                    [`${t}C`, row.stats[t].count],
                  ])),
                })),
              }}
            >
              <Legend items={govPrivLegend} square />
              <PairedBars
                rows={govPrivLabRows}
                series={govPrivSeries}
                format={typeMetric === 'share' ? pct : v => v}
                max={typeMetric === 'share' ? 1 : undefined}
                onTip={onTip}
              />
            </ChartCard>
          </section>
        </>
      )}

      {view === 'domains' && (
        <>
          <section className="dt-section">
            <h3 className="dt-section-title">For what domains?</h3>
            <p className="dt-section-sub">
              How often each lab uses a third-party evaluator in each tracked eval domain.
            </p>
            <ChartCard
              title="Lab × eval domain"
              subtitle={heatMetric === 'share'
                ? "Share of each lab's releases with at least one third-party eval in the domain"
                : 'Number of evaluations in each domain'}
              controls={(
                <div className="dt-seg" role="group" aria-label="Metric">
                  <button aria-pressed={heatMetric === 'share'} onClick={() => setHeatMetric('share')}>% of releases</button>
                  <button aria-pressed={heatMetric === 'entries'} onClick={() => setHeatMetric('entries')}>Evaluations</button>
                </div>
              )}
              table={{
                columns: [
                  { key: 'lab', label: 'Lab' },
                  ...testCategories.map(c => ({ key: c.id, label: c.name, num: true })),
                ],
                rows: matrix.map(row => ({
                  lab: `${row.name} (${row.models} releases)`,
                  ...Object.fromEntries(row.cells.map(c => [
                    c.category,
                    `${c.modelsCovered} releases · ${c.entries} evaluations`,
                  ])),
                })),
              }}
            >
              <DomainHeatmap matrix={matrix} metric={heatMetric} onTip={onTip} />
              <p className="dt-footnote">{reviewNote}</p>
            </ChartCard>
          </section>

          <section className="dt-section">
            <h3 className="dt-section-title">Which evaluators work in which domains?</h3>
            <p className="dt-section-sub">
              The domains each evaluator has tested, sorted by how many domains they cover.
            </p>
            <ChartCard
              title="Evaluator × eval domain"
              subtitle="Dot size = number of evaluations the evaluator performed in that domain"
              controls={(
                <label className="dt-check">
                  <input type="checkbox" checked={domainIncludeOther} onChange={(e) => setDomainIncludeOther(e.target.checked)} />
                  Include individuals and unnamed
                </label>
              )}
              table={{
                columns: [
                  { key: 'domain', label: 'Domain' },
                  { key: 'count', label: 'Evaluators', num: true },
                  { key: 'names', label: 'Evaluators (evaluations)' },
                ],
                rows: testCategories.map(cat => {
                  const active = domainEvaluatorRows
                    .filter(r => r.domains[cat.id])
                    .sort((a, b) => b.domains[cat.id] - a.domains[cat.id] || a.name.localeCompare(b.name));
                  return {
                    domain: cat.name,
                    count: active.length,
                    names: active.length ? active.map(r => `${r.name} (${r.domains[cat.id]})`).join(', ') : '–',
                  };
                }),
              }}
            >
              <Legend items={types.filter(t => domainIncludeOther || t !== 'other').map(t => ({
                key: t, label: evaluatorTypeLabels[t], color: typeColor(t),
              }))} square />
              {domainEvaluatorRows.length
                ? <EvaluatorDomainMatrix rows={domainEvaluatorRows} onTip={onTip} />
                : <div className="dt-empty">No evaluators match the current filters.</div>}
              <p className="dt-footnote">{reviewNote}</p>
            </ChartCard>
          </section>

          <section className="dt-section">
            <h3 className="dt-section-title">Government vs private, by domain</h3>
            <p className="dt-section-sub">
              Which domains each kind of evaluator works in.
              This section always compares both types, whatever the evaluator-type filter is set to.
            </p>
            <ChartCard
              title="Domains by evaluator type"
              subtitle={domainMetric === 'share'
                ? 'Share of all selected releases with an eval of each type in the domain'
                : "Each domain's share of that type's evaluations (each type sums to 100%)"}
              controls={(
                <div className="dt-seg" role="group" aria-label="Metric">
                  <button aria-pressed={domainMetric === 'share'} onClick={() => setDomainMetric('share')}>% of releases</button>
                  <button aria-pressed={domainMetric === 'mix'} onClick={() => setDomainMetric('mix')}>Domain mix</button>
                </div>
              )}
              table={{
                columns: [
                  { key: 'domain', label: 'Domain' },
                  ...govPrivSeries.flatMap(s => [
                    { key: `${s.key}M`, label: `${s.label}: releases`, num: true },
                    { key: `${s.key}E`, label: `${s.label}: evaluations`, num: true },
                    { key: `${s.key}X`, label: `${s.label}: % of evaluations`, num: true },
                  ]),
                ],
                rows: evalCategories.map(({ cat, i }) => ({
                  domain: cat.name,
                  ...Object.fromEntries(comparedTypes.flatMap(t => {
                    const d = govPriv[t].domains[i];
                    return [
                      [`${t}M`, `${d.modelsCovered} (${pct(d.share)})`],
                      [`${t}E`, d.entries],
                      [`${t}X`, pct(d.mix)],
                    ];
                  })),
                })),
              }}
            >
              <Legend items={govPrivSeries} square />
              <PairedBars
                rows={govPrivDomainRows}
                series={govPrivSeries}
                format={pct}
                onTip={onTip}
                labelWidth={175}
              />
            </ChartCard>
          </section>
        </>
      )}

      {view === 'trends' && (
        <section className="dt-section">
          <h3 className="dt-section-title">Trends over time</h3>
          <p className="dt-section-sub">
            How the evaluator ecosystem and lab practices have changed over time.
          </p>

          {dates.dated < dates.total && (
            <div className="dt-notice">
              {dates.dated} of {dates.total} selected releases have a release date. Add{' '}
              <code>released: "YYYY-MM-DD"</code> to each release in <code>src/data/labs/</code> to fill in these charts.
              Undated releases are left out of this section.
            </div>
          )}

          {dates.dated > 0 && (
            <>
              <div className="dt-grid-2">
                <ChartCard
                  title="Growth of the evaluator ecosystem"
                  subtitle="Cumulative number of named organizations (private + government) that have done a disclosed eval"
                  table={{
                    columns: [
                      { key: 'date', label: 'First appearance' },
                      { key: 'added', label: 'New evaluator(s)' },
                      { key: 'count', label: 'Cumulative', num: true },
                    ],
                    rows: growth.map(p => ({ date: fmtDate(p.date), added: p.added.join(', '), count: p.count })),
                  }}
                >
                  <GrowthChart points={growth} onTip={onTip} />
                </ChartCard>

                <ChartCard
                  title={`${u.Noun} by evaluator type`}
                  subtitle={`${u.Noun} per release year, by type of evaluator`}
                  table={{
                    columns: [
                      { key: 'year', label: 'Year' },
                      ...typeSeries.map(s => ({ key: s.key, label: s.label, num: true })),
                      { key: 'total', label: 'Total', num: true },
                    ],
                    rows: years.map(yr => ({
                      year: yr.year,
                      ...Object.fromEntries(typeSeries.map(s => [s.key, yr[s.key]])),
                      total: yr.total,
                    })),
                  }}
                >
                  <Legend items={typeSeries} square />
                  <YearColumns
                    years={years}
                    series={typeSeries}
                    valueOf={(yr, key) => yr[key]}
                    format={v => v}
                    onTip={onTip}
                    tipLines={yr => typeSeries.map(s => ({
                      color: s.color, label: s.label, value: `${yr[s.key]} (${pct(yr.total ? yr[s.key] / yr.total : 0)})`,
                    }))}
                  />
                </ChartCard>
              </div>

              <ChartCard
                title={`${u.perModel} over time`}
                subtitle={`${scope === 'labTop'
                  ? 'Each dot is one release that was the lab’s top model.'
                  : scope === 'overall'
                    ? 'Each dot is one release at the overall frontier. Filled-in dots, joined by a line, were also the lab’s top model.'
                    : 'Each dot is one release. Filled-in dots, joined by a line, were the lab’s top model at release.'} The dashed line is the linear trend across all of the lab’s releases shown.`}
                table={{
                  columns: [
                    { key: 'date', label: 'Released' },
                    { key: 'lab', label: 'Lab' },
                    { key: 'model', label: 'Release' },
                    { key: 'labTop', label: 'Lab’s top model' },
                    { key: 'overall', label: 'Overall frontier' },
                    { key: 'eci', label: 'ECI', num: true },
                    { key: 'gap', label: 'Gap to best', num: true },
                    { key: 'count', label: u.count, num: true },
                  ],
                  rows: perModel.map(p => ({
                    date: fmtDate(p.released),
                    lab: labNames[p.labId],
                    model: p.model,
                    labTop: p.labTop ? 'Yes' : 'No',
                    overall: p.overallFrontier ? 'Yes' : 'No',
                    eci: p.eci === null ? '–' : fmt1(p.eci),
                    gap: p.gap === null ? '–' : fmt1(p.gap),
                    count: p.count,
                  })),
                }}
              >
                <PerModelPanels data={perModel} labs={labs} countLabel={u.count} onTip={onTip} />
              </ChartCard>

              <ChartCard
                title={`Average ${u.perModel.toLowerCase()}`}
                subtitle={avgSplit === 'combined'
                  ? `Mean number of ${u.perModelLong} per release that year, all selected labs together. Releases with none disclosed count as zero.`
                  : `Mean number of ${u.perModelLong} per release that year, by lab. Releases with none disclosed count as zero.`}
                controls={(
                  <div className="dt-seg" role="group" aria-label="Grouping">
                    <button aria-pressed={avgSplit === 'combined'} onClick={() => setAvgSplit('combined')}>Combined</button>
                    <button aria-pressed={avgSplit === 'lab'} onClick={() => setAvgSplit('lab')}>By lab</button>
                  </div>
                )}
                table={{
                  columns: [
                    { key: 'year', label: 'Year' },
                    { key: 'all', label: 'All labs', num: true },
                    ...labs.map(l => ({ key: l, label: labNames[l], num: true })),
                  ],
                  rows: avgByYear.map(yr => ({
                    year: yr.year,
                    all: `${fmt1(yr.avg)} (${yr.models})`,
                    ...Object.fromEntries(labs.map(l => {
                      const s = yr.byLab[l];
                      return [l, s.models ? `${fmt1(s.avg)} (${s.models})` : '–'];
                    })),
                  })),
                }}
              >
                {avgSplit === 'lab' && <Legend items={labLegend} square />}
                <YearColumns
                  years={avgByYear}
                  grouped
                  series={avgSplit === 'combined'
                    ? [{ key: 'all', label: 'All labs', color: 'var(--viz-seq)' }]
                    : labLegend}
                  valueOf={(yr, key) => (key === 'all' ? yr.avg : yr.byLab[key].avg)}
                  format={fmt1}
                  onTip={onTip}
                  tipLines={yr => (avgSplit === 'combined'
                    ? [
                      { label: `Avg. ${u.perModel.toLowerCase()}`, value: fmt1(yr.avg) },
                      { label: 'Releases', value: yr.models },
                    ]
                    : labs.map(l => {
                      const s = yr.byLab[l];
                      return {
                        color: labColor(l),
                        label: labNames[l],
                        value: s.models ? `${fmt1(s.avg)} (${s.models} release${s.models === 1 ? '' : 's'})` : 'no releases',
                      };
                    }))}
                />
              </ChartCard>
            </>
          )}
        </section>
      )}

      {view === 'trends' && (
        <section className="dt-section">
          <h3 className="dt-section-title">Does testing track capability?</h3>
          <p className="dt-section-sub">
            Whether releases closer to the frontier get more third-party testing, using the Epoch Capabilities Index (ECI).
          </p>

          <ChartCard
            title={`${u.perModel}, by distance from the frontier`}
            subtitle={`Each dot is one release. Further left means closer to the best model from any lab at the time. The dashed line marks the ${FRONTIER_GAP}-point cutoff for the overall frontier.`}
            table={{
              columns: [
                { key: 'label', label: 'Position at release' },
                { key: 'releases', label: 'Releases', num: true },
                { key: 'tested', label: 'With any 3P eval', num: true },
                { key: 'share', label: 'Coverage', num: true },
                { key: 'avg', label: `${u.perModel} (avg)`, num: true },
              ],
              rows: bands.map(b => ({
                label: b.label,
                releases: b.releases,
                tested: b.tested,
                share: b.share === null ? '–' : pct(b.share),
                avg: b.avg === null ? '–' : fmt1(b.avg),
              })),
            }}
          >
            <div className="dt-bands">
              {bands.map(b => (
                <div key={b.key}>
                  <div className="dt-mini-title">{b.label}</div>
                  <div className="dt-band-value">{b.avg === null ? '–' : fmt1(b.avg)}</div>
                  <div className="dt-tile-note">
                    {u.noun === 'engagements' ? 'evaluators' : 'evaluations'} per release · {b.tested} of {b.releases} with a 3P eval
                  </div>
                </div>
              ))}
            </div>
            <Legend items={labLegend} />
            <CapabilityScatter data={scoredReleases} countLabel={u.count} onTip={onTip} />
            <p className="dt-footnote">
              This shows a correlation in disclosed evals, not a cause. Overlapping dots are nudged sideways.
              {unscoredCount > 0 && ` ${unscoredCount} release${unscoredCount === 1 ? '' : 's'} without an ECI score ${unscoredCount === 1 ? 'is' : 'are'} left out.`}
            </p>
          </ChartCard>
        </section>
      )}

      <Tooltip tip={tip} />
    </div>
  );
}
