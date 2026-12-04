import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  PlayCircle, BookOpenText, Headphones, ListChecks, PencilLine, ChatsCircle, Microphone, NotePencil, Exam,
  ClipboardText, FolderOpen, Play, CaretRight, ArrowSquareOut, ArrowClockwise, WifiSlash, X, Check, ArrowRight,
} from '@phosphor-icons/react';
import {
  PARTS, SKILLS, skillById, groupByLesson, youtubeInfo, embedUrl, linkKind, KIND_LABEL,
  readLinksCache, fetchPublishedLinks,
} from '../lib/links';
import { authEnabled } from '../lib/supabase';
import { topicById } from '../data/vocab';
import './home.css';
import './roadmap.css';

const SKILL_ICONS = {
  'bai-hoc': PlayCircle,
  'tu-vung': BookOpenText,
  nghe: Headphones,
  'dap-an': ListChecks,
  'renshuu-b': PencilLine,
  kaiwa: ChatsCircle,
  'luyen-kaiwa': Microphone,
  'bai-tap': NotePencil,
  'kiem-tra': ClipboardText,
  'de-thi': Exam,
  'tai-lieu': FolderOpen,
};

const UI_KEY = 'konnichiwa-roadmap-ui';
const DONE_KEY = 'konnichiwa-roadmap-done-v1';
const MAIN_PARTS = ['nhap-mon', 'N5', 'N4', 'luyen-thi'];

function readJson(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null');
    return v && typeof v === 'object' ? v : fallback;
  } catch {
    return fallback;
  }
}
function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ }
}

// Published links: the copy saved in this browser shows at once, then the fresh list replaces it.
// status: loading (nothing yet) | cache (showing the saved copy, fetching) | live | offline (saved copy, fetch failed) | error
function useLinks() {
  const [state, setState] = useState(() => {
    const cached = readLinksCache();
    return { links: cached, status: cached ? 'cache' : 'loading' };
  });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    fetchPublishedLinks()
      .then((links) => alive && setState({ links, status: 'live' }))
      .catch(() => alive && setState((s) => ({ links: s.links, status: s.links ? 'offline' : 'error' })));
    return () => { alive = false; };
  }, [attempt]);
  const retry = useCallback(() => {
    setState((s) => ({ ...s, status: s.links ? 'cache' : 'loading' }));
    setAttempt((n) => n + 1);
  }, []);
  return [state, retry];
}

const lessonName = (part, lesson) => (lesson === null ? part.common : `Bài ${lesson}`);

