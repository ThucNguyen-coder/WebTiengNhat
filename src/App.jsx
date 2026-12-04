import { lazy, Suspense, useEffect } from 'react';
import {
  Path, Signpost, Translate, BookOpenText, RocketLaunch, ChatsCircle, GearSix, Fire, Lightning,
} from '@phosphor-icons/react';
import { useProgress, useRoute } from './lib/store';
import Home from './pages/Home';
import Lesson from './pages/Lesson';
import Vocab from './pages/Vocab';
import Kana from './pages/Kana';
import Settings from './pages/Settings';
import Stamps from './pages/Stamps';
import Review from './pages/Review';
import Practice from './pages/Practice';
import Roadmap from './pages/Roadmap';
import SpaceGame from './game/SpaceGame';
import RelayList from './relay/RelayList';
import RelayPlay from './relay/RelayPlay';
import ThemeToggle from './components/ThemeToggle';
import { SidebarAccount, TopbarAccount, AuthToast } from './components/Account';
import FeedbackButton from './components/Feedback';

// Only teachers open this page, so it is downloaded on demand.
const ContentAdmin = lazy(() => import('./admin/ContentAdmin'));

// `wide`: sidebar only. The phone bottom bar keeps 5 items so it fits 360px; there "Lộ trình" is a card on the home page.
const NAV = [
  { href: '#/', key: '', label: 'Học', Icon: Path },
  { href: '#/lo-trinh', key: 'lo-trinh', label: 'Lộ trình', Icon: Signpost, wide: true },
  { href: '#/kana', key: 'kana', label: 'Chữ cái', Icon: Translate },
  { href: '#/vocab', key: 'vocab', label: 'Từ vựng', Icon: BookOpenText },
  { href: '#/game', key: 'game', label: 'Bắn chữ', Icon: RocketLaunch },
  { href: '#/relay', key: 'relay', label: 'Truyền tin', Icon: ChatsCircle },
];

// 1250 -> 1,2k: giữ thanh trên vừa màn hình điện thoại.
const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',').replace(',0', '')}k` : n);

function Brand({ stacked = false }) {
  return (
    <a className={`brand${stacked ? ' brand--stacked' : ''}`} href="#/" aria-label="Konnichiwa, về trang chủ">
      <img className="brand-mark" src="/logo-mark.png" alt="" width="195" height="148" />
      <span className="brand-name" aria-hidden="true">
        K<span className="brand-dot" />NNICHIWA
      </span>
    </a>
  );
}

export default function App() {
  const route = useRoute();
  const { settings, streak, dailyXp } = useProgress();
  const [section, ...params] = route;
  const current = section || '';

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  // Focused, full-screen flows hide the navigation.
  if (current === 'lesson') return <Lesson key={`${params[0]}-${params[1]}`} topicId={params[0]} index={Number(params[1] || 0)} />;
  if (current === 'relay' && params[0]) return <RelayPlay key={params[0]} id={params[0]} />;
  if (current === 'hom-nay') return <Practice key="daily" mode="daily" />;
  if (current === 'on-tap' && params[0]) return <Practice key={params[0]} mode={params[0] === 'hay-sai' ? 'hard' : 'review'} />;

  let page;
  switch (current) {
    case 'kana': page = <Kana />; break;
    case 'lo-trinh': page = <Roadmap />; break;
    case 'vocab': page = <Vocab topicId={params[0]} />; break;
    case 'game': page = <SpaceGame topicId={params[0]} />; break;
    case 'relay': page = <RelayList />; break;
    case 'stamps': page = <Stamps />; break;
    case 'on-tap': page = <Review />; break;
    case 'settings': page = <Settings />; break;
    case 'noi-dung': page = <Suspense fallback={<p className="page muted">Đang mở…</p>}><ContentAdmin /></Suspense>; break;
    default: page = <Home />;
  }

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="Điều hướng chính">
        <Brand stacked />
        <nav style={{ display: 'contents' }}>
          {NAV.map(({ href, key, label, Icon }) => (
            <a key={key} href={href} className="nav-item" aria-current={current === key ? 'page' : undefined}>
              <Icon size={26} weight={current === key ? 'fill' : 'bold'} aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>
        <div className="nav-spacer" />
        <FeedbackButton variant="nav" />
        <ThemeToggle variant="nav" />
        <SidebarAccount />
        <a href="#/settings" className="nav-item" aria-current={current === 'settings' ? 'page' : undefined}>
          <GearSix size={26} weight={current === 'settings' ? 'fill' : 'bold'} aria-hidden="true" />
          Cài đặt
        </a>
      </aside>

      <div className="main">
        <header className="topbar-mobile">
          <Brand />
          <div className="topbar-stats">
            <span className="topbar-stat topbar-stat--streak" title="Chuỗi ngày học">
              <Fire size={22} weight="fill" aria-hidden="true" />
              {streak}
              <span className="sr-only">ngày liên tiếp</span>
            </span>
            <span className="topbar-stat topbar-stat--xp" title="Điểm hôm nay">
              <Lightning size={22} weight="fill" aria-hidden="true" />
              {compact(dailyXp)}
              <span className="sr-only">điểm hôm nay</span>
            </span>
            <TopbarAccount />
            <span className="topbar-theme"><ThemeToggle /></span>
            <FeedbackButton />
            <a href="#/settings" className="icon-btn" aria-label="Cài đặt">
              <GearSix size={22} weight="bold" aria-hidden="true" />
            </a>
          </div>
        </header>

        <main id="main">{page}</main>
        {current !== 'settings' && <AuthToast />}

        <nav className="bottom-nav" aria-label="Điều hướng chính">
          {NAV.filter((n) => !n.wide).map(({ href, key, label, Icon }) => (
            <a key={key} href={href} aria-current={current === key ? 'page' : undefined}>
              <Icon size={24} weight={current === key ? 'fill' : 'bold'} aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
