import { createContext, useContext, useState, useEffect } from 'react';

const STORAGE_KEY = 'newsmind_prefs';

const UserPrefsContext = createContext(null);

export function UserPrefsProvider({ children }) {
  const [persona, setPersona] = useState('student');
  const [interests, setInterests] = useState([]);
  const [prefsSet, setPrefsSet] = useState(false);

  // Restore preferences from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.persona) setPersona(saved.persona);
        if (Array.isArray(saved.interests) && saved.interests.length) {
          setInterests(saved.interests);
          setPrefsSet(true);
        }
      }
    } catch {
      // Corrupted storage — ignore and start fresh
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  // Persist to localStorage whenever prefs change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ persona, interests }));
  }, [persona, interests]);

  function savePrefs({ persona: p, interests: i }) {
    if (p) setPersona(p);
    if (i) setInterests(i);
    setPrefsSet(true);
  }

  function clearPrefs() {
    setPersona('student');
    setInterests([]);
    setPrefsSet(false);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <UserPrefsContext.Provider value={{ persona, interests, prefsSet, savePrefs, clearPrefs }}>
      {children}
    </UserPrefsContext.Provider>
  );
}

export function useUserPrefs() {
  const ctx = useContext(UserPrefsContext);
  if (!ctx) throw new Error('useUserPrefs must be used inside <UserPrefsProvider>');
  return ctx;
}
