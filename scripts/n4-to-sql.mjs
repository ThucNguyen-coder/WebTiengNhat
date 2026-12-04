// Turns the centre's N4 vocabulary workbook (Minna no Nihongo, lessons 26-50) into
//   supabase/seed-n4-minna.sql   25 draft topics "minna-26" ... "minna-50" and their words
//   docs/tu-vung-n4-can-xem.md   what was fixed by hand or left out, for the teacher to check
// The workbook is not part of the repository. Run from the project root:
//   node scripts/run.mjs scripts/n4-to-sql.mjs "D:\đường\dẫn\N4-TỪ VỰNG ĐÁNH MÁY.xlsx"
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { wordProblem, TONES, ICONS } from '../src/data/sheetFormat';

const SQL_OUT = 'supabase/seed-n4-minna.sql';
const DOC_OUT = 'docs/tu-vung-n4-can-xem.md';
const FIRST = 26;
const LAST = 50;

/* ---------- colour and icon of each lesson ---------- */

const ICON_OF = {
  26: 'Sparkle', 27: 'House', 28: 'Smiley', 29: 'Lightning', 30: 'Suitcase',
  31: 'Student', 32: 'Heartbeat', 33: 'MapPin', 34: 'BowlFood', 35: 'Train',
  36: 'SoccerBall', 37: 'Briefcase', 38: 'UsersThree', 39: 'CloudSun', 40: 'Clock',
  41: 'HandWaving', 42: 'ShoppingCart', 43: 'Lightning', 44: 'Smiley', 45: 'SoccerBall',
  46: 'House', 47: 'CloudSun', 48: 'Student', 49: 'Briefcase', 50: 'HandWaving',
};

/* ---------- decisions made by hand ----------
   Key: "<lesson>:<reading after the automatic cleaning>". Every key must match a row. */

const FIXES = {
  '26:会社': { kana: 'がいしゃ', jp: '会社', why: 'Hai cột Từ vựng và Kanji bị đảo chỗ' },
  '30:とか、とか': { kana: 'とか', jp: 'とか', why: 'Mẫu lặp "～とか、～とか", giữ một lần "とか"' },
  '31:ーごう': { kana: 'ごう', jp: '号', why: 'Dấu "ー" ở đầu chỉ là chỗ điền số' },
  '34:4ぶんの１（１/４）': { kana: 'よんぶんのいち', jp: '4分の1', why: 'Viết số bằng kana, bỏ phần "(1/4)"' },
  '36:まいとし（まいねん）': { kana: 'まいとし', jp: '毎年', why: 'Có hai cách đọc, giữ cách đầu (まいねん cũng đúng)' },
  '38:５ねんせい': { kana: 'ごねんせい', jp: '5年生', why: 'Viết số bằng kana' },
  '38:点（てん）': { kana: 'てん', jp: '点', why: 'Cột Từ vựng ghi chữ Hán, lấy cách đọc trong ngoặc' },
  '40:ほん（ぽん、ぼん）': { kana: 'ほん', jp: '本', why: 'Bỏ các biến âm ぽん, ぼん' },
  '40:はい（ぱい、ばい）': { kana: 'はい', jp: '杯', why: 'Bỏ các biến âm ぱい, ばい' },
  '41:このあいだい': { kana: 'このあいだ', jp: 'この間', why: 'Lỗi đánh máy, thừa chữ い' },
  '44:DVD': { kana: 'ディーブイディー', jp: 'DVD', why: 'Thêm cách đọc bằng katakana' },
  '45:110ばん': { kana: 'ひゃくとおばん', jp: '110番', why: 'Viết số bằng kana' },
  '45:119ばん': { kana: 'ひゃくじゅうきゅうばん', jp: '119番', why: 'Viết số bằng kana' },
  '45:楽しみにしています': { kana: 'たのしみにしています', jp: '楽しみにしています', why: 'Cột Từ vựng ghi chữ Hán, thêm cách đọc' },
  '45:ーい': { kana: 'い', jp: '位', why: 'Dấu "ー" ở đầu chỉ là chỗ điền số' },
  '49:IPSさいぼう': { kana: 'アイピーエスさいぼう', jp: 'iPS細胞', why: 'Thêm cách đọc chữ Latin, sửa thành "iPS"' },
  '50:おげんきで': { kana: 'おげんきでいらっしゃいますか', jp: 'お元気でいらっしゃいますか', why: 'Câu bị xuống dòng trong ô, nối lại' },
};

