// stranice/config.js
import { Platform } from 'react-native';

// Ako EXPO_PUBLIC_API_URL nije setovan, koristimo emulator-friendly localhost
const fallbackHost = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';
const envUrl = process.env.EXPO_PUBLIC_API_URL; // Expo automatski ubaci EXPO_PUBLIC_* u bundler

// Normalizuj i izvezi - ISPRAVLJEN PORT NA 11032 (kao u Program.cs)
export const API_URL = (envUrl || `http://${fallbackHost}:11032`).replace(/\/+$/, '');
export const api = (path = '') => `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