export default function Roadmap() {
  const [{ links, status }, retry] = useLinks();
  const [ui, setUi] = useState(() => ({ part: 'nhap-mon', skill: 'all', ...readJson(UI_KEY, {}) }));
  const [done, setDone] = useState(() => readJson(DONE_KEY, {}));
  const [video, setVideo] = useState(null); // the item playing in the dialog
  const cardRefs = useRef({});
  const tabRefs = useRef({});

  useEffect(() => { writeJson(UI_KEY, ui); }, [ui]);

  const toggleDone = useCallback((id) => {
    setDone((d) => {
      const next = { ...d };
      if (next[id]) delete next[id];
      else next[id] = Date.now();
      writeJson(DONE_KEY, next);
      return next;
    });
  }, []);

  const all = links || [];
  const tabs = PARTS.filter((p) => MAIN_PARTS.includes(p.id) || all.some((l) => l.part === p.id));
  const part = tabs.find((p) => p.id === ui.part) || tabs[0];

  // Links of this part, plus "Học từ vựng trên web" for every lesson whose topic minna-<n> is published.
  const items = useMemo(() => {
    const own = all.filter((l) => l.part === part.id);
    if (!part.from) return own;
    const lessons = new Set(own.map((l) => l.lesson).filter((n) => n !== null));
    for (let n = part.from; n <= part.to; n += 1) lessons.add(n);
    const extra = [...lessons]
      .filter((n) => topicById(`minna-${n}`))
      .map((n) => ({
        id: `web:minna-${n}`, part: part.id, lesson: n, skill: 'tu-vung', sort_order: -1,
        title: 'Học từ vựng trên web', url: `#/vocab/minna-${n}`, app: true,
      }));
    return [...own, ...extra];
  }, [all, part]);

  const skillsHere = SKILLS.filter((s) => items.some((l) => l.skill === s.id));
  const skill = skillsHere.some((s) => s.id === ui.skill) ? ui.skill : 'all';
  const groups = useMemo(() => groupByLesson(skill === 'all' ? items : items.filter((l) => l.skill === skill)), [items, skill]);
  const doneCount = items.filter((l) => done[l.id]).length;
  const next = groups.find((g) => g.items.some((l) => !done[l.id]));

  const pickPart = (id, focus = false) => {
    setUi((u) => ({ ...u, part: id }));
    if (focus) tabRefs.current[id]?.focus();
  };
  const onTabKey = (e) => {
    const i = tabs.findIndex((p) => p.id === part.id);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pickPart(tabs[(to + tabs.length) % tabs.length].id, true);
  };
  const jumpTo = (lesson) => {
    const el = cardRefs.current[String(lesson)];
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.querySelector('h2')?.focus({ preventScroll: true });
  };

  return (
    <div className="page rm">
      <div className="page-head">
        <div>
          <h1>Lộ trình học</h1>
          <p>
            Học theo giáo trình Minna no Nihongo của trung tâm. Mỗi bài gom đủ video bài học, từ vựng, nghe hiểu và Kaiwa.
            Tick vào mục đã làm để biết mình đang ở đâu (dấu tick lưu trên máy này).
          </p>
        </div>
      </div>

      <div className="rm-tabs" role="tablist" aria-label="Cấp độ" onKeyDown={onTabKey}>
        {tabs.map((p) => (
          <button
            key={p.id}
            ref={(el) => { tabRefs.current[p.id] = el; }}
            type="button"
            role="tab"
            id={`rm-tab-${p.id}`}
            aria-selected={p.id === part.id}
            aria-controls="rm-panel"
            tabIndex={p.id === part.id ? 0 : -1}
            className="rm-tab"
            onClick={() => pickPart(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div id="rm-panel" role="tabpanel" aria-labelledby={`rm-tab-${part.id}`} className="rm-panel">
        {status === 'offline' && (
          <p className="rm-notice" role="status">
            <WifiSlash size={20} weight="bold" aria-hidden="true" />
            <span>Không kết nối được máy chủ, đang xem bản lưu trên máy lần trước.</span>
            <button type="button" className="btn btn--sm" onClick={retry}>
              <ArrowClockwise size={18} weight="bold" aria-hidden="true" />Thử lại
            </button>
          </p>
        )}

        {status === 'loading' && <p className="muted rm-empty" role="status">Đang tải lộ trình…</p>}

        {status === 'error' && (
          <div className="panel rm-empty">
            {authEnabled ? (
              <>
                <p>Chưa tải được lộ trình. Kiểm tra mạng rồi thử lại nhé.</p>
                <button type="button" className="btn btn--ai btn--sm" onClick={retry}>
                  <ArrowClockwise size={18} weight="bold" aria-hidden="true" />Thử lại
                </button>
              </>
            ) : (
              <p>Bản web này chưa kết nối máy chủ nên chưa có lộ trình.</p>
            )}
          </div>
        )}

        {links && (
          <>
            <div className="rm-intro">
              <div className="rm-intro-text">
                <p className="rm-desc">{part.desc}</p>
                {items.length > 0 && (
                  <div className="rm-progress">
                    <div className="bar" aria-hidden="true"><span style={{ width: `${(doneCount / items.length) * 100}%` }} /></div>
                    <span>Đã làm <strong>{doneCount}/{items.length}</strong> mục</span>
                  </div>
                )}
              </div>
              {next && groups.length > 1 && (
                <button type="button" className="btn btn--ai btn--sm rm-next" onClick={() => jumpTo(next.lesson)}>
                  Tiếp tục: {lessonName(part, next.lesson)}
                  <ArrowRight size={18} weight="bold" aria-hidden="true" />
                </button>
              )}
            </div>

            {skillsHere.length > 1 && (
              <div className="rm-filters" role="group" aria-label="Lọc theo kỹ năng">
                <button type="button" className="rm-filter" aria-pressed={skill === 'all'} onClick={() => setUi((u) => ({ ...u, skill: 'all' }))}>
                  Tất cả
                </button>
                {skillsHere.map((s) => {
                  const Icon = SKILL_ICONS[s.id];
                  return (
                    <button
                      key={s.id} type="button" className={`rm-filter tone-${s.tone}`} aria-pressed={skill === s.id}
                      onClick={() => setUi((u) => ({ ...u, skill: u.skill === s.id ? 'all' : s.id }))}
                    >
                      <Icon size={18} weight="bold" aria-hidden="true" />{s.label}
                    </button>
                  );
                })}
              </div>
            )}

            {groups.length === 0 ? (
              <div className="panel rm-empty">
                <p>Phần này trung tâm đang bổ sung. Bạn quay lại sau nhé.</p>
              </div>
            ) : (
              <div className={`rm-cards${groups.length === 1 ? ' is-single' : ''}`}>
                {groups.map((g) => {
                  const n = g.items.filter((l) => done[l.id]).length;
                  const allDone = n === g.items.length;
                  const name = lessonName(part, g.lesson);
                  const hid = `rm-h-${part.id}-${g.lesson ?? 'chung'}`;
                  return (
                    <section
                      key={String(g.lesson)}
                      ref={(el) => { cardRefs.current[String(g.lesson)] = el; }}
                      className={`panel rm-card${allDone ? ' is-done' : ''}`}
                      aria-labelledby={hid}
                    >
                      <div className="rm-card-head">
                        <h2 id={hid} tabIndex={-1}>{name}</h2>
                        <span className="rm-count">
                          {n}/{g.items.length}<span className="sr-only"> mục đã làm</span>
                        </span>
                        {allDone && <span className="hanko rm-stamp" aria-hidden="true">済</span>}
                      </div>
                      <ul className="rm-items">
                        {g.items.map((l) => (
                          <Item
                            key={l.id} item={l} lesson={name} done={!!done[l.id]}
                            onToggle={() => toggleDone(l.id)} onVideo={() => setVideo(l)}
                          />
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {video && (
        <VideoDialog
          item={video}
          lesson={lessonName(part, video.lesson)}
          done={!!done[video.id]}
          onToggle={() => toggleDone(video.id)}
          onClose={() => setVideo(null)}
        />
      )}
    </div>
  );
}

function Item({ item, lesson, done, onToggle, onVideo }) {
  const s = skillById(item.skill);
  const Icon = SKILL_ICONS[s.id];
  const kind = item.app ? 'app' : linkKind(item.url);
  const body = (
    <>
      <span className="rm-icon" aria-hidden="true"><Icon size={22} weight="fill" /></span>
      <span className="rm-text">
        <strong>{item.title}</strong>
        <small>
          {/* the skill only when the title does not already say it ("Video bài học" vs "46 âm cơ bản") */}
          {item.title.toLowerCase().includes(s.label.toLowerCase()) ? '' : `${s.label} · `}{KIND_LABEL[kind]}
        </small>
      </span>
      <span className="rm-go" aria-hidden="true">
        {kind === 'video' ? <Play size={18} weight="fill" /> : kind === 'app' ? <CaretRight size={18} weight="bold" /> : <ArrowSquareOut size={18} weight="bold" />}
      </span>
    </>
  );
  return (
    <li className={`rm-item tone-${s.tone}${done ? ' is-done' : ''}`}>
      <label className="rm-tick">
        <input type="checkbox" checked={done} onChange={onToggle} aria-label={`Đã làm: ${item.title}, ${lesson}`} />
        <span className="rm-tick-box" aria-hidden="true"><Check size={16} weight="bold" /></span>
      </label>
      {kind === 'video' ? (
        <button type="button" className="rm-open" aria-haspopup="dialog" onClick={onVideo}>{body}</button>
      ) : kind === 'app' ? (
        <a className="rm-open" href={item.url}>{body}</a>
      ) : (
        <a className="rm-open" href={item.url} target="_blank" rel="noopener noreferrer">
          {body}<span className="sr-only"> (mở trong tab mới)</span>
        </a>
      )}
    </li>
  );
}

// Native <dialog>: traps focus, Esc closes it. The player is youtube-nocookie.com (no YouTube cookies until play).
function VideoDialog({ item, lesson, done, onToggle, onClose }) {
  const ref = useRef(null);
  const info = youtubeInfo(item.url);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const d = ref.current;
    const before = document.activeElement;
    if (d && !d.open) d.showModal();
    const onCancel = (e) => { e.preventDefault(); closeRef.current(); };
    d?.addEventListener('cancel', onCancel);
    return () => {
      d?.removeEventListener('cancel', onCancel);
      if (d?.open) d.close();
      // back to the button that opened the video
      if (before && before.isConnected) before.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="rm-video"
      aria-labelledby="rm-video-title"
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <div className="rm-video-head">
        <h2 id="rm-video-title">
          <small>{lesson}</small>
          {item.title}
        </h2>
        <button type="button" className="icon-btn" aria-label="Đóng video" onClick={onClose} autoFocus>
          <X size={20} weight="bold" aria-hidden="true" />
        </button>
      </div>
      <div className="rm-frame">
        {info && (
          <iframe
            src={embedUrl(info)}
            title={`Video: ${item.title}, ${lesson}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        )}
      </div>
      <div className="rm-video-foot">
        <button type="button" className={`btn btn--sm${done ? ' btn--matcha' : ''}`} aria-pressed={done} onClick={onToggle}>
          <Check size={18} weight="bold" aria-hidden="true" />{done ? 'Đã làm' : 'Đánh dấu đã làm'}
        </button>
        <a className="btn btn--ghost btn--sm" href={item.url} target="_blank" rel="noopener noreferrer">
          Mở trên YouTube<ArrowSquareOut size={18} weight="bold" aria-hidden="true" />
          <span className="sr-only"> (mở trong tab mới)</span>
        </a>
      </div>
    </dialog>
  );
}
