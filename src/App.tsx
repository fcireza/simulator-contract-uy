import { useEffect } from 'react';
import ErrorBoundary from './components/ui/ErrorBoundary';
import Navbar from './components/Layout/Navbar';
import Guide from './views/Guide';
import About from './views/About';
import Simulators from './views/simulators';
import Footer from './components/Layout/Footer';
import { DonationButton } from './components/ui/DonationButton';
import { DarkModeProvider, useDarkModeContext } from './hooks/DarkModeContext';
import { RouteContext, useLocationRoute, useRoute } from './routing/router';
import { applyHead, type RoutePath } from './seo/routes';

function AppContent() {
  const { darkMode, toggleDarkMode } = useDarkModeContext();

  const route = useRoute();

  useEffect(() => {
    applyHead(route);
  }, [route]);

  return (
    <div
      className={`min-h-screen ${darkMode ? 'dark bg-primary-900 text-white' : 'bg-gradient-to-br from-primary-50 to-primary-100 text-primary-800'} py-0 px-0`}
    >
      <Navbar toggleDarkMode={toggleDarkMode} />
      <main className="max-w-4xl mx-auto py-20 px-5">
        {route === '/' && <Simulators />}

        {route === '/guia' && <Guide />}

        {route === '/acerca' && <About />}
      </main>
      <Footer />
      <DonationButton />
    </div>
  );
}

function App({ serverPath = '/' }: { serverPath?: RoutePath }) {
  const route = useLocationRoute(serverPath);

  return (
    <ErrorBoundary>
      <RouteContext.Provider value={route}>
        <DarkModeProvider>
          <AppContent />
        </DarkModeProvider>
      </RouteContext.Provider>
    </ErrorBoundary>
  );
}

export default App;