const PERSON = 'Tên người';
const PLACE = 'Tên địa danh';
const LANDMARK = 'Tên riêng của công trình, đền chùa, bảo tàng';
const TITLE = 'Tên tác phẩm, nhân vật, phương tiện';
const BRAND = 'Tên công ty, cửa hàng, sản phẩm';
const MADE_UP = 'Tên giả định trong giáo trình';

const DROPS = {
  '26:エドヤストア': MADE_UP,
  '26:ほしであきひこ': PERSON,
  '27:ドラえもん': TITLE,
  '29:げんじものがたり': TITLE,
  '29:しんじゅく': PLACE,
  '31:バリ': PLACE,
  '31:ピカソ': PERSON,
  '31:のぞみ': TITLE,
  '31:しんこうべ': PLACE,
  '32:ヨーロッパ': PLACE,
  '35:はこね': PLACE,
  '35:にっこう': PLACE,
  '35:アフリカ': PLACE,
  '35:マンガミュージアム': LANDMARK,
  '35:みんなのがっこう': MADE_UP,
  '35:だいこくずし': MADE_UP,
  '35:IMCパソコンきょうしつ': MADE_UP,
  '35:ははのあじ': MADE_UP,
  '35:はる': MADE_UP,
  '35:さとうしか': MADE_UP,
  '35:まいにちクッキング': MADE_UP,
  '35:くさつ': PLACE,
  '35:しがこうげん': PLACE,
  '36:ショパン': PERSON,
  '37:とうだいじ': LANDMARK,
  '37:ポルトガル': PLACE,
  '37:サウジアラビア': PLACE,
  '37:ロシア': PLACE,
  '37:とうしょうぐう': LANDMARK,
  '37:ねむりねこ': TITLE,
  '37:ひだりじんごろう': PERSON,
  '38:げんばくドーム': LANDMARK,
  '38:いずもたいしゃ': LANDMARK,
  '38:チェンマイ': PLACE,
  '40:ながさき': PLACE,
  '40:せんだい': PLACE,
  '40:JL': BRAND,
  '40:とうしょうぐう': LANDMARK,
  '41:うらしまたろう': PERSON,
  '42:エリーゼのために': TITLE,
  '42:ベートーベン': PERSON,
  '42:こどもニュース': MADE_UP,
  '42:チキンラーメン': BRAND,
  '42:安藤百福': PERSON,
  '44:ホテルひろしま': MADE_UP,
  '49:ねんくみ': 'Mẫu ghép "―年―組", bỏ chỗ điền số thì không còn là một từ',
  '49:ひまわりしょうがっこう': MADE_UP,
  '49:マウスーヒト': 'Hai từ ghép bằng gạch ngang (chuột – người), không phải một từ',
  '49:やまなかしんや': PERSON,
  '50:えどとうきょうはくぶつかん': LANDMARK,
  '50:ミュンヘン': PLACE,
};

// Loaded as they are (or cleaned only by the rules above), but worth a second look.
const NOTES = [
  [26, '国会議事堂, フリーマーケット', 'Giữ lại vì dùng được như danh từ chung. Bỏ nếu trung tâm coi là tên riêng.'],
  [29, 'ガラス', 'Nghĩa trong file là "ly thủy tinh"; thường ガラス là "kính, thủy tinh" (ly là コップ, グラス).'],
  [29, 'さら, ちゃわん', 'Đã bỏ phần "[お]" ở đầu theo quy tắc bỏ chú thích trong ngoặc vuông (tương tự そうしき, しろ, としより, みまい, みあい, れい).'],
  [31, 'みつけます', 'Nghĩa trong file là "tìm"; thường là "tìm thấy".'],
  [34, 'おきゃく', 'File ghi "おきゃく[さん]", đã bỏ さん.'],
  [37, '江戸時代, オリンピック, ワールドカップ', 'Giữ lại (thời kỳ, sự kiện). Bỏ nếu trung tâm coi là tên riêng.'],
  [38, 'おさきに', 'File ghi "おさきに[しつれいします]", nghĩa "tôi xin phép về trước" là của cả câu.'],
  [42, '国連', 'Giữ lại (Liên Hợp Quốc).'],
  [45, 'めざまし', 'File ghi "めざまし[どけい]", đã bỏ どけい.'],
];

/* ---------- reading the .xlsx (a zip of XML files) ---------- */

