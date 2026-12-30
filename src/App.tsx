import { useEffect } from 'react';
import ErrorBoundary from './components/ui/ErrorBoundary';
import Navbar from './components/Layout/Navbar';
import Guide from './views/Guide';
import About from './views/About';
import Structures from './views/Structures';
import IrpfPage from './views/IrpfPage';
import Simulators from './views/simulators';
import Footer from './components/Layout/Footer';
import { DarkModeProvider, useDarkModeContext } from './hooks/DarkModeContext';
import { RouteContext, useLocationRoute, useRoute } from './routing/router';
import { applyHead, ROUTES, type RoutePath } from './seo/routes';

function AppContent() {
  const { darkMode } = useDarkModeContext();

  const route = useRoute();
  const { page } = ROUTES[route];

  useEffect(() => {
    applyHead(route);
  }, [route]);

  return (
    // index.html drops the `dark` class before hydration when light mode is stored
    <div className={`${darkMode ? 'dark ' : ''}flex min-h-screen flex-col bg-canvas text-ink`} suppressHydrationWarning>
      <Navbar />
      <main className="mx-auto w-full max-w-[1160px] flex-1 px-[18px] pb-10 sm:px-6">
        {page === 'home' && <Simulators />}
        {page === 'guide' && <Guide />}
        {page === 'structures' && <Structures />}
        {page === 'irpf' && <IrpfPage />}
        {page === 'about' && <About />}
      </main>
      <Footer />
    </div>
  );
}

function App({ serverPath = '/' }: { serverPath?: RoutePath }) {
  const route = useLocationRoute(serverPath);

  return (
    <ErrorBoundary locale={ROUTES[route].locale}>
      <RouteContext.Provider value={route}>
        <DarkModeProvider>
          <AppContent />
        </DarkModeProvider>
      </RouteContext.Provider>
    </ErrorBoundary>
  );
}

export default App;
