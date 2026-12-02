import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AuthUser } from '../types/cadence';
import { extractFirstName } from './storage';

const LOCAL_ACCOUNTS_KEY = 'cadence_local_accounts_v1';
const LOCAL_SESSION_KEY = 'cadence_local_session_v1';
const GUEST_SESSION_KEY = 'cadence_guest_session_v1';

const GUEST_USER: AuthUser = {
  id: 'guest',
  email: '',
  name: 'Guest',
  mode: 'guest',
};

interface LocalAccountRecord {
  id: string;
  email: string;
  name: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

let cachedEnvClient: SupabaseClient | null | undefined;

export function getEnvSupabaseClient(): SupabaseClient | null {
  if (cachedEnvClient !== undefined) return cachedEnvClient;
  const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
  const key = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
  if (!url || !key) {
    cachedEnvClient = null;
    return null;
  }
  try {
    cachedEnvClient = createClient(url, key);
    return cachedEnvClient;
  } catch {
    cachedEnvClient = null;
    return null;
  }
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}::${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash only if Web Crypto is unavailable
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function loadLocalAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: LocalAccountRecord[]): void {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

function toAuthUserFromSupabase(user: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}): AuthUser {
  const email = user.email ?? '';
  const metaName = typeof user.user_metadata?.display_name === 'string'
    ? user.user_metadata.display_name
    : '';
  const fallbackName = email.includes('@') ? email.split('@')[0] : 'User';
  const cleanName = extractFirstName(metaName) || fallbackName;
  return {
    id: user.id,
    email,
    name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
    mode: 'supabase',
  };
}

export function continueAsGuestSession(): AuthUser {
  try {
    localStorage.setItem(GUEST_SESSION_KEY, '1');
  } catch {
    // ignore storage errors
  }
  return GUEST_USER;
}

export async function getCurrentSession(): Promise<AuthUser | null> {
  const client = getEnvSupabaseClient();
  if (client) {
    const { data } = await client.auth.getUser();
    if (data.user) {
      try {
        localStorage.removeItem(GUEST_SESSION_KEY);
      } catch {
        // ignore storage errors
      }
      return toAuthUserFromSupabase(data.user);
    }
    try {
      if (localStorage.getItem(GUEST_SESSION_KEY) === '1') {
        return GUEST_USER;
      }
    } catch {
      // ignore storage errors
    }
    return null;
  }

  try {
    if (localStorage.getItem(GUEST_SESSION_KEY) === '1') {
      return GUEST_USER;
    }
    const activeId = localStorage.getItem(LOCAL_SESSION_KEY);
    if (!activeId) return null;
    const accounts = loadLocalAccounts();
    const match = accounts.find((a) => a.id === activeId);
    if (!match) return null;
    return {
      id: match.id,
      email: match.email,
      name: match.name,
      mode: 'local',
    };
  } catch {
    return null;
  }
}

export async function signInAccount(
  email: string,
  password: string
): Promise<{ user: AuthUser | null; error: string | null }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { user: null, error: 'Enter your email and password.' };
  }

  const client = getEnvSupabaseClient();
  if (client) {
    const { data, error } = await client.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data.user) {
      return { user: null, error: error?.message ?? 'Invalid login credentials.' };
    }
    try {
      localStorage.removeItem(GUEST_SESSION_KEY);
    } catch {
      // ignore storage errors
    }
    return { user: toAuthUserFromSupabase(data.user), error: null };
  }

  const accounts = loadLocalAccounts();
  const account = accounts.find((a) => a.email === cleanEmail);
  if (!account) {
    return { user: null, error: 'No account found for this email.' };
  }
  const hashed = await hashPassword(password, account.salt);
  if (hashed !== account.passwordHash) {
    return { user: null, error: 'Incorrect password.' };
  }

  try {
    localStorage.removeItem(GUEST_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
  localStorage.setItem(LOCAL_SESSION_KEY, account.id);
  return {
    user: { id: account.id, email: account.email, name: account.name, mode: 'local' },
    error: null,
  };
}

export async function signUpAccount(
  name: string,
  email: string,
  password: string
): Promise<{ user: AuthUser | null; error: string | null; notice?: string }> {
  const cleanName = extractFirstName(name);
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName) return { user: null, error: 'Enter your name.' };
  if (!cleanEmail || !cleanEmail.includes('@')) return { user: null, error: 'Enter a valid email.' };
  if (password.length < 6) return { user: null, error: 'Password must be at least 6 characters.' };

  const client = getEnvSupabaseClient();
  if (client) {
    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password,
      options: { data: { display_name: cleanName } },
    });
    if (error) return { user: null, error: error.message };
    if (!data.user || !data.session) {
      return {
        user: null,
        error: null,
        notice: 'Account created. Check your email to confirm, then sign in.',
      };
    }
    return { user: toAuthUserFromSupabase(data.user), error: null };
  }

  const accounts = loadLocalAccounts();
  if (accounts.some((a) => a.email === cleanEmail)) {
    return { user: null, error: 'An account with this email already exists.' };
  }

  const salt = `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const passwordHash = await hashPassword(password, salt);
  const newAccount: LocalAccountRecord = {
    id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    email: cleanEmail,
    name: cleanName,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  saveLocalAccounts([...accounts, newAccount]);
  try {
    localStorage.removeItem(GUEST_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
  localStorage.setItem(LOCAL_SESSION_KEY, newAccount.id);

  return {
    user: { id: newAccount.id, email: newAccount.email, name: newAccount.name, mode: 'local' },
    error: null,
  };
}

export async function signOutAccount(): Promise<void> {
  const client = getEnvSupabaseClient();
  if (client) {
    await client.auth.signOut();
  }
  try {
    localStorage.removeItem(LOCAL_SESSION_KEY);
    localStorage.removeItem(GUEST_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}
