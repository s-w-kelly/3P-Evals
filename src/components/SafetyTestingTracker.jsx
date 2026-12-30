import React, { useState, useRef, useEffect, useCallback } from 'react';
import { labsData, testCategories, evaluatorOrder, siteConfig, analysisContent } from '../data';
import { releaseInfo, ECI_DATE } from '../eci';
import DataTab from './DataTab';
import { DataCell, DetailPanel, ReleaseLinks, InferredIcon, getEvaluatorColor, basisOf } from './EntryGrid';
import './SafetyTestingTracker.css';

// Lab colors are CSS variables (--lab-<id>) in index.css; fall back to the color in data/labs/
const getLabColor = (labId, lab) => `var(--lab-${labId}, ${lab.color})`;

const tabs = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'data', label: 'Data' },
  { id: 'analysis', label: 'Analysis' },
];

const fmtReleased = (value) => new Date(`${value}T00:00:00Z`)
  .toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

// A lab's models, newest release first; undated models keep their listed order at the end.
const modelsNewestFirst = (lab) => Object.entries(lab.models)
  .map(([name, data], i) => ({ name, data, i }))
  .sort((a, b) => {
    const ra = a.data.released || '';
    const rb = b.data.released || '';
    if (ra && rb && ra !== rb) return rb.localeCompare(ra);
    if (!ra !== !rb) return ra ? -1 : 1;
    return a.i - b.i;
  });

// The lab focus view is linkable as #focus/<labId>.
const focusLabFromHash = () => {
  const [head, labId] = window.location.hash.slice(1).split('/');
  return head === 'focus' && labsData[labId] ? labId : null;
};

const categoryLabels = {
  private: "Private Organizations",
  public: "Government Agencies",
  other: "Other",
};

