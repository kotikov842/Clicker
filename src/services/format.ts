export function formatNumber(n: number): string {
  if (!isFinite(n)) return '∞';
  const abs = Math.abs(n);
  if (abs >= 1e15) return `${(n / 1e15).toFixed(2)} квадр`;
  if (abs >= 1e12) return `${(n / 1e12).toFixed(2)} трлн`;
  if (abs >= 1e9) return `${(n / 1e9).toFixed(2)} млрд`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(2)} млн`;
  if (abs >= 1e4) return `${Math.round(n / 1e3)} тыс`;
  return Math.round(n).toLocaleString('ru-RU');
}

export function formatSigned(n: number): string {
  const s = formatNumber(Math.abs(n));
  return n >= 0 ? `+${s}` : `−${s}`;
}

export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m === 0) return `${r} с`;
  return `${m} мин ${r} с`;
}
