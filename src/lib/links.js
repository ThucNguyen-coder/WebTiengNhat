// "Lộ trình": links to the center's videos, forms and documents, lesson by lesson (table content_links,
// see supabase/links.sql). Shared by the learner page and the admin tab.
import { supabase } from './supabase';
import { fetchAll } from './remoteContent';

export const PARTS = [
  { id: 'nhap-mon', label: 'Nhập môn', desc: 'Bảng chữ cái, phát âm và câu chào hỏi, học trước bài 1.', common: 'Nhập môn' },
  { id: 'N5', label: 'N5', desc: 'Minna no Nihongo, bài 1 đến bài 25.', from: 1, to: 25, common: 'Tài liệu chung N5' },
  { id: 'N4', label: 'N4', desc: 'Minna no Nihongo, bài 26 đến bài 50.', from: 26, to: 50, common: 'Tài liệu chung N4' },
  { id: 'N3', label: 'N3', desc: 'Nội dung N3.', common: 'Tài liệu chung N3' },
  { id: 'luyen-thi', label: 'Luyện thi', desc: 'Đề nghe và đề thi thử có đáp án.', common: 'Đề luyện' },
];
export const partById = (id) => PARTS.find((p) => p.id === id);

// Order here is the order inside a lesson card. `title` is the default title for a new link.
export const SKILLS = [
  { id: 'bai-hoc', label: 'Bài học', title: 'Video bài học', tone: 'ai' },
  { id: 'tu-vung', label: 'Từ vựng', title: 'Video từ vựng', tone: 'matcha' },
  { id: 'nghe', label: 'Nghe hiểu', title: 'Nghe hiểu', tone: 'yamabuki' },
  { id: 'dap-an', label: 'Đáp án nghe', title: 'Đáp án nghe hiểu', tone: 'yamabuki' },
  { id: 'renshuu-b', label: 'Renshuu B', title: 'Renshuu B', tone: 'sakura' },
  { id: 'kaiwa', label: 'Kaiwa', title: 'Video Kaiwa Minna', tone: 'shu' },
  { id: 'luyen-kaiwa', label: 'Luyện Kaiwa', title: 'Luyện Kaiwa', tone: 'shu' },
  { id: 'bai-tap', label: 'Bài tập', title: 'Bài tập', tone: 'sakura' },
  { id: 'kiem-tra', label: 'Kiểm tra', title: 'Bài kiểm tra', tone: 'ai' },
  { id: 'de-thi', label: 'Đề thi', title: 'Đề thi thử', tone: 'ai' },
  { id: 'tai-lieu', label: 'Tài liệu', title: 'Tài liệu', tone: 'matcha' },
];
export const skillById = (id) => SKILLS.find((s) => s.id === id) || SKILLS[0];
const skillRank = Object.fromEntries(SKILLS.map((s, i) => [s.id, i]));

// Same rule as the database check, plus "is it a real address".
export function urlProblem(raw) {
  const url = (raw || '').trim();
  if (!url) return 'Cần dán link';
  if (/\s/.test(url)) return 'Link không được có dấu cách';
  if (!/^https:\/\//i.test(url)) return 'Link phải bắt đầu bằng https://';
  if (url.length > 500) return 'Link quá dài (tối đa 500 ký tự)';
  try {
    const u = new URL(url);
    if (!u.hostname.includes('.')) return 'Link chưa đúng, thiếu tên trang (ví dụ youtu.be)';
  } catch {
    return 'Link chưa đúng dạng';
  }
  return '';
}

// YouTube video id (and start second) from youtu.be, youtube.com/watch, /shorts, /embed, /live. null if not a video.
export function youtubeInfo(raw) {
  let u;
  try { u = new URL(raw); } catch { return null; }
  const host = u.hostname.replace(/^(www\.|m\.|music\.)/, '');
  let id = '';
  if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (u.pathname === '/watch') id = u.searchParams.get('v') || '';
    else {
      const m = u.pathname.match(/^\/(shorts|embed|live|v)\/([^/?#]+)/);
      if (m) id = m[2];
    }
  }
  if (!/^[\w-]{11}$/.test(id)) return null;
  const t = u.searchParams.get('t') || u.searchParams.get('start') || '';
  const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  const start = m ? (Number(m[1] || 0) * 3600) + (Number(m[2] || 0) * 60) + Number(m[3] || 0) : 0;
  return { id, start };
}

export function embedUrl({ id, start }) {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1${start ? `&start=${start}` : ''}`;
}

// What kind of place the link opens, for the small line under each title.
export function linkKind(url) {
  if (youtubeInfo(url)) return 'video';
  let host = '';
  try { host = new URL(url).hostname; } catch { /* checked elsewhere */ }
  if (host === 'forms.gle' || /docs\.google\.com\/forms/.test(url)) return 'form';
  if (/(^|\.)drive\.google\.com$/.test(host) || host === 'docs.google.com') return 'drive';
  return 'web';
}

export const KIND_LABEL = { video: 'Video YouTube', form: 'Google Form', drive: 'Google Drive', web: 'Trang web', app: 'Trên Konnichiwa' };

// Links of one part grouped by lesson: [{ lesson: number | null, items }], shared items (no lesson) first.
export function groupByLesson(links) {
  const map = new Map();
  links.forEach((l) => {
    const key = l.lesson ?? null;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(l);
  });
  const sortItems = (a, b) => (skillRank[a.skill] ?? 99) - (skillRank[b.skill] ?? 99) || a.sort_order - b.sort_order
    || String(a.title).localeCompare(String(b.title));
  return [...map.entries()]
    .sort(([a], [b]) => (a === null ? -1 : b === null ? 1 : a - b))
    .map(([lesson, items]) => ({ lesson, items: items.sort(sortItems) }));
}

/* ---------- learner side: published links, with a copy in the browser for offline use ---------- */

const CACHE_KEY = 'konnichiwa-links-v1';
const TIMEOUT_MS = 8000;

export function readLinksCache() {
  try {
    const v = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    return Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

// Fresh published links from Supabase, saved for next time. Throws when offline, slow or not set up.
export async function fetchPublishedLinks() {
  if (!supabase) throw new Error('no-server');
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS));
  timeout.catch(() => {});
  const rows = await Promise.race([
    fetchAll(() => supabase.from('content_links').select('id,part,lesson,skill,title,url,sort_order')
      .eq('status', 'published').order('part').order('lesson').order('sort_order')),
    timeout,
  ]);
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(rows)); } catch { /* storage full or blocked */ }
  return rows;
}