const Chevron = ({ size = 10 }) => (
  <svg className="stt-chevron" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

// Accordion item for the Analysis tab
function AccordionItem({ item, index, isOpen, onToggle }) {
  const contentRef = useRef(null);
  const [maxHeight, setMaxHeight] = useState('0px');

  useEffect(() => {
    if (contentRef.current) {
      setMaxHeight(isOpen ? `${contentRef.current.scrollHeight}px` : '0px');
    }
  }, [isOpen]);

  return (
    <li className={`stt-acc-item${isOpen ? ' is-open' : ''}`}>
      <button className="stt-acc-head" onClick={onToggle} aria-expanded={!!isOpen}>
        <span className="stt-acc-num">{String(index + 1).padStart(2, '0')}</span>
        <span className="stt-acc-title">{item.title}</span>
        <Chevron size={12} />
      </button>
      <div ref={contentRef} className="stt-collapse" style={{ maxHeight }}>
        <div className="stt-acc-body notes-html" dangerouslySetInnerHTML={{ __html: item.content }} />
      </div>
    </li>
  );
}

export default function SafetyTestingTracker() {
  const [selectedModels, setSelectedModels] = useState(() =>
    Object.fromEntries(
      Object.entries(labsData).map(([id, lab]) => [id, Object.keys(lab.models)[0]])
    )
  );
  const [highlightedEvaluator, setHighlightedEvaluator] = useState(null);
  // 'compare' shows one selected model per lab; 'focus' shows every model of focusLab.
  const [gridView, setGridView] = useState(() => (focusLabFromHash() ? 'focus' : 'compare'));
  const [focusLab, setFocusLab] = useState(() => focusLabFromHash() || Object.keys(labsData)[0]);
  const gridScrollRef = useRef(null);
  // The entry or release note whose detail panel is open (see EntryGrid.jsx)
  const [panel, setPanel] = useState(null);
  const openPanel = useCallback((item) => setPanel(prev => (prev?.key === item.key ? null : item)), []);
  const closePanel = useCallback((returnFocus) => {
    if (returnFocus) panel?.anchor.focus({ preventScroll: true });
    setPanel(null);
  }, [panel]);
  const [gridEdges, setGridEdges] = useState({ start: true, end: true });
  const [notesOpen, setNotesOpen] = useState(false);
  const notesRef = useRef(null);
  const [notesMaxHeight, setNotesMaxHeight] = useState('0px');
  // The tab lives in the URL hash (#data, #analysis, #data/<view>) so it can be linked to.
  // The dashboard has no hash, except #focus/<labId> in the lab focus view.
  const [activeTab, setActiveTabState] = useState(() => {
    const id = window.location.hash.slice(1).split('/')[0];
    return tabs.some(t => t.id === id) ? id : 'dashboard';
  });
  const setActiveTab = (id) => {
    setActiveTabState(id);
    if (id !== 'dashboard') window.history.replaceState(null, '', `#${id}`);
  };

  useEffect(() => {
    if (activeTab !== 'dashboard') return;
    const { pathname, search } = window.location;
    window.history.replaceState(null, '', gridView === 'focus' ? `#focus/${focusLab}` : pathname + search);
  }, [activeTab, gridView, focusLab]);
  const [openAccordions, setOpenAccordions] = useState({});
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('darkMode');
      if (saved !== null) return saved === 'true';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Revision notice: dismissible, but only for the current browser session
  const [noticeOpen, setNoticeOpen] = useState(() => {
    try { return sessionStorage.getItem('revisionNoticeDismissed') !== 'true'; } catch { return true; }
  });
  const dismissNotice = () => {
    setNoticeOpen(false);
    try { sessionStorage.setItem('revisionNoticeDismissed', 'true'); } catch { /* storage unavailable */ }
  };

  const notesFull = siteConfig?.notesFull || "";

  useEffect(() => {
    if (notesRef.current) {
      setNotesMaxHeight(notesOpen ? `${notesRef.current.scrollHeight}px` : '0px');
    }
  }, [notesOpen, notesFull]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  // Tracks whether the grid can scroll further left/right, for the arrow buttons.
  const updateGridEdges = useCallback(() => {
    const el = gridScrollRef.current;
    if (!el) return;
    setGridEdges({
      start: el.scrollLeft <= 1,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
    });
  }, []);

  // Start each lab at its newest model.
  useEffect(() => {
    if (gridScrollRef.current) gridScrollRef.current.scrollLeft = 0;
    updateGridEdges();
  }, [gridView, focusLab, activeTab, updateGridEdges]);

  useEffect(() => {
    window.addEventListener('resize', updateGridEdges);
    return () => window.removeEventListener('resize', updateGridEdges);
  }, [updateGridEdges]);

  // Scroll by one screenful of model columns (everything right of the sticky domain column).
  const scrollGrid = (dir) => {
    const el = gridScrollRef.current;
    if (!el) return;
    const corner = el.querySelector('.stt-grid-corner');
    el.scrollBy({ left: dir * (el.clientWidth - (corner?.offsetWidth || 0)), behavior: 'smooth' });
  };

  const handleModelChange = (labId, model) => {
    setSelectedModels(prev => ({ ...prev, [labId]: model }));
  };

  const toggleAccordion = (id) => {
    setOpenAccordions(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Export functions - exports ALL data, not just current view
  const exportToCSV = useCallback(() => {
    const rows = [];

    // Header row
    rows.push(['Lab', 'Release', 'Released', 'ECI', 'Lab\'s Top Model', 'Overall Frontier', 'Evaluation Domain', 'Evaluators', 'Scope', 'Tested On', 'Recurring Evaluators', 'Sources', 'Basis', 'Notes', 'Release Note']);

    // Iterate through all labs, all models, all categories
    Object.entries(labsData).forEach(([labId, lab]) => {
      Object.entries(lab.models).forEach(([modelName, modelData]) => {
        testCategories.forEach(category => {
          const tests = modelData[category.id] || [];
          const info = releaseInfo(labId, modelName);
          const release = [lab.name, modelName, modelData.released, info.eci ?? '', info.labTop ? 'Yes' : 'No', info.overallFrontier ? 'Yes' : 'No'];
          if (tests.length > 0) {
            rows.push([
              ...release,
              category.name,
              tests.map(t => t.evaluator).join('; '),
              tests.some(t => t.scope) ? tests.map(t => t.scope || '-').join('; ') : '',
              tests.some(t => t.testedOn) ? tests.map(t => t.testedOn || '-').join('; ') : '',
              tests.filter(t => t.recurring).map(t => t.evaluator).join('; ') || '',
              tests.map(t => (t.source2 ? `${t.source} ; ${t.source2}` : t.source)).join(' | '),
              tests.map(t => basisOf(t).name).join('; '),
              tests.some(t => t.note) ? tests.map(t => t.note || '-').join(' | ') : '',
              modelData.releaseNote || ''
            ]);
          } else {
            rows.push([
              ...release,
              category.name,
              '',
              '',
              '',
              '',
              '',
              '',
              '',
              modelData.releaseNote || ''
            ]);
          }
        });
      });
    });

    const csvContent = [
      `"3P Evals Monitor - Complete Data Export"`,
      `"Generated: ${new Date().toLocaleDateString()}"`,
      `"Total Labs: ${Object.keys(labsData).length}"`,
      `"ECI: Epoch AI, CC BY 4.0, scores as of ${ECI_DATE}"`,
      `"Total Releases: ${Object.values(labsData).reduce((acc, lab) => acc + Object.keys(lab.models).length, 0)}"`,
      '',
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `3p-eval-monitor-data-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  }, []);

  const labEntries = Object.entries(labsData);
  const focusModels = modelsNewestFirst(labsData[focusLab]);

  // Evaluator filter chip
  const EvaluatorButton = ({ name }) => {
    const isActive = highlightedEvaluator === name;
    return (
      <button
        className="stt-chip"
        aria-pressed={isActive}
        style={{ '--ev': getEvaluatorColor(name) }}
        onClick={() => setHighlightedEvaluator(isActive ? null : name)}
      >
        <span className="stt-swatch" aria-hidden="true" />
        {name}
      </button>
    );
  };

  // Lab column header
  // (These two are called as functions, not rendered as components, so opening a panel
  // doesn't remount them and lose keyboard focus.)
  const labHeaderCell = ({ labId, lab }) => {
    const modelData = lab.models[selectedModels[labId]] || {};
    return (
      <div key={labId} className="stt-lab-head" style={{ '--lab': getLabColor(labId, lab) }}>
        <div className="stt-lab-name">{lab.name}</div>
        <select
          className="stt-select"
          value={selectedModels[labId]}
          onChange={(e) => handleModelChange(labId, e.target.value)}
          aria-label={`${lab.name} model`}
        >
          {Object.keys(lab.models).map(model => (
            <option key={model} value={model}>{model}</option>
          ))}
        </select>
        <ReleaseLinks release={selectedModels[labId]} data={modelData} openKey={panel?.key} onOpen={openPanel} />
      </div>
    );
  };

  // Model column header (lab focus view)
  const modelHeaderCell = ({ labId, lab, name, data }) => (
    <div key={name} className="stt-lab-head stt-model-head" style={{ '--lab': getLabColor(labId, lab) }}>
      <div className="stt-lab-name">{name}</div>
      <div className="stt-model-meta">
        {data.released ? fmtReleased(data.released) : 'Release date not listed'}
        {releaseInfo(labId, name).labTop && <span className="stt-model-tag">Lab’s top model</span>}
        {releaseInfo(labId, name).overallFrontier && <span className="stt-model-tag">Overall frontier</span>}
      </div>
      <ReleaseLinks release={name} data={data} openKey={panel?.key} onOpen={openPanel} />
    </div>
  );

  // Eval domain row label
  const CategoryLabel = ({ category }) => (
    <div className="stt-cat">
      <div className="stt-cat-name">{category.name}</div>
      <div className="stt-cat-desc">{category.description}</div>
    </div>
  );

  return (
    <div className="stt">
      {noticeOpen && (
        <div className="stt-notice no-print" role="status">
          <div className="stt-bar-inner">
            <p>
              <strong>Note:</strong> This site is currently undergoing substantial revisions.
              Some data and features may be incomplete or change without notice.
            </p>
            <button className="stt-notice-close" onClick={dismissNotice} aria-label="Dismiss notice">
              ×
            </button>
          </div>
        </div>
      )}
      {/* Site bar: wordmark, tabs, theme toggle */}
      <div className="stt-sitebar no-print">
        <div className="stt-bar-inner">
          <button
            className="stt-brand"
            onClick={() => setActiveTab('dashboard')}
            aria-label={`${siteConfig.title}: go to Dashboard`}
          >
            <span className="stt-brand-mark" aria-hidden="true" />
            <span className="stt-brand-name">{siteConfig.title}</span>
          </button>
          <nav className="stt-tabs" role="tablist" aria-label="Sections">
            {tabs.map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                className="stt-tab"
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>
          <button
            className="stt-icon-btn"
            onClick={() => setDarkMode(prev => !prev)}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4.5" />
                <line x1="12" y1="2" x2="12" y2="4" />
                <line x1="12" y1="20" x2="12" y2="22" />
                <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
                <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
                <line x1="2" y1="12" x2="4" y2="12" />
                <line x1="20" y1="12" x2="22" y2="12" />
                <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
                <line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Page header on a tinted band */}
      <header className="stt-masthead">
        <div className="stt-bar-inner stt-masthead-inner">
          <h1 className="stt-title">{siteConfig.title}</h1>
          <p className="stt-subtitle">{siteConfig.subtitle}</p>
          <div className="stt-meta">
            <span>
              Last updated: <span className="stt-meta-strong">{siteConfig.lastUpdated}</span>
            </span>
            {siteConfig.dataSource && <span>{siteConfig.dataSource}</span>}
            <button className="stt-meta-btn no-print" onClick={exportToCSV}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export data
            </button>
          </div>
        </div>
      </header>

      <div className="stt-inner">
        <main>
          {/* Dashboard Tab Content */}
          {activeTab === 'dashboard' && (
            <>
              <h2 className="stt-page-title">Third-Party Evaluations Dashboard</h2>

              {/* Notes Section */}
              <div className={`stt-notes no-print${notesOpen ? ' is-open' : ''}`}>
                <div
                  className="stt-notes-head"
                  onClick={() => setNotesOpen(o => !o)}
                  role="button"
                  tabIndex={0}
                  aria-expanded={notesOpen}
                  onKeyDown={(e) => e.key === 'Enter' && setNotesOpen(o => !o)}
                >
                  <span className="stt-notes-title">Methodology, Scope, and Definitions</span>
                  <button
                    className="stt-text-btn"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.stopPropagation();
                      setNotesOpen(o => !o);
                    }}
                  >
                    {notesOpen ? 'Collapse' : 'Expand'}
                    <Chevron />
                  </button>
                </div>
                <div ref={notesRef} className="stt-collapse" style={{ maxHeight: notesMaxHeight }}>
                  <div className="stt-notes-body notes-html" dangerouslySetInnerHTML={{ __html: notesFull }} />
                </div>
              </div>

              {/* Evaluators Section */}
              <section className="stt-evaluators no-print">
                <div className="stt-section-head">
                  <h2 className="stt-section-title">Evaluators</h2>
                  <p className="stt-section-sub">Select an evaluator to highlight their engagements</p>
                </div>
                <div className="stt-eval-groups">
                  {Object.entries(evaluatorOrder).map(([category, evaluatorList]) => (
                    <div key={category} className="stt-eval-group">
                      <div className="stt-eval-group-label">{categoryLabels[category]}</div>
                      <div className="stt-chips">
                        {evaluatorList.map(name => (
                          <EvaluatorButton key={name} name={name} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* View toggle and legend */}
              <div className="stt-toolbar">
                <div className="stt-seg no-print" role="group" aria-label="Grid view">
                  <button aria-pressed={gridView === 'compare'} onClick={() => setGridView('compare')}>Compare labs</button>
                  <button aria-pressed={gridView === 'focus'} onClick={() => setGridView('focus')}>Lab focus</button>
                </div>
                <ul className="stt-legend">
                  <li><span className="stt-recurring-dot" />Recurring engagement</li>
                  <li><InferredIcon />Inferred, not directly stated</li>
                  <li><span className="stt-empty-swatch" />No third-party engagement found</li>
                </ul>
              </div>

              {gridView === 'focus' && (
                <div className="stt-focus-bar no-print">
                  <div className="stt-chips" role="group" aria-label="Lab">
                    {labEntries.map(([labId, lab]) => (
                      <button
                        key={labId}
                        className="stt-chip"
                        aria-pressed={focusLab === labId}
                        style={{ '--ev': getLabColor(labId, lab) }}
                        onClick={() => setFocusLab(labId)}
                      >
                        <span className="stt-swatch" aria-hidden="true" />
                        {lab.name}
                      </button>
                    ))}
                  </div>
                  <div className="stt-focus-nav">
                    <span className="stt-focus-count">
                      {focusModels.length} release{focusModels.length === 1 ? '' : 's'}, newest first
                    </span>
                    <button className="stt-icon-btn stt-arrow-btn" onClick={() => scrollGrid(-1)} disabled={gridEdges.start} aria-label="Newer models">
                      <Chevron size={14} />
                    </button>
                    <button className="stt-icon-btn stt-arrow-btn is-next" onClick={() => scrollGrid(1)} disabled={gridEdges.end} aria-label="Older models">
                      <Chevron size={14} />
                    </button>
                  </div>
                </div>
              )}

              <p className="stt-grid-hint no-print">Select an entry for its scope, basis, notes, and source.</p>

              {/* Main Data Grid */}
              <section className="stt-grid-wrap">
                <div
                  ref={gridScrollRef}
                  className={`stt-grid-scroll${gridView === 'focus' ? ' is-focus' : ''}`}
                  onScroll={updateGridEdges}
                >
                  {gridView === 'compare' ? (
                    <div className="stt-grid" style={{ '--lab-count': labEntries.length }}>
                      {/* Header Row */}
                      <div className="stt-grid-corner">Eval Domain</div>
                      {labEntries.map(([labId, lab]) => (
                        labHeaderCell({ labId, lab })
                      ))}

                      {/* Data Rows */}
                      {testCategories.map(category => (
                        <React.Fragment key={category.id}>
                          <CategoryLabel category={category} />
                          {labEntries.map(([labId]) => (
                            <DataCell
                              key={labId}
                              tests={labsData[labId].models[selectedModels[labId]]?.[category.id]}
                              release={selectedModels[labId]}
                              category={category}
                              highlighted={highlightedEvaluator}
                              openKey={panel?.key}
                              onOpen={openPanel}
                            />
                          ))}
                        </React.Fragment>
                      ))}
                    </div>
                  ) : (
                    // Columns are sized so the same number fit on screen as in the compare view.
                    <div
                      className="stt-grid stt-grid-focus"
                      style={{ '--lab-count': labEntries.length, '--model-count': focusModels.length }}
                    >
                      <div className="stt-grid-corner">Eval Domain</div>
                      {focusModels.map(m => (
                        modelHeaderCell({ labId: focusLab, lab: labsData[focusLab], name: m.name, data: m.data })
                      ))}

                      {testCategories.map(category => (
                        <React.Fragment key={category.id}>
                          <CategoryLabel category={category} />
                          {focusModels.map(m => (
                            <DataCell
                              key={m.name}
                              tests={m.data[category.id]}
                              release={m.name}
                              category={category}
                              highlighted={highlightedEvaluator}
                              openKey={panel?.key}
                              onOpen={openPanel}
                            />
                          ))}
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          {/* Analysis Tab Content */}
          {activeTab === 'analysis' && (
            <section className="stt-analysis">
              <h2 className="stt-page-title">Key Insights/Analysis</h2>
              <ol className="stt-accordion">
                {analysisContent.analysisInsights.map((item, index) => (
                  <AccordionItem
                    key={item.id}
                    item={item}
                    index={index}
                    isOpen={openAccordions[item.id]}
                    onToggle={() => toggleAccordion(item.id)}
                  />
                ))}
              </ol>
            </section>
          )}

          {/* Data Tab Content */}
          {activeTab === 'data' && <DataTab />}
        </main>

        {panel && <DetailPanel item={panel} onClose={closePanel} />}

        {/* Footer */}
        <footer className="stt-footer">
          <div className="stt-footer-brand">
            <span className="stt-brand-mark" aria-hidden="true" />
            {siteConfig.title}
          </div>

          <div className="stt-footer-credit">
            <div>
              Created and maintained by{' '}
              <a
                href="https://www.skellydotcom.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Spencer Kelly on LinkedIn"
              >
                Spencer Kelly
              </a>.
            </div>
            <div>This website was built using Claude Code but all of the data entry/analysis is done and/or confirmed by me, a human.</div>
          </div>
        </footer>
      </div>
    </div>
  );
}
