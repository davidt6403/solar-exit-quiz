/*
 * UTM TRACKING: Capture and store UTM parameters for lead attribution
 * Tracks: utm_source, utm_medium, utm_campaign, utm_term, utm_content
 * Also captures: referrer, landing page, and gclid (Google Ads)
 */

export interface UTMData {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  gclid: string | null;
  fbclid: string | null;
  referrer: string;
  landing_page: string;
  user_agent: string;
  timestamp: string;
}

const UTM_STORAGE_KEY = 'solar_exit_utm_data';
const REQUEST_ID_STORAGE_KEY = 'solar_exit_request_id';

/**
 * Capture and store request_id from URL on page load
 * Used for postback pixel firing after form submission
 */
export function captureRequestId(): string | null {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  const requestId = params.get('request_id');

  if (requestId) {
    try {
      sessionStorage.setItem(REQUEST_ID_STORAGE_KEY, requestId);
    } catch (e) {
      console.warn('Unable to store request_id:', e);
    }
    return requestId;
  }

  return getStoredRequestId();
}

/**
 * Get stored request_id from sessionStorage
 */
export function getStoredRequestId(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    return sessionStorage.getItem(REQUEST_ID_STORAGE_KEY);
  } catch (e) {
    return null;
  }
}

/**
 * Fire the postback pixel for the given request_id
 */
export function firePostbackPixel(requestId: string): void {
  if (typeof window === 'undefined' || !requestId) return;

  const pixel = new Image();
  pixel.src = `https://track.edmleadnetwork.com/pixel.do?t=pb&request_id=${encodeURIComponent(requestId)}`;
}

/**
 * Parse UTM parameters from URL
 */
export function parseUTMParams(): Partial<UTMData> {
  if (typeof window === 'undefined') return {};

  const params = new URLSearchParams(window.location.search);
  
  return {
    utm_source: params.get('utm_source'),
    utm_medium: params.get('utm_medium'),
    utm_campaign: params.get('utm_campaign'),
    utm_term: params.get('utm_term'),
    utm_content: params.get('utm_content'),
    gclid: params.get('gclid'),
    fbclid: params.get('fbclid'),
  };
}

/**
 * Capture and store UTM data on page load
 * Only stores if UTM params are present (first touch attribution)
 */
export function captureUTMData(): UTMData {
  const existingData = getStoredUTMData();
  const currentParams = parseUTMParams();
  
  // If we have new UTM params, update the stored data
  const hasNewUTMParams = currentParams.utm_source || currentParams.gclid || currentParams.fbclid;
  
  if (hasNewUTMParams || !existingData) {
    const utmData: UTMData = {
      utm_source: currentParams.utm_source || existingData?.utm_source || null,
      utm_medium: currentParams.utm_medium || existingData?.utm_medium || null,
      utm_campaign: currentParams.utm_campaign || existingData?.utm_campaign || null,
      utm_term: currentParams.utm_term || existingData?.utm_term || null,
      utm_content: currentParams.utm_content || existingData?.utm_content || null,
      gclid: currentParams.gclid || existingData?.gclid || null,
      fbclid: currentParams.fbclid || existingData?.fbclid || null,
      referrer: document.referrer || existingData?.referrer || 'direct',
      landing_page: existingData?.landing_page || window.location.href,
      user_agent: navigator.userAgent,
      timestamp: existingData?.timestamp || new Date().toISOString(),
    };
    
    // Store in sessionStorage for the current session
    try {
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utmData));
    } catch (e) {
      console.warn('Unable to store UTM data:', e);
    }
    
    return utmData;
  }
  
  return existingData;
}

/**
 * Get stored UTM data from sessionStorage
 */
export function getStoredUTMData(): UTMData | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const stored = sessionStorage.getItem(UTM_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (e) {
    return null;
  }
}

/**
 * Get UTM data for webhook payload
 * Returns a clean object with attribution data
 */
export function getUTMDataForPayload(): {
  traffic_source: {
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
    utm_term: string | null;
    utm_content: string | null;
    gclid: string | null;
    fbclid: string | null;
    referrer: string;
    landing_page: string;
  };
  device_info: {
    user_agent: string;
    screen_width: number;
    screen_height: number;
    timezone: string;
  };
} {
  const utmData = getStoredUTMData() || captureUTMData();
  
  return {
    traffic_source: {
      utm_source: utmData.utm_source,
      utm_medium: utmData.utm_medium,
      utm_campaign: utmData.utm_campaign,
      utm_term: utmData.utm_term,
      utm_content: utmData.utm_content,
      gclid: utmData.gclid,
      fbclid: utmData.fbclid,
      referrer: utmData.referrer,
      landing_page: utmData.landing_page,
    },
    device_info: {
      user_agent: utmData.user_agent || navigator.userAgent,
      screen_width: typeof window !== 'undefined' ? window.screen.width : 0,
      screen_height: typeof window !== 'undefined' ? window.screen.height : 0,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  };
}

/**
 * Determine traffic source label for display
 */
export function getTrafficSourceLabel(): string {
  const utmData = getStoredUTMData();
  
  if (!utmData) return 'Direct';
  
  if (utmData.gclid) return 'Google Ads';
  if (utmData.fbclid) return 'Facebook Ads';
  if (utmData.utm_source) {
    const source = utmData.utm_source.toLowerCase();
    if (source === 'google') return 'Google';
    if (source === 'facebook' || source === 'fb') return 'Facebook';
    if (source === 'instagram' || source === 'ig') return 'Instagram';
    if (source === 'linkedin') return 'LinkedIn';
    if (source === 'twitter' || source === 'x') return 'Twitter/X';
    if (source === 'email') return 'Email';
    return utmData.utm_source;
  }
  
  if (utmData.referrer && utmData.referrer !== 'direct') {
    try {
      const url = new URL(utmData.referrer);
      return url.hostname;
    } catch {
      return utmData.referrer;
    }
  }
  
  return 'Direct';
}
