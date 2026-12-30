import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { evaluators, basisLabels } from '../data';

// The dashboard's cell entries and the detail panel they open.

// Evaluator accent colors live in data/taxonomy.js (evaluators registry)
export const getEvaluatorColor = (name) => evaluators[name]?.color || '#505050';

// Entries without a `basis` have not been checked yet.
export const basisOf = (test) => basisLabels[test.basis] || basisLabels.unreviewed;

export const ExternalIcon = ({ size = 10, className }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="8 7 17 7 17 16" />
  </svg>
);

export const InferredIcon = () => (
  <svg className="stt-inferred-icon" width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 1 9 5 5 9 1 5Z" />
  </svg>
);

// "UK AISI" listed three times in one cell becomes one item holding all three.
const groupByEvaluator = (tests) => {
  const groups = new Map();
  tests.forEach(t => groups.set(t.evaluator, [...(groups.get(t.evaluator) || []), t]));
  return [...groups.entries()];
};

const sourceLabel = (url) => {
  const page = url.match(/#page=(\d+)/);
  return page ? `View source, PDF p. ${page[1]}` : 'View source';
};

// Data cell: one button per evaluator, opening the detail panel
export function DataCell({ tests = [], release, category, highlighted, openKey, onOpen }) {
  if (tests.length === 0) {
    return (
      <div className="stt-cell is-empty">
        <span className="stt-cell-empty">No engagement</span>
      </div>
    );
  }

  return (
    <div className="stt-cell">
      <ul className="stt-entries">
        {groupByEvaluator(tests).map(([evaluator, group]) => {
          const key = [release, category.id, evaluator].join('|');
          const isOpen = openKey === key;
          const state = !highlighted ? '' : highlighted === evaluator ? ' is-match' : ' is-dim';
          return (
            <li key={evaluator}>
              <button
                type="button"
                className={`stt-entry${state}${isOpen ? ' is-open' : ''}`}
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                style={{ '--ev': getEvaluatorColor(evaluator) }}
                onClick={(e) => onOpen({ key, anchor: e.currentTarget, evaluator, tests: group, release, category })}
              >
                <span className="stt-swatch" aria-hidden="true" />
                <span className="stt-entry-name">
                  <span className="stt-entry-label">{evaluator}</span>
                  <span className="stt-entry-marks">
                    {group.length > 1 && (
                      <span className="stt-entry-count">
                        <span aria-hidden="true">×{group.length}</span>
                        <span className="stt-sr">, {group.length} entries</span>
                      </span>
                    )}
                    {group.some(t => t.recurring) && (
                      <span className="stt-recurring-dot" title="Recurring engagement" />
                    )}
                    {group.some(t => t.basis === 'inferred') && (
                      <span className="stt-inferred" title={group.length > 1 ? 'Includes an inferred entry' : 'Inferred'}>
                        <InferredIcon />
                        <span className="stt-sr">, inferred</span>
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Links under a release's name: its documentation, plus a note if there is one
export function ReleaseLinks({ release, data, openKey, onOpen }) {
  const key = `${release}|note`;
  if (!data.systemCard && !data.releaseNote) return null;
  return (
    <div className="stt-doc-links">
      {data.systemCard && (
        <a className="stt-doc-link" href={data.systemCard} target="_blank" rel="noopener noreferrer">
          Documentation
          <ExternalIcon size={9} />
        </a>
      )}
      {data.releaseNote && (
        <button
          type="button"
          className="stt-doc-link stt-note-btn"
          aria-haspopup="dialog"
          aria-expanded={openKey === key}
          onClick={(e) => onOpen({ key, anchor: e.currentTarget, release, releaseNote: data.releaseNote })}
        >
          Release note
        </button>
      )}
    </div>
  );
}

function EntryDetail({ test }) {
  const basis = basisOf(test);
  return (
    <div className="stt-panel-entry">
      <dl>
        {test.scope && (
          <>
            <dt>Scope</dt>
            <dd className="stt-panel-scope">{test.scope}</dd>
          </>
        )}
        {test.testedOn && (
          <>
            <dt>Tested on</dt>
            <dd>{test.testedOn === 'Unspecified' ? 'Model not specified' : test.testedOn}</dd>
          </>
        )}
        <dt>Basis</dt>
        <dd>
          <span className="stt-panel-basis">
            {basis.name}
            {test.basis === 'inferred' && <InferredIcon />}
          </span>
          <span className="stt-panel-basis-desc">{basis.description}</span>
        </dd>
        {test.note && (
          <>
            <dt>Note</dt>
            <dd>{test.note}</dd>
          </>
        )}
      </dl>
      <a className="stt-panel-source" href={test.source} target="_blank" rel="noopener noreferrer">
        {sourceLabel(test.source)}
        <ExternalIcon size={10} />
      </a>
      {test.source2 && (
        <div>
          <a className="stt-panel-source" href={test.source2} target="_blank" rel="noopener noreferrer">
            View second source
            <ExternalIcon size={10} />
          </a>
        </div>
      )}
    </div>
  );
}

const PHONE = '(max-width: 720px)';
const GAP = 8;

// Opens beside the entry that was clicked; on phones it is a sheet at the bottom of the screen.
export function DetailPanel({ item, onClose }) {
  const ref = useRef(null);
  const [isSheet, setIsSheet] = useState(() => window.matchMedia(PHONE).matches);
  const [pos, setPos] = useState(null);

  useLayoutEffect(() => {
    if (isSheet) { setPos({}); return; }
    // Page coordinates, so the panel scrolls with the grid
    const a = item.anchor.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = ref.current;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const right = a.right + GAP;
    const left = right + w + GAP <= vw ? right : Math.max(GAP, a.left - w - GAP);
    const top = Math.max(GAP, Math.min(a.top - 6, vh - h - GAP));
    setPos({ left: left + window.scrollX, top: top + window.scrollY });
  }, [item, isSheet]);

  // Waits for the position, since a hidden panel can't take focus
  const isPlaced = pos !== null;
  useEffect(() => {
    if (isPlaced) ref.current.focus({ preventScroll: true });
  }, [item, isPlaced]);

  useEffect(() => {
    const close = () => onClose(false);
    const onKey = (e) => e.key === 'Escape' && onClose(true);
    // The entry's own click handler toggles the panel, so leave clicks on it alone
    const onDown = (e) => {
      if (!ref.current?.contains(e.target) && !item.anchor.contains(e.target)) close();
    };
    const onFocus = (e) => {
      if (!ref.current?.contains(e.target) && !item.anchor.contains(e.target)) close();
    };
    const mq = window.matchMedia(PHONE);
    const onSize = () => setIsSheet(mq.matches);
    const scroller = item.anchor.closest('.stt-grid-scroll');
    // Compare with the starting values: phones fire resize when the address bar hides, and a
    // scroll that ended just before the click can still report late
    const startWidth = window.innerWidth;
    const startLeft = scroller?.scrollLeft;
    const onResize = () => window.innerWidth !== startWidth && close();
    const onScroll = () => Math.abs(scroller.scrollLeft - startLeft) > 2 && close();
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('focusin', onFocus);
    mq.addEventListener('change', onSize);
    window.addEventListener('resize', onResize);
    scroller?.addEventListener('scroll', onScroll);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('focusin', onFocus);
      mq.removeEventListener('change', onSize);
      window.removeEventListener('resize', onResize);
      scroller?.removeEventListener('scroll', onScroll);
    };
  }, [item, onClose]);

  const title = item.releaseNote ? 'Release note' : item.evaluator;
  const recurring = item.tests?.some(t => t.recurring);

  return createPortal(
    <>
      {isSheet && <div className="stt-panel-backdrop no-print" />}
      <div
        ref={ref}
        className={`stt-panel no-print${isSheet ? ' is-sheet' : ''}`}
        role="dialog"
        aria-labelledby="stt-panel-title"
        tabIndex={-1}
        style={isSheet ? undefined : { ...pos, visibility: pos ? 'visible' : 'hidden' }}
      >
        <div className="stt-panel-head">
          <div>
            <h3 className="stt-panel-title" id="stt-panel-title">
              {item.evaluator && <span className="stt-swatch" style={{ '--ev': getEvaluatorColor(item.evaluator) }} aria-hidden="true" />}
              {title}
            </h3>
            <p className="stt-panel-sub">
              {item.release}{item.category && ` · ${item.category.name}`}
            </p>
            {recurring && <p className="stt-panel-sub"><span className="stt-recurring-dot" /> Recurring engagement</p>}
            {item.category?.isEval === false && <p className="stt-panel-sub">Not counted as an evaluation</p>}
          </div>
          <button type="button" className="stt-icon-btn stt-panel-close" onClick={() => onClose(true)} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="5" y1="5" x2="19" y2="19" />
              <line x1="19" y1="5" x2="5" y2="19" />
            </svg>
          </button>
        </div>
        {item.releaseNote
          ? <p className="stt-panel-note">{item.releaseNote}</p>
          : item.tests.map((test, i) => <EntryDetail key={i} test={test} />)}
      </div>
    </>,
    document.body
  );
}
