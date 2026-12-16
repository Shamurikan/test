import { ExamScreen } from './screens/ExamScreen';
import { SetupScreen } from './screens/SetupScreen';
import { ReportScreen, ReportsList } from './screens/ReportScreen';
import { HomeScreen, SettingsScreen } from './screens/HomeSettings';
import { useStore, type Route } from './store';

const NAV: { label: string; hash: string; active: (r: Route, h: string) => boolean }[] = [
  { label: 'Home', hash: '#/', active: (r, h) => r.name === 'home' && h !== '#/banks' },
  { label: 'Question banks', hash: '#/banks', active: (_r, h) => h === '#/banks' },
  { label: 'New session', hash: '#/setup', active: (r) => r.name === 'setup' },
  { label: 'Reports', hash: '#/reports', active: (r) => r.name === 'reports' || r.name === 'report' },
  { label: 'Settings', hash: '#/settings', active: (r) => r.name === 'settings' },
];

export function App() {
  const { route, ready, storageError, active } = useStore();
  if (!ready) return <p role="status" style={{ padding: '2rem' }}>Loading Luminate…</p>;
  const error = storageError && <p className="banner error" role="alert" style={{ margin: '0.5rem 1rem' }}>{storageError}</p>;
  if (route.name === 'exam') return <>{error}<ExamScreen /></>;
  const hash = window.location.hash;
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="shell-header">
        <a className="brand" href="#/"><img src="./icon-192.png" alt="" /> Luminate</a>
        <nav className="shell-nav" aria-label="Main">
          {NAV.map((n) => <a key={n.label} href={n.hash} aria-current={n.active(route, hash) ? 'page' : undefined}>{n.label}</a>)}
          {active && <a href="#/exam">Resume ▸</a>}
        </nav>
      </header>
      {error}
      {route.name === 'home' && <HomeScreen />}
      {route.name === 'setup' && <SetupScreen preselected={route.bankIds} profile={route.profile} />}
      {route.name === 'report' && <ReportScreen sessionId={route.sessionId} />}
      {route.name === 'reports' && <ReportsList />}
      {route.name === 'settings' && <SettingsScreen />}
    </>
  );
}
