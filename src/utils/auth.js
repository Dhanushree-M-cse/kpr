/**
 * QueueBite Client-Side Authentication Helpers
 * Accounts & active session are persisted in localStorage.
 * Passwords are hashed using Web Crypto SHA-256 (with fallback if unavailable).
 */

export const AUTH_KEYS = {
  USERS: 'queuebite_users_v1',
  SESSION: 'queuebite_session_v1'
};

export async function hashPassword(password) {
  const value = String(password || '');
  try {
    if (globalThis.crypto?.subtle) {
      const data = new TextEncoder().encode(`queuebite:${value}`);
      const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below if subtle crypto is unavailable in context
  }
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 33) ^ value.charCodeAt(i);
  }
  return `qb-${(hash >>> 0).toString(16)}`;
}

export function getStoredUsers() {
  try {
    const raw = localStorage.getItem(AUTH_KEYS.USERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredUsers(users) {
  try {
    localStorage.setItem(AUTH_KEYS.USERS, JSON.stringify(users));
  } catch {
    // ignore storage errors
  }
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_KEYS.SESSION);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.id && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

export function saveStoredSession(session) {
  try {
    if (session) {
      localStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(session));
    } else {
      localStorage.removeItem(AUTH_KEYS.SESSION);
    }
  } catch {
    // ignore storage errors
  }
}

export function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === 'staff' ? 'staff' : 'student',
    campusId: user.campusId || '',
    createdAt: user.createdAt
  };
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'QB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
