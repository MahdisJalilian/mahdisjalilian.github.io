const CONSENT_KEY = 'mj_analytics_consent';

export type ConsentStatus = 'granted' | 'denied' | 'unset';

export function getAnalyticsConsent(): ConsentStatus {
  try {
    const val = localStorage.getItem(CONSENT_KEY);
    if (val === 'granted' || val === 'denied') return val;
    return 'unset';
  } catch {
    return 'unset';
  }
}

export function setAnalyticsConsent(status: 'granted' | 'denied'): void {
  try {
    localStorage.setItem(CONSENT_KEY, status);
    window.dispatchEvent(new CustomEvent('mj-consent-change', { detail: status }));
  } catch {
    // ignore storage errors
  }
}

export function resetAnalyticsConsent(): void {
  try {
    localStorage.removeItem(CONSENT_KEY);
    window.dispatchEvent(new CustomEvent('mj-consent-change', { detail: 'unset' }));
  } catch {
    // ignore storage errors
  }
}

/**
 * Returns true if tracking is currently permitted.
 * When `consentRequired` is false (default cookieless first-party mode), tracking runs
 * unless the user explicitly opted out ('denied').
 */
export function isTrackingAllowed(consentRequired: boolean): boolean {
  const status = getAnalyticsConsent();
  if (status === 'denied') return false;
  if (consentRequired && status !== 'granted') return false;
  return true;
}
