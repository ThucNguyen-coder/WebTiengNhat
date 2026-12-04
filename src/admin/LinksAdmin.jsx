import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, PencilSimple, Trash, Check, X, Eye, ArrowSquareOut, ArrowClockwise } from '@phosphor-icons/react';
import * as api from '../lib/contentAdmin';
import { PARTS, SKILLS, partById, skillById, groupByLesson, urlProblem, linkKind, KIND_LABEL } from '../lib/links';
import { StatusChip, Field } from './shared';

const PART_KEY = 'konnichiwa-admin-links-part';
const lessonName = (part, lesson) => (lesson === null ? `${partById(part)?.common || 'Mục chung'} (không số bài)` : `Bài ${lesson}`);

// "Lộ trình" tab: links to the center's videos and forms, by part and lesson. Teachers and admins.
export default function LinksAdmin({ flash, setError }) {
  const [rows, setRows] = useState(null);
  const [part, setPart] = useState(() => {
    try { return sessionStorage.getItem(PART_KEY) || 'N5'; } catch { return 'N5'; }
  });
  const [lesson, setLesson] = useState('all'); // all | chung | "12"
  const [form, setForm] = useState(null); // null | { id?: string } (id = editing that link, none = new)
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setRows(await api.loadLinks());
    } catch (e) {
      setError(api.explain(e));
      setRows([]);
    }
  }, [setError]);
  useEffect(() => { load(); }, [load]);

  const run = useCallback(async (fn, done) => {
    try {
      await fn();
      await load();
      if (done) flash(done);
      return true;
    } catch (e) {
      setError(api.explain(e));
      return false;
    }
  }, [load, flash, setError]);

  const pickPart = (p) => {
    setPart(p);
    setLesson('all');
    setForm(null);
    try { sessionStorage.setItem(PART_KEY, p); } catch { /* blocked */ }
  };

  const p = partById(part);
  const inPart = useMemo(() => (rows || []).filter((r) => r.part === part), [rows, part]);
  const lessonOptions = useMemo(() => {
    const set = new Set(inPart.map((r) => r.lesson).filter((n) => n !== null));
    if (p.from) for (let n = p.from; n <= p.to; n += 1) set.add(n);
    return [...set].sort((a, b) => a - b);
  }, [inPart, p]);
  const shown = inPart.filter((r) => lesson === 'all' || (lesson === 'chung' ? r.lesson === null : r.lesson === Number(lesson)));
  const groups = groupByLesson(shown);
  const drafts = shown.filter((r) => r.status !== 'published');
  const editing = form?.id ? (rows || []).find((r) => r.id === form.id) : null;

  const save = async (fields) => {
    if (editing) {
      const ok = await run(() => api.updateLink(editing.id, fields), 'Đã lưu link.');
      if (ok) setForm(null);
      return ok;
    }
    const same = (rows || []).filter((r) => r.part === fields.part && r.lesson === fields.lesson);
    const sort = (Math.max(0, ...same.map((r) => r.sort_order)) || 0) + 10;
    const ok = await run(() => api.insertLink({ ...fields, sort_order: sort }),
      `Đã thêm "${fields.title}" vào ${lessonName(fields.part, fields.lesson)}${fields.status === 'published' ? '' : ' (bản nháp)'}.`);
    if (ok) setForm(null);
    return ok;
  };

  return (
    <section className="panel">
      <div className="ad-row-head">
        <h2>Lộ trình {rows ? `(${rows.length} link)` : ''}</h2>
        <span className="ad-word-tools">
          <button className="btn btn--sm" onClick={() => { setRows(null); load(); }}>
            <ArrowClockwise size={18} weight="bold" aria-hidden="true" />Tải lại
          </button>
          <button className="btn btn--shu btn--sm" onClick={() => setForm({})} disabled={!rows}>
            <Plus size={18} weight="bold" aria-hidden="true" />Thêm link
          </button>
        </span>
      </div>
      <p className="muted small">
        Link video, Google Form, Drive của trung tâm cho trang <a href="#/lo-trinh">Lộ trình</a>, xếp theo phần và bài.
        Link YouTube mở ngay trên web; link khác mở ở tab mới.
      </p>

      <div className="lk-filters">
        <label>
          <span>Phần</span>
          <select value={part} onChange={(e) => pickPart(e.target.value)}>
            {PARTS.map((x) => (
              <option key={x.id} value={x.id}>{x.label} ({(rows || []).filter((r) => r.part === x.id).length})</option>
            ))}
          </select>
        </label>
        <label>
          <span>Bài</span>
          <select value={lesson} onChange={(e) => setLesson(e.target.value)}>
            <option value="all">Tất cả</option>
            <option value="chung">{p.common} (không số bài)</option>
            {lessonOptions.map((n) => <option key={n} value={String(n)}>Bài {n}</option>)}
          </select>
        </label>
        {drafts.length > 0 && (
          <button
            className="btn btn--matcha btn--sm" disabled={busy}
            onClick={async () => {
              setBusy(true);
              await run(() => api.publishLinks(drafts.map((r) => r.id)), `Đã xuất bản ${drafts.length} link.`);
              setBusy(false);
            }}
          >
            <Eye size={18} weight="bold" aria-hidden="true" />Xuất bản {drafts.length} link nháp
          </button>
        )}
      </div>

      {form && !form.id && (
        <LinkForm
          rows={rows || []}
          initial={{ part, lesson: /^\d+$/.test(lesson) ? Number(lesson) : null }}
          onSave={save}
          onCancel={() => setForm(null)}
        />
      )}

      {!rows ? (
        <p className="muted">Đang tải…</p>
      ) : groups.length === 0 ? (
        <p className="muted">{lesson === 'all' ? `Phần ${p.label} chưa có link nào.` : 'Bài này chưa có link nào.'} Bấm "Thêm link" để thêm.</p>
      ) : (
        groups.map((g) => (
          <div key={String(g.lesson)} className="lk-group">
            <h3>{lessonName(part, g.lesson)} <small className="muted">({g.items.length})</small></h3>
            <ul className="lk-list">
              {g.items.map((r) => (
                <li key={r.id} className="lk-item">
                  {editing?.id === r.id ? (
                    <LinkForm rows={rows} link={r} onSave={save} onCancel={() => setForm(null)} />
                  ) : (
                    <LinkRow
                      r={r}
                      onEdit={() => setForm({ id: r.id })}
                      onToggle={() => run(() => api.updateLink(r.id, { status: r.status === 'published' ? 'draft' : 'published' }),
                        r.status === 'published' ? `Đã ẩn "${r.title}".` : `Đã cho hiện "${r.title}".`)}
                      onDelete={() => run(() => api.deleteLink(r.id), `Đã xóa "${r.title}".`)}
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}

function LinkRow({ r, onEdit, onToggle, onDelete }) {
  const [confirm, setConfirm] = useState(false);
  const s = skillById(r.skill);
  return (
    <div className="lk-row">
      <span className={`ad-chip lk-skill tone-${s.tone}`}>{s.label}</span>
      <span className="lk-text">
        <strong>{r.title}</strong>
        <a href={r.url} target="_blank" rel="noopener noreferrer" className="lk-url">
          {r.url}<ArrowSquareOut size={14} weight="bold" aria-hidden="true" /><span className="sr-only"> (mở trong tab mới)</span>
        </a>
      </span>
      <button className="ad-chip-btn" onClick={onToggle} title="Bấm để ẩn hoặc hiện" aria-label={`${r.title}: ${r.status === 'published' ? 'đã xuất bản, bấm để ẩn' : 'bản nháp, bấm để xuất bản'}`}>
        <StatusChip status={r.status} />
      </button>
      {confirm ? (
        <span className="ad-word-tools" role="group" aria-label={`Xác nhận xóa ${r.title}`}>
          <button className="btn btn--shu btn--sm" onClick={onDelete} autoFocus>Xóa hẳn</button>
          <button className="btn btn--ghost btn--sm" onClick={() => setConfirm(false)}>Thôi</button>
        </span>
      ) : (
        <span className="ad-word-tools">
          <button className="icon-btn" onClick={onEdit} aria-label={`Sửa ${r.title}`}><PencilSimple size={18} weight="bold" aria-hidden="true" /></button>
          <button className="icon-btn" onClick={() => setConfirm(true)} aria-label={`Xóa ${r.title}`}><Trash size={18} weight="bold" aria-hidden="true" /></button>
        </span>
      )}
    </div>
  );
}

function LinkForm({ rows, link, initial, onSave, onCancel }) {
  const [f, setF] = useState(() => ({
    part: link?.part || initial?.part || 'N5',
    lesson: link ? (link.lesson ?? '') : (initial?.lesson ?? ''),
    skill: link?.skill || 'bai-hoc',
    title: link?.title || '',
    url: link?.url || '',
    published: link ? link.status === 'published' : true,
  }));
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));

  const p = partById(f.part);
  const skill = skillById(f.skill);
  const lessonText = String(f.lesson).trim();
  const lessonNum = lessonText === '' ? null : Number(lessonText);
  const url = f.url.trim();

  const errors = {};
  if (lessonText !== '' && !(/^\d+$/.test(lessonText) && lessonNum >= 1 && lessonNum <= 99)) errors.lesson = 'Số bài là số từ 1 đến 99, hoặc để trống';
  if (f.title.trim().length > 120) errors.title = 'Tiêu đề quá dài (tối đa 120 ký tự)';
  const up = urlProblem(url);
  if (up) errors.url = up;
  else if (!errors.lesson && rows.some((r) => r.id !== link?.id && r.part === f.part && r.lesson === lessonNum && r.skill === f.skill && r.url === url)) {
    errors.url = `${lessonName(f.part, lessonNum)} đã có link này ở mục ${skill.label}`;
  }
  const invalid = Object.keys(errors).length > 0;

  // Link problems show while typing (once something is pasted); a missing link only after pressing save.
  const urlMsg = (url || tried) ? errors.url : '';
  const lessonMsg = errors.lesson && (tried || lessonText) ? errors.lesson : '';
  let lessonHint = p.from ? `${p.label}: bài ${p.from}–${p.to}. Để trống nếu là mục chung của cả phần.` : 'Để trống nếu là mục chung của cả phần.';
  if (!errors.lesson && p.from && lessonNum !== null && (lessonNum < p.from || lessonNum > p.to)) {
    lessonHint = `Lưu ý: bài ${lessonNum} nằm ngoài ${p.label} (bài ${p.from}–${p.to}).`;
  }
  const kind = !errors.url && url ? linkKind(url) : '';
  const urlHint = kind === 'video' ? 'Video YouTube: học viên xem ngay trên web.' : kind ? `${KIND_LABEL[kind]}: học viên mở ở tab mới.` : 'Dán link bắt đầu bằng https://';

  const submit = async (e) => {
    e.preventDefault();
    setTried(true);
    if (invalid) return;
    setBusy(true);
    await onSave({
      part: f.part,
      lesson: lessonNum,
      skill: f.skill,
      title: f.title.trim() || skill.title,
      url,
      status: f.published ? 'published' : 'draft',
    });
    setBusy(false);
  };

  return (
    <form className={`lk-form${link ? ' is-edit' : ''}`} onSubmit={submit} noValidate aria-label={link ? `Sửa link ${link.title}` : 'Thêm link mới'}>
      {!link && <h3>Link mới</h3>}
      <div className="lk-grid">
        <Field label="Phần">
          {(a) => (
            <select {...a} value={f.part} onChange={(e) => set('part', e.target.value)}>
              {PARTS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
            </select>
          )}
        </Field>
        <Field label="Số bài" error={lessonMsg} hint={lessonHint}>
          {(a) => (
            <input {...a} inputMode="numeric" value={f.lesson} placeholder="Trống = mục chung" maxLength={2} onChange={(e) => set('lesson', e.target.value)} />
          )}
        </Field>
        <Field label="Kỹ năng">
          {(a) => (
            <select {...a} value={f.skill} onChange={(e) => set('skill', e.target.value)}>
              {SKILLS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
            </select>
          )}
        </Field>
        <Field label="Tiêu đề" error={errors.title} hint={`Để trống thì dùng "${skill.title}"`}>
          {(a) => (
            <input {...a} value={f.title} placeholder={skill.title} maxLength={120} autoFocus={!!link} onChange={(e) => set('title', e.target.value)} />
          )}
        </Field>
        <Field label="Link" error={urlMsg} hint={urlHint} className="lk-span">
          {(a) => (
            <input
              {...a} type="url" inputMode="url" value={f.url} placeholder="https://youtu.be/..." maxLength={500}
              autoFocus={!link} onChange={(e) => set('url', e.target.value)}
            />
          )}
        </Field>
      </div>
      <label className="ad-publish">
        <input type="checkbox" className="switch" checked={f.published} onChange={(e) => set('published', e.target.checked)} />
        <span>
          <strong>Cho học viên thấy</strong>
          <small>Tắt thì link là bản nháp, chỉ giáo viên thấy.</small>
        </span>
      </label>
      <div className="ad-actions">
        <button className="btn btn--ai btn--sm" type="submit" disabled={busy}>
          {link ? <Check size={18} weight="bold" aria-hidden="true" /> : <Plus size={18} weight="bold" aria-hidden="true" />}
          {busy ? 'Đang lưu…' : link ? 'Lưu' : 'Thêm link'}
        </button>
        <button className="btn btn--ghost btn--sm" type="button" onClick={onCancel}>
          <X size={18} weight="bold" aria-hidden="true" />Hủy
        </button>
      </div>
    </form>
  );
}
