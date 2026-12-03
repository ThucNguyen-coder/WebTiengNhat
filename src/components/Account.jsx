import { useEffect, useRef, useState } from 'react';
import { SignOut, UserCircle, CloudCheck, CloudArrowUp, CloudSlash, Warning, X, DeviceMobile, Stamp } from '@phosphor-icons/react';
import { useAuth } from '../lib/auth';
import { useProgress } from '../lib/store';
import './account.css';

export function Avatar({ size = 32 }) {
  const { avatar, name } = useAuth();
  const [broken, setBroken] = useState(false);
  if (avatar && !broken) {
    return (
      <img
        className="acc-avatar"
        src={avatar}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
      />
    );
  }
  return (
    <span className="acc-avatar acc-avatar--letter" style={{ width: size, height: size, fontSize: size * 0.45 }} aria-hidden="true">
      {(name || '?').trim().charAt(0).toUpperCase()}
    </span>
  );
}

// Google's own four-colour "G", as its sign-in branding guidelines ask for.
function GoogleG({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

// Every "Đăng nhập" button opens this small window first, so people know what happens
// before they are sent to Google's page.
export function SignInDialog({ onClose }) {
  const { signInWithGoogle, loading } = useAuth();
  const ref = useRef(null);
  const gRef = useRef(null);
  const [going, setGoing] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    gRef.current?.focus(); // showModal() would otherwise focus the close button first
    const onCancel = (e) => { e.preventDefault(); onClose(); };
    d?.addEventListener('cancel', onCancel);
    return () => d?.removeEventListener('cancel', onCancel);
  }, [onClose]);

  const go = async () => {
    setGoing(true);
    await signInWithGoogle(); // on success the browser leaves for Google; on error auth shows a message
    setGoing(false);
  };

  return (
    <dialog
      ref={ref}
      className="acc-dialog"
      aria-labelledby="acc-dialog-title"
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <div className="acc-dialog-box">
        <button type="button" className="icon-btn acc-dialog-close" aria-label="Đóng" onClick={onClose}>
          <X size={20} weight="bold" aria-hidden="true" />
        </button>
        <img className="acc-dialog-logo" src="/logo-mark.png" alt="" width="195" height="148" />
        <h2 id="acc-dialog-title">Đăng nhập Konnichiwa</h2>
        <ul className="acc-dialog-perks">
          <li><CloudCheck size={20} weight="bold" aria-hidden="true" />Lưu điểm, chuỗi ngày học và từ đã ôn</li>
          <li><DeviceMobile size={20} weight="bold" aria-hidden="true" />Học tiếp trên điện thoại hay máy khác</li>
          <li><Stamp size={20} weight="bold" aria-hidden="true" />Giữ dấu ga và tem thư đã sưu tầm</li>
        </ul>

        <button ref={gRef} type="button" className="acc-gbtn" onClick={go} disabled={loading || going}>
          <GoogleG size={20} />
          <span>{going ? 'Đang chuyển sang Google…' : 'Tiếp tục với Google'}</span>
        </button>
        <p className="acc-dialog-note">
          Bạn sẽ sang trang của Google để chọn tài khoản. Konnichiwa không thấy mật khẩu của bạn, chỉ nhận tên, email và ảnh đại diện.
        </p>
        <p className="acc-dialog-note">
          Khi đăng nhập, bạn đồng ý với <a href="/dieu-khoan.html">Điều khoản</a> và <a href="/chinh-sach.html">Chính sách quyền riêng tư</a>.
        </p>

        <div className="acc-dialog-later">
          <span>Chưa muốn đăng nhập? Bạn vẫn học bình thường, tiến độ lưu trên máy này.</span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>Để sau</button>
        </div>
      </div>
    </dialog>
  );
}

export function GoogleButton({ block = false, small = false, label = 'Đăng nhập' }) {
  const { loading } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={`btn acc-google${block ? ' btn--block' : ''}${small ? ' btn--sm' : ''}`}
        onClick={() => setOpen(true)}
        disabled={loading}
      >
        <UserCircle size={small ? 18 : 20} weight="bold" aria-hidden="true" />
        {label}
      </button>
      {open && <SignInDialog onClose={() => setOpen(false)} />}
    </>
  );
}

export function SyncStatus() {
  const { sync } = useProgress();
  const map = {
    syncing: { Icon: CloudArrowUp, text: 'Đang lưu lên tài khoản…', cls: '' },
    synced: { Icon: CloudCheck, text: 'Tiến độ đã được lưu vào tài khoản', cls: 'is-ok' },
    error: { Icon: CloudSlash, text: 'Chưa lưu được, sẽ thử lại khi có thay đổi tiếp theo', cls: 'is-bad' },
    idle: { Icon: CloudArrowUp, text: 'Đang kết nối tài khoản…', cls: '' },
  };
  const m = map[sync.status] || map.idle;
  return (
    <p className={`acc-sync ${m.cls}`} role="status">
      <m.Icon size={18} weight="bold" aria-hidden="true" />
      <span>{m.text}</span>
    </p>
  );
}