function unzip(buffer) {
  let end = buffer.length - 22;
  while (end >= 0 && buffer.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('Tệp không phải .xlsx (không đọc được zip)');
  const files = new Map();
  let at = buffer.readUInt32LE(end + 16);
  for (let i = 0; i < buffer.readUInt16LE(end + 10); i++) {
    const method = buffer.readUInt16LE(at + 10);
    const size = buffer.readUInt32LE(at + 20);
    const nameLength = buffer.readUInt16LE(at + 28);
    const local = buffer.readUInt32LE(at + 42);
    const name = buffer.toString('utf8', at + 46, at + 46 + nameLength);
    const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
    const raw = buffer.subarray(start, start + size);
    files.set(name, () => (method === 8 ? inflateRawSync(raw) : raw).toString('utf8'));
    at += 46 + nameLength + buffer.readUInt16LE(at + 30) + buffer.readUInt16LE(at + 32);
  }
  return (name) => {
    if (!files.has(name)) throw new Error(`Thiếu ${name} trong tệp .xlsx`);
    return files.get(name)();
  };
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (all, e) => {
  if (e[0] !== '#') return ENTITIES[e] ?? all;
  return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
});
const attribute = (attrs, name) => attrs.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];

// Text of a shared string. <rPh> holds the furigana typed above the kanji: not part of the cell.
const richText = (xml) => [...xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?(?<!\/)>([\s\S]*?)<\/t>/g)]
  .map((m) => decode(m[1])).join('').replace(/_x000D_/g, '').replace(/\r\n?/g, '\n');

function readWorkbook(path) {
  const read = unzip(readFileSync(path));
  const strings = [...read('xl/sharedStrings.xml').matchAll(/<si\s*\/>|<si>([\s\S]*?)<\/si>/g)].map((m) => richText(m[1] || ''));
  const targets = new Map([...read('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\b([^>]*?)\/?>/g)]
    .map((m) => [attribute(m[1], 'Id'), attribute(m[1], 'Target')]));
  return [...read('xl/workbook.xml').matchAll(/<sheet\b([^>]*?)\/?>/g)].map((m) => {
    const target = targets.get(attribute(m[1], 'r:id'));
    const xml = read(target.startsWith('/') ? target.slice(1) : `xl/${target}`);
    const rows = new Map();
    for (const c of xml.matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const [, column, row] = attribute(c[1], 'r').match(/^([A-Z]+)(\d+)$/);
      const type = attribute(c[1], 't');
      const body = c[2] || '';
      const v = body.match(/<v>([\s\S]*?)<\/v>/)?.[1];
      let value = '';
      if (type === 's') value = v === undefined ? '' : strings[Number(v)];
      else if (type === 'inlineStr') value = richText(body);
      else value = decode(v || '');
      if (!rows.has(Number(row))) rows.set(Number(row), {});
      rows.get(Number(row))[column] = value;
    }
    return { name: decode(attribute(m[1], 'name')), rows: [...rows].sort((a, b) => a[0] - b[0]) };
  });
}

/* ---------- cleaning ---------- */

const GROUP = /[(（]\s*I{1,3}\s*[)）]/g; // verb group (I) (II) (III)
const NOTE = /\[[^\]]*\]/g; // [じかんに～], [な], [お]
const DASHES = /[～〜―－~]/g;

// First line of a cell that still says something once groups and notes are gone.
function cleanJapanese(cell = '') {
  const line = cell.replace(GROUP, '').replace(NOTE, '').split('\n')
    .map((l) => l.replace(DASHES, '').replace(/[,，]/g, '、').replace(/\s/g, ''))
    .find(Boolean) || '';
  return line.replace(/[。、]+$/, '');
}

// Lines joined with "; " (a line that is only a remark in brackets just follows with a space).
const cleanMeaning = (cell = '') => cell.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
  .reduce((all, l) => (all ? `${all}${/^[(（]/.test(l) ? ' ' : '; '}${l}` : l), '');

const halfWidth = (s) => s.replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0));
const oneLine = (s = '') => s.split('\n').map((l) => l.trim()).filter(Boolean).join(' ⏎ ');
const SECTION = /^＜(会話|読み物)＞$/;

