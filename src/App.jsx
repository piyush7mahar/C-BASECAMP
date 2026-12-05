import { lazy, Suspense, useRef } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import { AuthProvider } from './auth/AuthProvider.jsx';
import { LoginPage, SignupPage, ForgotPasswordPage, ResetPasswordRoute, AuthCallbackPage, AccountPage } from './pages/AuthPages.jsx';
import RouteEffects from './components/RouteEffects';
import { TOPIC_ID_ALIASES } from './data/catalogRules.js';
import { canonicalTopicPath, normalizePath } from './utils/pageMetadata.js';
import Footer from './components/Footer';
import LegalPage from './pages/LegalPage.jsx';
import { COMMUNITY_PRIVACY_PATH } from './data/legalPages.js';
import Home from './pages/Home';
import PixelPanelObserver from './components/PixelPanelObserver';
import { ValleyPageBackdrop } from './components/ValleyLandscape';
import SearchResults from './pages/SearchResults';
import TopicPage from './pages/TopicPage';
import Explore from './pages/Explore';
import IndexPage from './pages/Index';
import NotFound from './pages/NotFound';
import Programs from './pages/Programs';
import searchData from './data/search-index.json';
import ErrorBoundary from './components/ErrorBoundary';
import { buildSearchEngine } from './utils/search';
import { needsNetwork, useNetworkOnline } from './pwa/networkState.js';
import './styles/pwa-network.css';

const CommunityPage = lazy(() => import('./pages/CommunityPages.jsx').then((module) => ({ default: module.CommunityPage })));
const PublicProfilePage = lazy(() => import('./pages/CommunityPages.jsx').then((module) => ({ default: module.PublicProfilePage })));
const MessagesPage = lazy(() => import('./pages/MessagePages.jsx').then((module) => ({ default: module.MessagesPage })));
const PrivacyPage = lazy(() => import('./pages/MessagePages.jsx').then((module) => ({ default: module.PrivacyPage })));

const FollowNotifications = lazy(() => import('./pages/FollowNotifications.jsx'));
const PlaygroundPage = lazy(() => import('./pages/Playground.jsx'));
const NeelRunPage = lazy(() => import('./pages/NeelRun.jsx'));

function PlayRoute({ children }) {
  return <Suspense fallback={<p role="status" className="community-route-loading">Opening the trail…</p>}>{children}</Suspense>;
}


function CommunityRoute({ children }) {
  return <Suspense fallback={<p role="status" className="community-route-loading">Loading Community…</p>}>{children}</Suspense>;
}

const searchEngine = buildSearchEngine(searchData.index);

function IndexedRoute() {
  const location = useLocation();
  const item = searchEngine.findByRoute(normalizePath(location.pathname));
  if (!item) return <NotFound />;
  return <Navigate to={{ pathname: canonicalTopicPath(item.id), search: location.search, hash: location.hash }} replace />;
}

function TopicRoute() {
  const location = useLocation();
  const id = normalizePath(location.pathname).split('/').at(-1);
  if (Object.hasOwn(TOPIC_ID_ALIASES, id)) {
    return <Navigate to={{ pathname: canonicalTopicPath(TOPIC_ID_ALIASES[id]), search: location.search, hash: location.hash }} replace />;
  }
  return <TopicPage searchEngine={searchEngine} />;
}

export default function App() {
  const { pathname } = useLocation();
  const online = useNetworkOnline();
  const networkPaused = !online && needsNetwork(pathname);
  const pagePanelRoot = useRef(null);
  const scenicPage = pathname !== '/';
  const landscape = pathname === '/search' ? 'search'
    : pathname.startsWith('/topic/') ? 'lesson'
    : pathname === '/index' ? 'index'
    : pathname === '/programs' || pathname === '/explore' ? 'library' : 'valley';
  return (
    <AuthProvider>
    <div className={online ? "app" : "app pwa-network-offline"}>
      <a className="basecamp-skip" href="#main-content">Skip to content</a>
      <RouteEffects index={searchEngine.index} idAliases={TOPIC_ID_ALIASES} />
      <Header searchEngine={searchEngine} />
      <main id="main-content" tabIndex={-1} ref={pagePanelRoot} className={scenicPage ? "valley-content-page" : undefined} data-landscape={scenicPage ? landscape : undefined}>
        {scenicPage && <ValleyPageBackdrop key={pathname} />}
        <PixelPanelObserver target={pagePanelRoot} />
        {!online && (networkPaused ? (
          <section className="pwa-network-banner pwa-network-banner--page" aria-labelledby="pwa-offline-page-title">
            <h1 id="pwa-offline-page-title">{/^\/(?:auth|login|signup|forgot-password|reset-password)(?:\/|$)/i.test(pathname) ? "You’re offline" : "You’re off the trail"}</h1>
            <p role="status">Reconnect to continue. Account actions are not queued.</p>
          </section>
        ) : (
          <p className="pwa-network-banner" role="status">You’re offline. Accounts and Community need a connection.</p>
        ))}
        <div className="pwa-network-route" hidden={networkPaused}>
        <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Home searchEngine={searchEngine} />} />
          <Route path="/search" element={<SearchResults searchEngine={searchEngine} />} />
          <Route path="/topic/:id" element={<TopicRoute />} />
          <Route path="/explore" element={<Explore searchEngine={searchEngine} />} />
          <Route path="/index" element={<IndexPage searchEngine={searchEngine} />} />
          <Route path="/programs" element={<Programs searchEngine={searchEngine} />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordRoute />} />
          <Route path="/auth/callback" element={<AuthCallbackPage key="legacy" />} />
          <Route path="/auth/confirm" element={<AuthCallbackPage key="confirm" mode="confirm" />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/community" element={<CommunityRoute><CommunityPage /></CommunityRoute>} />
          <Route path="/u/:username" element={<CommunityRoute><PublicProfilePage /></CommunityRoute>} />
          <Route path="/messages" element={<CommunityRoute><MessagesPage /></CommunityRoute>} />
          <Route path="/notifications" element={<CommunityRoute><FollowNotifications /></CommunityRoute>} />
          <Route path="/privacy" element={<LegalPage path="/privacy" />} />
          <Route path="/terms" element={<LegalPage path="/terms" />} />
          <Route path="/playground" element={<PlayRoute><PlaygroundPage /></PlayRoute>} />
          <Route path="/neel-run" element={<PlayRoute><NeelRunPage /></PlayRoute>} />
          <Route path={COMMUNITY_PRIVACY_PATH} element={<CommunityRoute><PrivacyPage /></CommunityRoute>} />
          <Route path="*" element={<IndexedRoute />} />
        </Routes>
        </ErrorBoundary>
        </div>
      </main>
      <Footer />
    </div>
    </AuthProvider>
  );
}
