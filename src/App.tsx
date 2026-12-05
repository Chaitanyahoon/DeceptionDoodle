import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { PeerProvider } from './network/PeerContext';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/ToastContext';
import LoadingScreen from './components/LoadingScreen';

const LobbyScreen = lazy(() => import('./components/LobbyScreen'));
const GameRoom = lazy(() => import('./components/GameRoom'));

const RouteFallback = () => (
  <LoadingScreen status="connecting" text="PREPARING STUDIO..." />
);

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen w-full text-[var(--ink-black)] selection:bg-[#FFEB3B] selection:text-black overflow-x-clip relative">
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <PeerProvider>
            <Router>
              <Layout>
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    <Route path="/" element={<LobbyScreen />} />
                    <Route path="/room/:id" element={<GameRoom />} />
                  </Routes>
                </Suspense>
              </Layout>
            </Router>
          </PeerProvider>
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
};

export default App;
