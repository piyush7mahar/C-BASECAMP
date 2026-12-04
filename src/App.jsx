import { lazy, Suspense, useRef } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import { AuthProvider } from './auth/AuthProvider.jsx';
import { LoginPage, SignupPage, ForgotPasswordPage, ResetPasswordPage, AuthCallbackPage, AccountPage } from './pages/AuthPages.jsx';
import RouteEffects from './components/RouteEffects';
import { TOPIC_ID_ALIASES } from './data/catalogRules.js';
import { canonicalTopicPath, normalizePath } from './utils/pageMetadata.js';
import Footer from './components/Footer';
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

const CommunityPage = lazy(() => import('./pages/CommunityPages.jsx').then((module) => ({ default: module.CommunityPage })));
const PublicProfilePage = lazy(() => import('./pages/CommunityPages.jsx').then((module) => ({ default: module.PublicProfilePage })));
const MessagesPage = lazy(() => import('./pages/MessagePages.jsx').then((module) => ({ default: module.MessagesPage })));
const PrivacyPage = lazy(() => import('./pages/MessagePages.jsx').then((module) => ({ default: module.PrivacyPage })));

const FollowNotifications = lazy(() => import('./pages/FollowNotifications.jsx'));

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
  const pagePanelRoot = useRef(null);
  const scenicPage = pathname !== '/';
  const landscape = pathname === '/search' ? 'search'
    : pathname.startsWith('/topic/') ? 'lesson'
    : pathname === '/index' ? 'index'
    : pathname === '/programs' || pathname === '/explore' ? 'library' : 'valley';
  return (
    <AuthProvider>
    <div className="app">
      <a className="basecamp-skip" href="#main-content">Skip to content</a>
      <RouteEffects index={searchEngine.index} idAliases={TOPIC_ID_ALIASES} />
      <Header searchEngine={searchEngine} />
      <main id="main-content" tabIndex={-1} ref={pagePanelRoot} className={scenicPage ? "valley-content-page" : undefined} data-landscape={scenicPage ? landscape : undefined}>
        {scenicPage && <ValleyPageBackdrop key={pathname} />}
        <PixelPanelObserver target={pagePanelRoot} />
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
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/community" element={<CommunityRoute><CommunityPage /></CommunityRoute>} />
          <Route path="/u/:username" element={<CommunityRoute><PublicProfilePage /></CommunityRoute>} />
          <Route path="/messages" element={<CommunityRoute><MessagesPage /></CommunityRoute>} />
          <Route path="/notifications" element={<CommunityRoute><FollowNotifications /></CommunityRoute>} />
          <Route path="/privacy" element={<CommunityRoute><PrivacyPage /></CommunityRoute>} />
          <Route path="*" element={<IndexedRoute />} />
        </Routes>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
    </AuthProvider>
  );
}
