import { ExamScreen } from './screens/ExamScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { SetupScreen } from './screens/SetupScreen';
import { ReportScreen, ReportsList } from './screens/ReportScreen';
import { HomeScreen, SettingsScreen } from './screens/HomeSettings';
import { useStore, type Route } from './store';

const NAV: { name: Route['name']; label: string; hash: string }[] = [
  { name: 'home', label: 'Home', hash: '#/' },
  { name: 'library', label: 'Question banks', hash: '#/library' },
  { name: 'setup', label: 'New session', hash: '#/setup' },
  { name: 'reports', label: 'Reports', hash: '#/reports' },
  { name: 'settings', label: 'Settings', hash: '#/settings' },
];

export function App() {
  const { route, ready, storageError, active } = useStore();
  if (!ready) return <p role="status" style={{ padding: '2rem' }}>Loading Luminate…</p>;
  const error = storageError && <p className="banner error" role="alert" style={{ margin: '0.5rem 1rem' }}>{storageError}</p>;
  if (route.name === 'exam') return <>{error}<ExamScreen /></>;
  const current = route.name === 'report' ? 'reports' : route.name;
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="shell-header">
        <a className="brand" href="#/"><img src="./icon-192.png" alt="" /> Luminate</a>
        <nav className="shell-nav" aria-label="Main">
          {NAV.map((n) => <a key={n.name} href={n.hash} aria-current={current === n.name ? 'page' : undefined}>{n.label}</a>)}
          {active && <a href="#/exam">Resume ▸</a>}
        </nav>
      </header>
      {error}
      {route.name === 'home' && <HomeScreen />}
      {route.name === 'library' && <LibraryScreen />}
      {route.name === 'setup' && <SetupScreen preselected={route.bankIds} />}
      {route.name === 'report' && <ReportScreen sessionId={route.sessionId} />}
      {route.name === 'reports' && <ReportsList />}
      {route.name === 'settings' && <SettingsScreen />}
    </>
  );
}
