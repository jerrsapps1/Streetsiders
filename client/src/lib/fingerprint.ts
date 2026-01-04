// Simple device fingerprinting for anonymous user tracking
// For production, consider using FingerprintJS or similar

export function getDeviceFingerprint(): string {
  // Check if fingerprint already exists in localStorage
  const existing = localStorage.getItem('device_fingerprint');
  if (existing) {
    return existing;
  }
  
  // Generate a simple fingerprint based on browser characteristics
  const components = [
    navigator.userAgent,
    navigator.language,
    new Date().getTimezoneOffset(),
    screen.colorDepth,
    screen.width + 'x' + screen.height
  ];
  
  const fingerprint = simpleHash(components.join('|'));
  
  // Store it for future use
  localStorage.setItem('device_fingerprint', fingerprint);
  
  return fingerprint;
}

function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return 'fp_' + Math.abs(hash).toString(36);
}
