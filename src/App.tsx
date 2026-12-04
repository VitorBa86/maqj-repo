import { useState, useEffect } from 'react';
import SplashScreen from './pages/SplashScreen';
import LoginPage from './pages/LoginPage';
import Layout from './components/Layout';
import { useAuthStore } from './store/authStore';

// Force unauthenticated state on app start as requested
useAuthStore.getState().logout();

export type AppState = 'splash' | 'login' | 'authenticated';

function App() {
  const [appState, setAppState] = useState<AppState>('splash');
  const isAuthenticated = useAuthStore(s => s.user !== null);

  useEffect(() => {
    if (appState === 'splash') {
      const timer = setTimeout(() => {
        if (isAuthenticated) {
          setAppState('authenticated');
        } else {
          setAppState('login');
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [appState, isAuthenticated]);

  if (appState === 'splash') {
    return <SplashScreen />;
  }

  if (!isAuthenticated) {
    return (
      <LoginPage 
        onLogin={() => {
          setAppState('authenticated');
          if (!window.location.hash.startsWith('#/proprietario/')) window.location.hash = '#/map';
        }} 
      />
    );
  }

  return <Layout />;
}

export default App;
