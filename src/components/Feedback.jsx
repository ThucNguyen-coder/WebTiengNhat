import { useEffect, useRef, useState } from 'react';
import { NotePencil, X, CheckCircle } from '@phosphor-icons/react';
import { useAuth } from '../lib/auth';
import { KINDS, MAX_LEN, sendFeedback, explainSendError, waitMinutes, feedbackEnabled } from '../lib/feedback';
import './feedback.css';

// "Góp ý" button: `nav` in the desktop sidebar, `icon` in the phone top bar.
export default function FeedbackButton({ variant = 'icon' }) {
  const [open, setOpen] = useState(false);
  if (!feedbackEnabled()) return null;
  return (
    <>
      {variant === 'nav' ? (
        <button type="button" className="nav-item fb-nav" onClick={() => setOpen(true)}>
          <NotePencil size={26} weight="bold" aria-hidden="true" />
          Góp ý
        </button>
      ) : (
        <button type="button" className="icon-btn" aria-label="Gửi góp ý" title="Gửi góp ý" onClick={() => setOpen(true)}>
          <NotePencil size={22} weight="bold" aria-hidden="true" />
        </button>
      )}
      {open && <FeedbackDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function FeedbackDialog({ onClose }) {
  const { user } = useAuth();
  const ref = useRef(null);
  const [kind, setKind] = useState('bug');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [state, setState] = useState({ busy: false, error: '', sent: false, tried: false });

  // Native <dialog>: traps focus, closes on Esc, sits above everything (chat bubble included).
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    const onCancel = (e) => { e.preventDefault(); onClose(); };
    d?.addEventListener('cancel', onCancel);
    return () => d?.removeEventListener('cancel', onCancel);
  }, [onClose]);

  const text = message.trim();
  const tooShort = text.length < 3;
  const emailBad = email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const wait = waitMinutes();

  const submit = async (e) => {
    e.preventDefault();
    setState((s) => ({ ...s, tried: true, error: '' }));
    if (tooShort || emailBad) return;
    if (wait) {
      setState((s) => ({ ...s, error: `Bạn vừa gửi mấy góp ý liền. Thử lại sau khoảng ${wait} phút nhé.` }));
      return;
    }
    setState((s) => ({ ...s, busy: true }));
    try {
      await sendFeedback({ kind, message: text, email });
      setState({ busy: false, error: '', sent: true, tried: false });
    } catch (err) {
      setState((s) => ({ ...s, busy: false, error: explainSendError(err) }));
    }
  };

  return (
    <dialog
      ref={ref}
      className="fb-dialog"
      aria-labelledby="fb-title"
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <div className="fb-box">
        <div className="fb-head">
          <h2 id="fb-title">{state.sent ? 'Cảm ơn bạn!' : 'Góp ý cho Konnichiwa'}</h2>
          <button type="button" className="icon-btn fb-close" aria-label="Đóng" onClick={onClose}>
            <X size={20} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {state.sent ? (
          <div className="fb-done">
            <CheckCircle size={44} weight="fill" aria-hidden="true" />
            <p>Nhóm Konnichiwa đã nhận được góp ý của bạn và sẽ xem sớm.</p>
            <div className="fb-actions">
              <button type="button" className="btn btn--ai btn--sm" onClick={onClose} autoFocus>Tiếp tục học</button>
              <button
                type="button" className="btn btn--ghost btn--sm"
                onClick={() => { setMessage(''); setState({ busy: false, error: '', sent: false, tried: false }); }}
              >
                Gửi góp ý khác
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className="muted fb-lead">Chỗ nào chưa ổn, khó dùng, hay bạn có ý tưởng gì, cứ nói nhé.</p>

            <fieldset className="fb-kinds">
              <legend className="sr-only">Loại góp ý</legend>
              {KINDS.map((k) => (
                <label key={k.id} className={`fb-kind${kind === k.id ? ' is-on' : ''}`}>
                  <input type="radio" name="fb-kind" value={k.id} checked={kind === k.id} onChange={() => setKind(k.id)} />
                  {k.label}
                </label>
              ))}
            </fieldset>

            <label className="fb-label" htmlFor="fb-message">Nội dung</label>
            <textarea
              id="fb-message"
              rows={5}
              maxLength={MAX_LEN}
              value={message}
              autoFocus
              placeholder={kind === 'idea'
                ? 'Bạn muốn web có thêm gì?'
                : 'Bạn đang làm gì thì gặp vấn đề? Ví dụ: Đang chơi Truyền tin bậc 2, bấm Gửi thì không có gì xảy ra.'}
              aria-invalid={state.tried && tooShort}
              aria-describedby="fb-message-hint"
              onChange={(e) => setMessage(e.target.value)}
            />
            <small id="fb-message-hint" className={state.tried && tooShort ? 'fb-bad' : 'muted fb-count'}>
              {state.tried && tooShort ? 'Bạn viết thêm vài chữ nhé.' : `${message.length}/${MAX_LEN}`}
            </small>

            <label className="fb-label" htmlFor="fb-email">Email để nhóm hỏi lại <span className="muted">(không bắt buộc)</span></label>
            <input
              id="fb-email" type="email" inputMode="email" autoComplete="email"
              value={email} maxLength={120} placeholder="ban@gmail.com"
              aria-invalid={!!emailBad} aria-describedby="fb-email-hint"
              onChange={(e) => setEmail(e.target.value)}
            />
            <small id="fb-email-hint" className={emailBad ? 'fb-bad' : 'muted'}>
              {emailBad ? 'Email chưa đúng dạng, ví dụ ban@gmail.com' : 'Web tự gửi kèm trang bạn đang mở và loại máy, để nhóm tìm lỗi nhanh hơn.'}
            </small>

            {state.error && <p className="fb-error" role="alert">{state.error}</p>}

            <div className="fb-actions">
              <button type="submit" className="btn btn--ai" disabled={state.busy}>
                {state.busy ? 'Đang gửi…' : 'Gửi góp ý'}
              </button>
              <button type="button" className="btn btn--ghost" onClick={onClose}>Thôi</button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
