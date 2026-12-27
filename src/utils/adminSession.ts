const LOGIN_AT_KEY = 'mahdis_admin_login_at';

/** Maximum client-side admin login session duration: 30 hours */
export const ADMIN_SESSION_TTL_MS = 30 * 60 * 60 * 1000;

export function recordAdminLogin(): void {
  try {
    localStorage.setItem(LOGIN_AT_KEY, String(Date.now()));
  } catch {
    // ignore storage restrictions
  }
}

export function clearAdminLogin(): void {
  try {
    localStorage.removeItem(LOGIN_AT_KEY);
  } catch {
    // ignore storage restrictions
  }
}

export function isAdminSessionExpired(): boolean {
  try {
    const raw = localStorage.getItem(LOGIN_AT_KEY);
    if (!raw) return true;
    const loginAt = Number(raw);
    if (!Number.isFinite(loginAt) || loginAt <= 0) return true;
    const age = Date.now() - loginAt;
    return age < 0 || age > ADMIN_SESSION_TTL_MS;
  } catch {
    return true;
  }
}

export function getAdminSessionRemainingLabel(): string {
  try {
    const raw = localStorage.getItem(LOGIN_AT_KEY);
    if (!raw) return '';
    const loginAt = Number(raw);
    const remainingMs = Math.max(0, ADMIN_SESSION_TTL_MS - (Date.now() - loginAt));
    const hours = Math.floor(remainingMs / (60 * 60 * 1000));
    const mins = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));
    return `${hours} ساعت و ${mins} دقیقه`;
  } catch {
    return '';
  }
}