function convert(sheets) {
  const lessons = [];
  const fixed = [];
  const dropped = [];
  const trimmed = [];
  const problems = [];
  const used = new Set();

  for (const sheet of sheets) {
    const lesson = Number(halfWidth(sheet.name.trim()));
    if (!Number.isInteger(lesson) || lesson < FIRST || lesson > LAST) throw new Error(`Sheet lạ: "${sheet.name}"`);
    const words = [];
    const seen = new Map();
    let source = 0;
    let started = false;

    for (const [number, cells] of sheet.rows) {
      const { A = '', B = '', C = '', D = '' } = cells;
      if (!started) { started = A.trim() === 'STT'; continue; }
      if (![B, C, D].some((x) => x.trim()) || SECTION.test(B.trim())) continue;
      source++;
      const auto = { kana: cleanJapanese(B), jp: '', vi: cleanMeaning(D) };
      auto.jp = cleanJapanese(C) || auto.kana;
      const key = `${lesson}:${auto.kana}`;
      const original = { kana: oneLine(B), jp: oneLine(C), vi: auto.vi };

      let drop = DROPS[key];
      if (drop) used.add(key);
      else if (auto.vi.includes('giả định')) drop = MADE_UP;
      if (drop) { dropped.push({ lesson, ...original, why: drop }); continue; }

      const fix = FIXES[key];
      if (fix) used.add(key);
      const word = fix ? { kana: fix.kana, jp: fix.jp, vi: fix.vi || auto.vi } : auto;

      const problem = wordProblem(word);
      if (problem) { problems.push(`bài ${lesson}, dòng ${number}: ${word.kana} / ${word.jp} / ${word.vi} -> ${problem.msg}`); continue; }
      if (seen.has(word.jp)) {
        dropped.push({ lesson, ...original, why: `Trùng chữ Nhật "${word.jp}" với từ đứng trước trong bài (nghĩa: ${seen.get(word.jp)})` });
        continue;
      }
      seen.set(word.jp, word.vi);
      words.push(word);
      if (fix) fixed.push({ lesson, before: original, after: word, why: fix.why });
      else if (/[。、]\s*$/m.test(B)) trimmed.push({ lesson, kana: word.kana });
    }
    lessons.push({ lesson, source, words });
  }

  const unused = [...Object.keys(FIXES), ...Object.keys(DROPS)].filter((k) => !used.has(k));
  if (unused.length) problems.push(`quyết định sửa tay không khớp dòng nào: ${unused.join(', ')}`);
  const numbers = lessons.map((l) => l.lesson).join(',');
  const expected = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i).join(',');
  if (numbers !== expected) problems.push(`cần đủ các sheet ${FIRST}-${LAST} theo thứ tự, đang có: ${numbers}`);
  if (problems.length) throw new Error(`Còn chỗ cần xử lý:\n  ${problems.join('\n  ')}`);
  return { lessons, fixed, dropped, trimmed };
}

/* ---------- output ---------- */

const quote = (s) => `'${String(s).replace(/'/g, "''")}'`;

function toSql({ lessons }) {
  const total = lessons.reduce((n, l) => n + l.words.length, 0);
  const topics = lessons.map(({ lesson }) => {
    const color = TONES[(lesson - FIRST) % TONES.length];
    const icon = ICON_OF[lesson];
    if (!ICONS.includes(icon)) throw new Error(`Biểu tượng lạ ở bài ${lesson}: ${icon}`);
    return `  (${[`minna-${lesson}`, `Bài ${lesson}`, `第${lesson}課`, 'N4', color, icon].map(quote).join(', ')}, ${1000 + lesson * 10}, 'draft')`;
  });
  const words = lessons.map((l) => `-- Bài ${l.lesson}: ${l.words.length} từ
insert into public.content_words (topic_id, jp, kana, vi, sort_order, status) values
${l.words.map((w, i) => `  (${[`minna-${l.lesson}`, w.jp, w.kana, w.vi].map(quote).join(', ')}, ${(i + 1) * 10}, 'draft')`).join(',\n')}
on conflict (topic_id, jp) do nothing;`);
  return `-- Konnichiwa: N4 vocabulary by Minna no Nihongo lesson (${FIRST}-${LAST}), ${lessons.length} topics, ${total} words.
-- Generated by scripts/n4-to-sql.mjs: change the script and run it again instead of editing this file.
-- Paste the whole file into Supabase > SQL Editor and click Run. Run content.sql first,
-- and copy the built-in topics on the "Quản lý nội dung" page before this (that button only shows while empty).
-- Everything arrives as DRAFT: publish lesson by lesson on the "Quản lý nội dung" page.
-- Safe to run again: rows that already exist (same topic id, or same word in a topic) are left as they are.

begin;

insert into public.content_topics (id, title, jp_title, level, color, icon, sort_order, status) values
${topics.join(',\n')}
on conflict (id) do nothing;

${words.join('\n\n')}

commit;
`;
}

