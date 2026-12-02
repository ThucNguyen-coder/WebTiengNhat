// Sends one "Góp ý" to Supabase (table public.feedback, see supabase/feedback.sql).
// Anyone can send, signed in or not; nobody but content admins can read them back.
import { supabase } from './supabase';

export const KINDS = [
  { id: 'bug', label: 'Lỗi' },
  { id: 'hard', label: 'Khó dùng' },
  { id: 'idea', label: 'Ý tưởng' },
  { id: 'other', label: 'Khác' },
];
export const kindLabel = (id) => KINDS.find((k) => k.id === id)?.label || 'Khác';

export const MAX_LEN = 1000;
const RECENT_KEY = 'konnichiwa-feedback-sent';
const LIMIT = 3; // sends per window from this browser
const WINDOW_MS = 5 * 60 * 1000;

function recentSends() {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(list) ? list.filter((t) => Date.now() - t < WINDOW_MS) : [];
  } catch {
    return [];
  }
}

// Minutes to wait before this browser may send again (0 = can send now).
export function waitMinutes() {
  const list = recentSends();
  if (list.length < LIMIT) return 0;
  return Math.max(1, Math.ceil((WINDOW_MS - (Date.now() - Math.min(...list))) / 60000));
}

export const feedbackEnabled = () => !!supabase;

export async function sendFeedback({ kind, message, email }) {
  if (!supabase) throw new Error('offline');
  const row = {
    kind,
    message: message.trim().slice(0, MAX_LEN),
    email: email?.trim() ? email.trim().slice(0, 120) : null,
    page: (window.location.hash || '#/').slice(0, 200),
    device: navigator.userAgent.slice(0, 300),
    screen: `${window.innerWidth}x${window.innerHeight}`,
  };
  // No .select(): senders are not allowed to read rows, so ask for nothing back.
  const { error } = await supabase.from('feedback').insert(row);
  if (error) throw error;
  try { localStorage.setItem(RECENT_KEY, JSON.stringify([...recentSends(), Date.now()])); } catch { /* blocked */ }
}

export function explainSendError(error) {
  const msg = error?.message || '';
  const code = error?.code || '';
  if (code === 'P0001' && msg) return msg; // our own limit messages from the database
  if (code === 'PGRST205' || code === '42P01' || /schema cache|does not exist/i.test(msg)) {
    return 'Chức năng góp ý chưa được bật trên máy chủ. Bạn có thể gửi email tới konnichiwaweb@gmail.com.';
  }
  if (/fetch|network|offline/i.test(msg)) return 'Không gửi được vì mất kết nối. Kiểm tra mạng rồi thử lại.';
  return 'Chưa gửi được góp ý. Bạn thử lại sau ít phút nhé.';
}
