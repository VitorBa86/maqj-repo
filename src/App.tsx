import { useState, useEffect } from 'react';
import SplashScreen from './pages/SplashScreen';
import LoginPage from './pages/LoginPage';
import MainAppLayout from './components/MainAppLayout';

export type AppState = 'splash' | 'login' | 'authenticated';

function App() {
  const [appState, setAppState] = useState<AppState>('splash');

  useEffect(() => {
    if (appState === 'splash') {
      const timer = setTimeout(() => {
        setAppState('login');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [appState]);

  if (appState === 'splash') {
    return <SplashScreen />;
  }

  if (appState === 'login') {
    return <LoginPage onLogin={() => setAppState('authenticated')} />;
  }

  return <MainAppLayout />;
}

export default App;
