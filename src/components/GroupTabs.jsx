// Tabs for topic groups (Minna N5 / Minna N4 / Chủ đề bổ sung), shared by the map and the vocabulary book.
// Hidden when there is only one group.
import { useRef } from 'react';
import './groupTabs.css';

export default function GroupTabs({ groups, value, onChange, label, panelId }) {
  const refs = useRef({});
  if (groups.length < 2) return null;
  const current = groups.find((g) => g.key === value) || groups[0];

  const onKey = (e) => {
    const i = groups.findIndex((g) => g.key === current.key);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: groups.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = groups[(to + groups.length) % groups.length];
    onChange(next.key);
    refs.current[next.key]?.focus();
  };

  return (
    <div className="gt">
      <div className="gt-tabs" role="tablist" aria-label={label} onKeyDown={onKey}>
        {groups.map((g) => (
          <button
            key={g.key}
            ref={(el) => { refs.current[g.key] = el; }}
            type="button"
            role="tab"
            id={`gt-tab-${g.key}`}
            aria-selected={g.key === current.key}
            aria-controls={panelId}
            tabIndex={g.key === current.key ? 0 : -1}
            className="gt-tab"
            onClick={() => onChange(g.key)}
          >
            {g.label}
          </button>
        ))}
      </div>
      <p className="gt-hint">
        {current.hint} <span className="gt-count">{current.topics.length} chủ đề</span>
      </p>
    </div>
  );
}
