import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UserPrefsProvider } from './context/UserPrefsContext';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <UserPrefsProvider>
          <App />
        </UserPrefsProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
