import type { ApiClient } from '../types';
import { realApi } from './realApi';
import { mockApi } from './mockApi';

// Demo mode: set VITE_DEMO_MODE=false (or remove it) in .env to use the real backend.
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

export const api: ApiClient = DEMO_MODE ? mockApi : realApi;

export const isDemoMode = DEMO_MODE;