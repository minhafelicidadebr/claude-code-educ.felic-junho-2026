import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AccessibilitySettings {
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  privacyMode: boolean;
}

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  toggleHighContrast: () => void;
  toggleLargeText: () => void;
  toggleReducedMotion: () => void;
  togglePrivacyMode: () => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  highContrast: false,
  largeText: false,
  reducedMotion: false,
  privacyMode: false,
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    try {
      const saved = localStorage.getItem('accessibility-settings');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  useEffect(() => {
    localStorage.setItem('accessibility-settings', JSON.stringify(settings));
    
    const root = document.documentElement;
    root.classList.toggle('high-contrast', settings.highContrast);
    root.classList.toggle('large-text', settings.largeText);
    root.classList.toggle('reduced-motion', settings.reducedMotion);
    document.body.classList.toggle('privacy-mode', settings.privacyMode);
  }, [settings]);

  const toggleHighContrast = () => setSettings(s => ({ ...s, highContrast: !s.highContrast }));
  const toggleLargeText = () => setSettings(s => ({ ...s, largeText: !s.largeText }));
  const toggleReducedMotion = () => setSettings(s => ({ ...s, reducedMotion: !s.reducedMotion }));
  const togglePrivacyMode = () => setSettings(s => ({ ...s, privacyMode: !s.privacyMode }));
  const resetSettings = () => setSettings(DEFAULT_SETTINGS);

  return (
    <AccessibilityContext.Provider value={{ settings, toggleHighContrast, toggleLargeText, toggleReducedMotion, togglePrivacyMode, resetSettings }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

/** Versão sem exceção, para hooks que funcionam com ou sem o provider. */
export const useOptionalAccessibility = () => useContext(AccessibilityContext);

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return context;
};
