import React, { createContext, useContext, useState, useEffect } from 'react';
import { Environment } from '../types';
import { sounds } from '../utils/sound';

interface ThemeContextType {
  environment: Environment;
  setEnvironment: (env: Environment) => void;
  isMuted: boolean;
  toggleSound: () => void;
  isDemoGuideOpen: boolean;
  setDemoGuideOpen: (open: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [environment, setEnvironmentState] = useState<Environment>(() => {
    try {
      const stored = localStorage.getItem('recallops_current_env');
      if (stored === 'staging' || stored === 'development' || stored === 'production') {
        return stored;
      }
    } catch {}
    return 'production';
  });

  const [isMuted, setIsMuted] = useState<boolean>(() => sounds.getMuted());
  const [isDemoGuideOpen, setDemoGuideOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('recallops_current_env', environment);
    } catch {}
  }, [environment]);

  const setEnvironment = (env: Environment) => {
    setEnvironmentState(env);
  };

  const toggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    sounds.setMuted(next);
  };

  return (
    <ThemeContext.Provider
      value={{
        environment,
        setEnvironment,
        isMuted,
        toggleSound,
        isDemoGuideOpen,
        setDemoGuideOpen
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
