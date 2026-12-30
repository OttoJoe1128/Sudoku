// Some WebViews have getRandomValues but no randomUUID.
export function requestId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  return Array.from(bytes, (b,i) =>
    ([4,6,8,10].includes(i) ? '-' : '') + ('0' + b.toString(16)).slice(-2)).join('');
}
