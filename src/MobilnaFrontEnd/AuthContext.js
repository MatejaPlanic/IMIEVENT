// src/AuthContext.js
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Ako si ranije koristio neki drugi ključ, promeni ovde.
const TOKEN_KEY = 'imievent_token';

export function AuthProvider({ children }) {
  const [authReady, setAuthReady] = useState(false);
  const [token, setToken] = useState(null);

  // Učitavanje tokena pri startu aplikacije
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(TOKEN_KEY);
        if (saved) setToken(saved);
      } catch (e) {
        console.log('Auth restore error:', e);
      } finally {
        setAuthReady(true);
      }
    })();
  }, []);

  const signIn = async (newToken) => {
    setToken(newToken);
    await AsyncStorage.setItem(TOKEN_KEY, newToken);
  };

  const signOut = async () => {
    setToken(null);
    await AsyncStorage.removeItem(TOKEN_KEY);
  };

  const value = useMemo(() => ({ authReady, token, signIn, signOut, TOKEN_KEY }), [authReady, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
