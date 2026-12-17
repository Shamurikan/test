import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { db, describeStorageError, loadSettings, DEFAULT_SETTINGS, type SettingsRow } from '../data/db';
import type { BankMeta } from '../domain/questions/types';
import type { Session } from '../domain/exam/engine';
import * as E from '../domain/exam/engine';

export type Route =
  | { name: 'home' }
  | { name: 'library' }
  | { name: 'setup'; bankIds?: string[]; profile?: string }
  | { name: 'exam' }
  | { name: 'report'; sessionId: string }
  | { name: 'reports' }
  | { name: 'settings' };

export function parseHash(h: string): Route {
  const [, name, arg, profile] = h.replace(/^#\/?/, '#/').split('/');
  const ids = arg && arg !== '-' ? decodeURIComponent(arg).split(',') : undefined;
  switch (name) {
    // The question-bank library now lives on the home page.
    case 'library':
    case 'banks': return { name: 'home' };
    case 'setup': return { name: 'setup', bankIds: ids, profile: profile ? decodeURIComponent(profile) : undefined };
    case 'exam': return { name: 'exam' };
    case 'report': return arg ? { name: 'report', sessionId: decodeURIComponent(arg) } : { name: 'reports' };
    case 'reports': return { name: 'reports' };
    case 'settings': return { name: 'settings' };
    default: return { name: 'home' };
  }
}

export const href = (r: Route): string => {
  switch (r.name) {
    case 'setup': {
      const ids = r.bankIds?.length ? encodeURIComponent(r.bankIds.join(',')) : '-';
      return r.profile ? `#/setup/${ids}/${encodeURIComponent(r.profile)}` : r.bankIds?.length ? `#/setup/${ids}` : '#/setup';
    }
    case 'report': return `#/report/${encodeURIComponent(r.sessionId)}`;
    case 'home': return '#/';
    default: return `#/${r.name}`;
  }
};
export const navigate = (r: Route) => { window.location.hash = href(r); };

interface Store {
  route: Route;
  banks: BankMeta[];
  refreshBanks: () => Promise<void>;
  settings: SettingsRow;
  saveSettings: (s: Partial<SettingsRow>) => Promise<void>;
  active: Session | null;
  /** Apply a pure engine action to the active session and persist it. */
  act: (fn: (s: Session, now: number) => Session) => void;
  setActive: (s: Session | null) => Promise<void>;
  storageError: string | null;
  setStorageError: (e: string | null) => void;
  ready: boolean;
}

const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('Store missing');
  return c;
};

function applyTheme(s: SettingsRow) {
  const root = document.documentElement;
  const dark = s.theme === 'dark' || (s.theme === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  root.style.setProperty('--text-scale', String(s.textScale));
  root.style.setProperty('--exam-line-height', String(s.lineHeight));
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const [banks, setBanks] = useState<BankMeta[]>([]);
  const [settings, setSettings] = useState<SettingsRow>(DEFAULT_SETTINGS);
  const [active, setActiveState] = useState<Session | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const activeRef = useRef<Session | null>(null);
  const saveChain = useRef(Promise.resolve());

  const persist = useCallback((s: Session) => {
    saveChain.current = saveChain.current
      .then(() => db.sessions.put(s))
      .then(() => setStorageError(null))
      .catch((e) => setStorageError(describeStorageError(e)));
  }, []);

  const setActive = useCallback(async (s: Session | null) => {
    activeRef.current = s;
    setActiveState(s);
    if (s) persist(s);
  }, [persist]);

  const act = useCallback((fn: (s: Session, now: number) => Session) => {
    const cur = activeRef.current;
    if (!cur) return;
    const nextS = fn(cur, Date.now());
    if (nextS === cur) return;
    persist(nextS);
    if (nextS.state === 'complete') {
      // A finished session becomes an attempt: it is no longer resumable.
      activeRef.current = null;
      setActiveState(null);
      saveChain.current.then(() => navigate({ name: 'report', sessionId: nextS.id }));
      return;
    }
    activeRef.current = nextS;
    setActiveState(nextS);
  }, [persist]);

  const refreshBanks = useCallback(async () => {
    const all = await db.banks.toArray();
    // Library order: by folder, then by file name with numbers compared as numbers (Lecture 2 before Lecture 10).
    const nat = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
    setBanks(all.sort((a, b) => nat.compare(a.folderPath, b.folderPath) || nat.compare(a.sourceFilename, b.sourceFilename) || b.importedAt - a.importedAt));
  }, []);

  const saveSettings = useCallback(async (patch: Partial<SettingsRow>) => {
    const next = { ...settings, ...patch, key: 'ui' as const };
    setSettings(next);
    applyTheme(next);
    try { await db.settings.put(next); } catch (e) { setStorageError(describeStorageError(e)); }
  }, [settings]);

  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const s = await loadSettings();
        setSettings(s);
        applyTheme(s);
        await refreshBanks();
        // Recover the most recent unfinished session (after reload, crash or app close).
        const live = (await db.sessions.toArray()).filter((x) => x.state !== 'complete' && x.state !== 'abandoned').sort((a, b) => b.updatedAt - a.updatedAt)[0];
        if (live) {
          const ticked = E.tick(live, Date.now());
          if (ticked !== live) await db.sessions.put(ticked);
          if (ticked.state !== 'complete') {
            activeRef.current = ticked;
            setActiveState(ticked);
          }
        }
      } catch (e) {
        setStorageError(describeStorageError(e));
      } finally {
        setReady(true);
      }
    })();
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onScheme = () => loadSettings().then(applyTheme).catch(() => {});
    mq?.addEventListener?.('change', onScheme);
    return () => mq?.removeEventListener?.('change', onScheme);
  }, [refreshBanks]);

  const value = useMemo<Store>(() => ({ route, banks, refreshBanks, settings, saveSettings, active, act, setActive, storageError, setStorageError, ready }),
    [route, banks, refreshBanks, settings, saveSettings, active, act, setActive, storageError, ready]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
