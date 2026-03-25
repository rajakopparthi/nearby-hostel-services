import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        style: { background: '#1a1a2e', color: '#f1f5f9', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '12px' },
        success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
        error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
      }}
    />
  </AuthProvider>
);
