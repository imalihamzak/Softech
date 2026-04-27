import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { AuthProvider } from './contexts/AuthContext';
import App from './App';
import './index.css';

export default function AdminRoot() {
  useEffect(() => {
    const root = document.documentElement;
    const hadPublicDarkTheme = root.classList.contains('dark');

    root.classList.remove('dark');

    return () => {
      root.classList.toggle('dark', hadPublicDarkTheme);
    };
  }, []);

  return (
    <AuthProvider>
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
        <title>Softech Inc Admin</title>
      </Helmet>
      <div className="admin-app min-h-screen text-gray-800">
        <App />
      </div>
    </AuthProvider>
  );
}
