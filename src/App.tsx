import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { copy } from './i18n';
import {
  DEFAULT_STORE_CONFIG,
  type Language,
  type NotificationRecord,
  type OrderRecord,
  type StoreConfig,
  type ViewMode,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { StorefrontHero } from './components/StorefrontHero';
import { NotificationBox } from './components/NotificationBox';
import { AdminConsole } from './components/AdminConsole';

function AppShell() {
  const [lang, setLang] = useState<Language>('bn');
  const [viewMode, setViewMode] = useState<ViewMode>('storefront');

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [storeConfig, setStoreConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingUserData, setLoadingUserData] = useState(false);

  // Auth listener & admin check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const isBootstrappedAdmin =
          Boolean(nextUser.emailVerified) && nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
        if (isBootstrappedAdmin) {
          setIsAdmin(true);
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
            setIsAdmin(adminSnap.exists());
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
        setViewMode('storefront');
        setNotifications([]);
        setOrders([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Public store config listener
  useEffect(() => {
    const unsubConfig = onSnapshot(
      doc(db, 'store_config', 'main'),
      (snap) => {
        if (snap.exists()) {
          setStoreConfig(snap.data() as StoreConfig);
        } else {
          setStoreConfig(DEFAULT_STORE_CONFIG);
        }
      },
      (error) => {
        console.warn('Using default store config:', error.message);
      }
    );
    return unsubConfig;
  }, []);

  // Scoped user notifications & orders listeners
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;
    setLoadingUserData(true);

    const notifQuery = query(
      collection(db, 'notifications'),
      where('recipientUid', '==', uid),
      limit(50)
    );
    const unsubNotifs = onSnapshot(
      notifQuery,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<NotificationRecord, 'id'>),
        }));
        items.sort((a, b) => (b.createdAt?.toMillis() ?? Date.now()) - (a.createdAt?.toMillis() ?? Date.now()));
        setNotifications(items);
        setLoadingUserData(false);
      },
      (error) => {
        setLoadingUserData(false);
        handleFirestoreError(error, OperationType.LIST, 'notifications');
      }
    );

    const ordersQuery = query(
      collection(db, 'orders'),
      where('buyerUid', '==', uid),
      limit(30)
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<OrderRecord, 'id'>),
        }));
        items.sort((a, b) => (b.createdAt?.toMillis() ?? Date.now()) - (a.createdAt?.toMillis() ?? Date.now()));
        setOrders(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    return () => {
      unsubNotifs();
      unsubOrders();
    };
  }, [authReady, uid]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google Sign-In failed:', error);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const scrollToSection = (sectionId: string) => {
    if (viewMode !== 'storefront') {
      setViewMode('storefront');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        lang={lang}
        user={user}
        unreadCount={unreadCount}
        onSignIn={handleSignIn}
        onOpenNotifications={() => scrollToSection('notifications')}
        onNavigateSection={scrollToSection}
      />

      {/* Workspace Toolbar (below top bar per Top Bar Contract) */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md border border-slate-200">
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
            </div>

            {isAdmin && (
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md border border-slate-200">
                <button
                  type="button"
                  onClick={() => setViewMode('storefront')}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'storefront'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {copy[lang].toolbar.storefrontView}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('admin')}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'admin'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {copy[lang].toolbar.adminView}
                </button>
              </div>
            )}
          </div>

          {user && (
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="truncate max-w-[200px]">{user.email}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleSignOut}
                className="font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copy[lang].nav.signOut}
              </button>
            </div>
          )}
        </div>
      </div>

      <main className="flex-1">
        {viewMode === 'admin' && isAdmin && user ? (
          <AdminConsole lang={lang} user={user} config={storeConfig} />
        ) : (
          <>
            <StorefrontHero
              lang={lang}
              user={user}
              config={storeConfig}
              onSignIn={handleSignIn}
              onJumpToNotifications={() => scrollToSection('notifications')}
            />
            <NotificationBox
              lang={lang}
              user={user}
              notifications={notifications}
              orders={orders}
              loading={loadingUserData}
              onSignIn={handleSignIn}
            />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>{copy[lang].footer.rights}</p>
          <p>{copy[lang].footer.note}</p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
