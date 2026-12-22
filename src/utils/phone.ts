/**
 * Postel's Law input normalizers: accept messy user input and clean it silently.
 */
export function normalizeUsername(input: string): string {
  return input.trim().replace(/\s+/g, '.').toLowerCase();
}

export function normalizeOtpDigits(input: string): string {
  return input.replace(/\D/g, '').slice(0, 6);
}

export function generateDemoOtp(): string {
  const value = Math.floor(100000 + Math.random() * 900000);
  return String(value);
}

export function generateLog5651Id(siteCode: string): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `LOG-5651-${siteCode}-${y}${m}${d}-${suffix}`;
}

export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
