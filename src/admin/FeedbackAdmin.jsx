import { useCallback, useEffect, useMemo, useState } from 'react';
import { Trash, ArrowClockwise } from '@phosphor-icons/react';
import * as api from '../lib/contentAdmin';
import { KINDS, kindLabel } from '../lib/feedback';

const STATUSES = [
  { id: 'new', label: 'Mới' },
  { id: 'seen', label: 'Đã xem' },
  { id: 'fixed', label: 'Đã sửa' },
];

const when = (iso) => new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

// Short, readable device name from the user agent ("iPhone · Safari", "Windows · Chrome").
function deviceName(ua = '') {
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android'
    : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Máy khác';
  const br = /Edg\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox'
    : /Safari\//.test(ua) ? 'Safari' : 'Trình duyệt khác';
  return `${os} · ${br}`;
}

// Inbox of what users sent with the "Góp ý" button. Admins only (enforced by the database too).
export default function FeedbackAdmin({ flash, setError }) {
  const [rows, setRows] = useState(null);
  const [kind, setKind] = useState('all');
  const [status, setStatus] = useState('open'); // open = new + seen
  const [confirm, setConfirm] = useState('');

  const load = useCallback(async () => {
    try {
      setRows(await api.listFeedback());
    } catch (e) {
      setError(api.explain(e));
      setRows([]);
    }
  }, [setError]);
  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => (rows || []).filter((r) =>
    (kind === 'all' || r.kind === kind)
    && (status === 'all' || (status === 'open' ? r.status !== 'fixed' : r.status === status))), [rows, kind, status]);
  const fresh = (rows || []).filter((r) => r.status === 'new').length;

  const change = async (r, next) => {
    try {
      await api.setFeedbackStatus(r.id, next);
      setRows((list) => list.map((x) => (x.id === r.id ? { ...x, status: next } : x)));
    } catch (e) { setError(api.explain(e)); }
  };
  const remove = async (r) => {
    try {
      await api.deleteFeedback(r.id);
      setRows((list) => list.filter((x) => x.id !== r.id));
      setConfirm('');
      flash('Đã xóa góp ý.');
    } catch (e) { setError(api.explain(e)); }
  };

  return (
    <section className="panel">
      <div className="ad-row-head">
        <h2>Góp ý {rows ? `(${fresh} mới)` : ''}</h2>
        <button className="btn btn--sm" onClick={() => { setRows(null); load(); }}>
          <ArrowClockwise size={18} weight="bold" aria-hidden="true" />Tải lại
        </button>
      </div>
      <p className="muted small">Người dùng gửi bằng nút "Góp ý" trên web. Chỉ quản trị viên xem được.</p>

      <div className="fbad-filters">
        <label>
          <span className="sr-only">Lọc theo loại</span>
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="all">Mọi loại</option>
            {KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Lọc theo trạng thái</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="open">Chưa sửa</option>
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            <option value="all">Tất cả</option>
          </select>
        </label>
      </div>

      {!rows ? (
        <p className="muted">Đang tải…</p>
      ) : shown.length === 0 ? (
        <p className="muted">{rows.length ? 'Không có góp ý nào khớp bộ lọc.' : 'Chưa có góp ý nào.'}</p>
      ) : (
        <ul className="fbad-list">
          {shown.map((r) => (
            <li key={r.id} className={`fbad-item is-${r.status}`}>
              <div className="fbad-top">
                <span className={`ad-chip fbad-kind fbad-kind--${r.kind}`}>{kindLabel(r.kind)}</span>
                <span className="muted small">{when(r.created_at)}</span>
              </div>
              <p className="fbad-msg">{r.message}</p>
              <dl className="fbad-meta">
                <div><dt>Trang</dt><dd><code>{r.page || '—'}</code></dd></div>
                <div><dt>Máy</dt><dd title={r.device || ''}>{deviceName(r.device)}{r.screen ? ` · ${r.screen}` : ''}</dd></div>
                <div><dt>Email</dt><dd>{r.email ? <span className="fbad-email">{r.email}</span> : '—'}</dd></div>
              </dl>
              <div className="fbad-actions">
                <label>
                  <span className="sr-only">Trạng thái</span>
                  <select value={r.status} onChange={(e) => change(r, e.target.value)}>
                    {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </label>
                {confirm === r.id ? (
                  <span className="ad-word-tools">
                    <button className="btn btn--shu btn--sm" onClick={() => remove(r)}>Xóa</button>
                    <button className="btn btn--ghost btn--sm" onClick={() => setConfirm('')}>Thôi</button>
                  </span>
                ) : (
                  <button className="icon-btn" aria-label="Xóa góp ý này" onClick={() => setConfirm(r.id)}>
                    <Trash size={18} weight="bold" aria-hidden="true" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
