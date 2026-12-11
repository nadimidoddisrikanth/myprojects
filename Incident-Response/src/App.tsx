import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { IncidentProvider } from './context/IncidentContext';
import { ThemeProvider } from './context/ThemeContext';
import { AIAgentProvider } from './context/AIAgentContext';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <IncidentProvider>
          <ThemeProvider>
            <AuthProvider>
              <AIAgentProvider>
                <AppRoutes />
              </AIAgentProvider>
            </AuthProvider>
          </ThemeProvider>
        </IncidentProvider>
      </NotificationProvider>
    </BrowserRouter>
  );
}

export default App;