// Compact block for the bottom of the sidebar.
export function SidebarAccount() {
  const { enabled, user, name, loading } = useAuth();
  if (!enabled || loading) return null;
  if (!user) {
    return (
      <div className="acc-side">
        <p className="acc-side-note">Đăng nhập để giữ tiến độ trên mọi thiết bị.</p>
        <GoogleButton block small />
      </div>
    );
  }
  return (
    <a className="acc-side acc-side--user" href="#/settings" aria-label={`Tài khoản: ${name}. Mở cài đặt tài khoản`}>
      <Avatar size={34} />
      <span className="acc-side-name">{name}</span>
    </a>
  );
}

// Icon for the phone top bar.
export function TopbarAccount() {
  const { enabled, user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  if (!enabled || loading) return null;
  if (user) {
    return (
      <a className="icon-btn acc-top" href="#/settings" aria-label="Tài khoản của bạn">
        <Avatar size={28} />
      </a>
    );
  }
  return (
    <>
      <button type="button" className="icon-btn acc-top" aria-label="Đăng nhập" onClick={() => setOpen(true)}>
        <UserCircle size={24} weight="bold" aria-hidden="true" />
      </button>
      {open && <SignInDialog onClose={() => setOpen(false)} />}
    </>
  );
}

// Card on the home page asking guests to sign in.
export function SignInPrompt() {
  const { enabled, user, loading } = useAuth();
  if (!enabled || loading || user) return null;
  return (
    <div className="panel acc-prompt">
      <h3>Giữ tiến độ của bạn</h3>
      <p className="muted">Hiện tiến độ chỉ nằm trên trình duyệt này. Đăng nhập để học tiếp trên điện thoại hay máy khác.</p>
      <GoogleButton block small />
    </div>
  );
}

// Full account section for the Settings page.
export function AccountPanel() {
  const { enabled, user, name, error, clearError, signOut, deleteAccount, loading } = useAuth();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!enabled) return null;

  return (
    <section className="panel acc-panel" id="account" aria-labelledby="acc-h">
      <h2 id="acc-h">Tài khoản</h2>
      {error && (
        <p className="acc-error" role="alert">
          <Warning size={18} weight="bold" aria-hidden="true" />
          <span>{error}</span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={clearError}>Đóng</button>
        </p>
      )}

      {loading ? (
        <p className="muted">Đang kiểm tra đăng nhập…</p>
      ) : !user ? (
        <>
          <p className="muted">
            Đăng nhập để lưu tiến độ, dấu ga và tem thư vào tài khoản. Tiến độ bạn đang có trên trình duyệt này sẽ được giữ và chuyển lên tài khoản.
          </p>
          <GoogleButton />
        </>
      ) : (
        <>
          <div className="acc-who">
            <Avatar size={48} />
            <div>
              <strong>{name}</strong>
              <SyncStatus />
            </div>
          </div>
          <p className="acc-note">Đăng xuất sẽ xóa tiến độ khỏi trình duyệt này (tiến độ vẫn còn trong tài khoản), để người khác dùng máy không thấy dữ liệu của bạn.</p>
          <div className="acc-actions">
            <button type="button" className="btn btn--sm" onClick={signOut}>
              <SignOut size={18} weight="bold" aria-hidden="true" /> Đăng xuất
            </button>
          </div>

          <div className="acc-danger">
            <h3>Xóa tài khoản</h3>
            <p className="muted">Xóa vĩnh viễn tài khoản và toàn bộ tiến độ đã lưu. Không thể hoàn tác.</p>
            {confirm ? (
              <div className="acc-actions">
                <span className="acc-confirm">Bạn chắc chắn muốn xóa vĩnh viễn?</span>
                <button
                  type="button"
                  className="btn btn--shu btn--sm"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    const ok = await deleteAccount();
                    setBusy(false);
                    if (ok) setConfirm(false);
                  }}
                >
                  {busy ? 'Đang xóa…' : 'Xóa vĩnh viễn'}
                </button>
                <button type="button" className="btn btn--sm" onClick={() => setConfirm(false)} disabled={busy}>Giữ lại</button>
              </div>
            ) : (
              <button type="button" className="btn btn--sm" onClick={() => setConfirm(true)}>Xóa tài khoản</button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

// Short-lived message after a failed Google redirect, shown anywhere in the app.
export function AuthToast() {
  const { error, clearError } = useAuth();
  if (!error) return null;
  return (
    <div className="toast acc-toast" role="alert">
      <span>{error}</span>
      <button type="button" className="btn btn--ghost btn--sm" onClick={clearError}>Đóng</button>
    </div>
  );
}
