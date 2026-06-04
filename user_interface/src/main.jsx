import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { AuthProvider } from './providers/AuthProvider.jsx';
import { SessionProvider } from './providers/SessionProvider.jsx';
import './index.css';

document.documentElement.setAttribute('data-shell-theme', localStorage.getItem('garuda-edge-layout') 
  ? JSON.parse(localStorage.getItem('garuda-edge-layout'))?.state?.theme || 'light'
  : 'light');

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SessionProvider>
          <ErrorBoundary title="GARUDA EDGE failed to start">
            <App />
          </ErrorBoundary>
        </SessionProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