const cell = (s) => String(s || '').replace(/\|/g, '\\|') || '(trống)';
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`,
  ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n');

function toDoc({ lessons, fixed, dropped, trimmed }) {
  const sum = (f) => lessons.reduce((n, l) => n + f(l), 0);
  const count = (list, lesson) => list.filter((x) => x.lesson === lesson).length;
  const byLesson = new Map();
  trimmed.forEach((t) => byLesson.set(t.lesson, [...(byLesson.get(t.lesson) || []), t.kana]));
  return `# Từ vựng N4 (Minna no Nihongo bài ${FIRST}–${LAST}): danh sách cần xem lại

Tài liệu này do \`scripts/n4-to-sql.mjs\` tạo từ tệp Excel của trung tâm, đi cùng \`supabase/seed-n4-minna.sql\`.
Nhờ cô xem lại các từ đã sửa và đã bỏ. Muốn đổi, có thể sửa ngay trong trang **Quản lý nội dung**
sau khi đã nạp, hoặc báo lại để sửa script.

**Tổng:** ${sum((l) => l.source)} dòng từ trong tệp gốc, nạp **${sum((l) => l.words.length)}** từ, sửa tay **${fixed.length}** từ, bỏ **${dropped.length}** dòng.

## Cách chuyển tự động

- Cách đọc lấy từ cột **Từ vựng**, chữ Nhật lấy từ cột **Kanji** (trống thì dùng cách đọc).
- Bỏ nhóm động từ (I), (II), (III), phần chú thích trong ngoặc vuông \`[...]\`, dấu \`～ 〜 ― －\` và khoảng trắng.
- Nghĩa nhiều dòng được nối bằng "; " (dòng chỉ là chú thích trong ngoặc tròn thì nối bằng dấu cách).

## Số từ mỗi bài

${table(['Bài', 'Trong tệp gốc', 'Bỏ', 'Nạp', 'Trong đó sửa tay'],
    lessons.map((l) => [l.lesson, l.source, count(dropped, l.lesson) || '0', l.words.length, count(fixed, l.lesson) || '0']))}

## Từ đã sửa tay

${table(['Bài', 'Trước (Từ vựng / Kanji)', 'Sau (cách đọc / chữ Nhật)', 'Nghĩa', 'Lý do'],
    fixed.map((f) => [f.lesson, `${f.before.kana} / ${f.before.jp || '(trống)'}`, `${f.after.kana} / ${f.after.jp}`, f.after.vi, f.why]))}

## Câu đã bỏ dấu chấm cuối

Cách đọc không được có dấu câu, nên ${trimmed.length} câu sau đã bỏ dấu \`。\` ở cuối:

${table(['Bài', 'Cách đọc'], [...byLesson].map(([lesson, list]) => [lesson, list.join(', ')]))}

## Từ đã bỏ

Tên riêng và tên giả định được bỏ vì sẽ thành đáp án nhiễu kỳ lạ trong bài học. Muốn giữ từ nào
(ví dụ tên nước), cô thêm lại trong trang Quản lý nội dung.

${table(['Bài', 'Từ vựng', 'Kanji', 'Nghĩa', 'Lý do'], dropped.map((d) => [d.lesson, d.kana, d.jp, d.vi, d.why]))}

## Nên xem thêm

Các từ này **đã được nạp**.

${table(['Bài', 'Từ', 'Ghi chú'], NOTES)}
`;
}

const input = process.argv[3];
if (!input) {
  console.error('Cách dùng: node scripts/run.mjs scripts/n4-to-sql.mjs <đường dẫn tệp .xlsx>');
  process.exit(1);
}
if (!existsSync('supabase/content.sql')) {
  console.error('Hãy chạy lệnh ở thư mục gốc của dự án.');
  process.exit(1);
}
const result = convert(readWorkbook(input));
writeFileSync(SQL_OUT, toSql(result));
writeFileSync(DOC_OUT, toDoc(result));
console.table(result.lessons.map((l) => ({ bai: l.lesson, goc: l.source, nap: l.words.length })));
const words = result.lessons.reduce((n, l) => n + l.words.length, 0);
const source = result.lessons.reduce((n, l) => n + l.source, 0);
console.log(`${source} dòng gốc, nạp ${words} từ, sửa tay ${result.fixed.length}, bỏ dấu chấm cuối ${result.trimmed.length}, bỏ ${result.dropped.length}.`);
console.log(`Đã ghi ${SQL_OUT} và ${DOC_OUT}.`);
