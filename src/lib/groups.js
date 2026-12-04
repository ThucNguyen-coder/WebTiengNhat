// Topics are shown in groups: the Minna no Nihongo lessons of each level (topic id `minna-<lesson>`),
// then every other topic as "Chủ đề bổ sung". The map, the vocabulary book and the game share
// the chosen group, saved on this device.
import { useSyncExternalStore } from 'react';
import { TOPICS } from '../data/vocab';

const ORDER = ['minna-n5', 'minna-n4', 'minna-n3', 'bo-sung'];
const INFO = {
  'minna-n5': { label: 'Minna N5', hint: 'Từ vựng Minna no Nihongo, bài 1 đến bài 25.' },
  'minna-n4': { label: 'Minna N4', hint: 'Từ vựng Minna no Nihongo, bài 26 đến bài 50.' },
  'minna-n3': { label: 'Minna N3', hint: 'Từ vựng Minna no Nihongo trình độ N3.' },
  'bo-sung': { label: 'Chủ đề bổ sung', hint: 'Từ vựng theo chủ đề đời sống: chào hỏi, gia đình, đồ ăn…' },
};

export function groupOf(topic) {
  if (topic.id.startsWith('minna-')) {
    const key = `minna-${String(topic.level || '').toLowerCase()}`;
    if (INFO[key]) return key;
  }
  return 'bo-sung';
}

let cached = null;
// Groups that have at least one topic, in order: [{ key, label, hint, topics }].
export function topicGroups() {
  if (!cached) {
    cached = ORDER
      .map((key) => ({ key, ...INFO[key], topics: TOPICS.filter((t) => groupOf(t) === key) }))
      .filter((g) => g.topics.length);
  }
  return cached;
}

export const groupByKey = (key) => topicGroups().find((g) => g.key === key);

// The chosen group's topics first, then the rest, for "what to study next".
export function preferGroup(topics, key) {
  return [...topics.filter((t) => groupOf(t) === key), ...topics.filter((t) => groupOf(t) !== key)];
}

/* ---------- chosen group ---------- */

const KEY = 'konnichiwa-map-group';
const subs = new Set();

function readSaved() {
  try { return localStorage.getItem(KEY) || ''; } catch { return ''; }
}

// Saved choice; else the first group the learner already has progress in; else the first group.
export function currentGroup(completed = {}) {
  const groups = topicGroups();
  const saved = readSaved();
  if (groups.some((g) => g.key === saved)) return saved;
  const done = Object.keys(completed).map((id) => id.split(':')[0]);
  const started = groups.find((g) => g.topics.some((t) => done.includes(t.id)));
  return (started || groups[0])?.key || 'bo-sung';
}

export function setGroup(key) {
  try { localStorage.setItem(KEY, key); } catch { /* storage blocked */ }
  subs.forEach((fn) => fn());
}

const subscribe = (fn) => { subs.add(fn); return () => subs.delete(fn); };

// [groupKey, setGroup]; re-renders every component using it when the group changes.
export function useGroup(completed) {
  const saved = useSyncExternalStore(subscribe, readSaved, () => '');
  return [saved && groupByKey(saved) ? saved : currentGroup(completed), setGroup];
}
